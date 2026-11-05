const socketio = require('socket.io');
const userModel = require('./models/user-model')
const captainModel = require('./models/captain.model')
const rideModel = require('./models/ride.model');

let io;

const initializeSocket = (server) => {
    io = socketio(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket) => {
        console.log('A user connected:', socket.id);

        socket.on('join', async (data) => {
            try {
                const { userId, userType } = data;

                if (userType === 'user') {
                    await userModel.findByIdAndUpdate(userId, {
                        socketId: socket.id
                    });

                } else if (userType === 'captain') {
                    await captainModel.findByIdAndUpdate(
                        userId,
                        {
                            socketId: socket.id
                        }
                    );
                }
            } catch (error) {
                console.error('Error updating socketId:', error.message);
            }
        });


        // ==================================
        // CAPTAIN LOCATION
        // ==================================

        socket.on(
            'update-location-captain',
            async (data) => {

                try {

                    const {
                        userId,
                        rideId,
                        location
                    } = data;


                    if (
                        !location ||
                        location.lat === undefined ||
                        location.lng === undefined
                    ) {

                        socket.emit(
                            'error',
                            {
                                message:
                                    'Invalid location'
                            }
                        );

                        return;

                    }


                    // Update captain DB location

                    await captainModel
                        .findByIdAndUpdate(
                            userId,
                            {
                                location: {
                                    lat:
                                        Number(
                                            location.lat
                                        ),
                                    lng:
                                        Number(
                                            location.lng
                                        )
                                }
                            }
                        );


                    // No active ride yet
                    if (!rideId) {

                        console.log(
                            'Captain location saved. No active ride.'
                        );

                        return;

                    }


                    // Find current ride

                    const ride =
                        await rideModel
                            .findOne({
                                _id: rideId,

                                captain: userId,

                                status: {
                                    $in: [
                                        'accepted',
                                        'ongoing'
                                    ]
                                }
                            })
                            .populate('user');


                    if (!ride) {

                        console.log(
                            'Active ride not found:',
                            rideId
                        );

                        return;

                    }


                    const userSocketId =
                        ride.user?.socketId;


                    if (!userSocketId) {

                        console.log(
                            'User socket not found'
                        );

                        return;

                    }


                    // Send location to user

                    io.to(
                        userSocketId
                    ).emit(
                        'captain-location',
                        {

                            captainId:
                                userId,

                            location: {

                                lat:
                                    Number(
                                        location.lat
                                    ),

                                lng:
                                    Number(
                                        location.lng
                                    )

                            }

                        }
                    );


                    console.log(
                        'Location sent to user:',
                        userSocketId
                    );


                } catch (error) {

                    console.error(
                        'Location update error:',
                        error.message
                    );

                }

            }
        );


        // ==================================
        // DISCONNECT
        // ==================================

        socket.on(
            'disconnect',
            async () => {

                console.log(
                    'User disconnected:',
                    socket.id
                );

            }
        );

    }
    );


    return io;
};



const sendMessageToSocketId = (socketId, messageType, messageData) => {
    if (io) {
        io.to(socketId).emit(messageType, messageData);
    } else {
        console.log('Socket.io not initialized');
    }
};

module.exports = {
    initializeSocket,
    sendMessageToSocketId
};
