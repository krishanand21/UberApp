const rideModel = require('../models/ride.model');
const mapsService = require('./maps.service');
const crypto = require('crypto');
const { sendMessageToSocketId } = require('../socket');

async function calculateFareDetails(pickup, destination) {

    if (!pickup || !destination) {
        throw new Error('Pickup and destination are required');
    }

    const distanceTime =
        await mapsService.getDistanceTime(pickup, destination);

    const baseFare = {
        auto: 30,
        car: 50,
        motorcycle: 20
    };

    const perKmRate = {
        auto: 10,
        car: 15,
        motorcycle: 8
    };

    const perMinuteRate = {
        auto: 2,
        car: 3,
        motorcycle: 1.5
    };

    const roundToTwoDecimals = (amount) => Number(amount.toFixed(2));

    const fare = {
        auto: roundToTwoDecimals(
            baseFare.auto +
            (distanceTime.distance * perKmRate.auto) +
            (distanceTime.duration * perMinuteRate.auto)
        ),

        car: roundToTwoDecimals(
            baseFare.car +
            (distanceTime.distance * perKmRate.car) +
            (distanceTime.duration * perMinuteRate.car)
        ),

        motorcycle: roundToTwoDecimals(
            baseFare.motorcycle +
            (distanceTime.distance * perKmRate.motorcycle) +
            (distanceTime.duration * perMinuteRate.motorcycle)
        )
    };

    return {
        fare,
        distance: distanceTime.distance,
        duration: distanceTime.duration
    };


}

module.exports.getFare = async (pickup, destination) => {
    const fareData = await calculateFareDetails(pickup, destination);

    return fareData.fare;
};

function getOtp(num) {
    function generateOtp(num) {
        const otp = crypto.randomInt(
            Math.pow(10, num - 1),
            Math.pow(10, num)
        ).toString();

        return otp;
    }

    return generateOtp(num);
}

module.exports.createRide = async ({
    user,
    pickup,
    destination,
    vehicleType
}) => {

    if (!user || !pickup || !destination || !vehicleType) {
        throw new Error('All fields are required');
    }

    const fareData = await calculateFareDetails(pickup, destination);

    const ride = await rideModel.create({
        user,
        pickup,
        destination,
        fare: fareData.fare[vehicleType],
        otp: getOtp(4),
        distance: fareData.distance,
        duration: fareData.duration,
        status: 'pending'
    });

    return ride;
};

module.exports.confirmRide = async (rideId, captainId) => {

    if (!rideId) {
        throw new Error('Ride id is required');
    }

    const ride = await rideModel.findOneAndUpdate(
        {
            _id: rideId,
            status: 'pending'
        },
        {
            status: 'accepted',
            captain: captainId
        },
        {
            new: true
        }
    ).populate('user')
        .populate('captain')
        .select('+otp')

    return ride;
};
module.exports.startRide = async ({ rideId, otp, captain }) => {

    // Check required fields
    if (!rideId || !otp) {
        throw new Error('Ride id and OTP are required');
    }

    // Find the ride
    const ride = await rideModel
        .findOne({
            _id: rideId
        })
        .populate('user')
        .populate('captain')
        .select('+otp');

    console.log("Ride ID:", rideId);
    console.log("Ride status:", ride.status);
    console.log("Entered OTP:", otp);
    console.log("Ride OTP:", ride.otp);

    // Check if ride exists
    if (!ride) {
        throw new Error('Ride not found');
    }

    // Check ride status
    if (ride.status !== 'accepted') {
        throw new Error('Ride not accepted');
    }

    // Check that this captain is assigned to the ride
    if (
        !ride.captain ||
        ride.captain._id.toString() !== captain._id.toString()
    ) {
        throw new Error('Captain is not assigned to this ride');
    }

    // Check OTP
    if (ride.otp !== otp) {
        throw new Error('Invalid OTP');
    }

    // Change ride status to ongoing
    await rideModel.findOneAndUpdate(
        {
            _id: rideId
        },
        {
            status: 'ongoing'
        }
    );

    // Update local object as well
    ride.status = 'ongoing';

    // Send message to user
    sendMessageToSocketId(
        ride.user.socketId,
        'ride-started',
        ride
    );

    // Return updated ride
    return ride;
};
module.exports.endRide = async ({ rideId, captain }) => {

    if (!rideId) {
        throw new Error('Ride id is required');
    }

    // Find the ride
    const ride = await rideModel.findOne({
        _id: rideId,
        captain: captain._id
    })
    .populate('user')
    .populate('captain')
    .select('+otp');

    // Check ride exists
    if (!ride) {
        throw new Error('Ride not found');
    }

    // Ride must currently be ongoing
    if (ride.status !== 'ongoing') {
        throw new Error('Ride not ongoing');
    }

    // Change status
    ride.status = 'completed';

    // Save updated ride
    await ride.save();

    // Return updated ride
    return ride;
};