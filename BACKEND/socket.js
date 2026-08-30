const socketio = require('socket.io');
const userModel = require('./models/user-model')
const captainModel = require('./models/captain.model')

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

        socket.on('update-location-captain', async (data) => {
            const { userId, location } = data;

            if (!location || !location.lat || !location.lng) {
                return socket.emit('error', {
                    message: 'Invalid location'
                });
            }

            await captainModel.findByIdAndUpdate(userId, {
                location: {
                    lat: location.lat,
                    lng: location.lng
                }
            });
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });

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
