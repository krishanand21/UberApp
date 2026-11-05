const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    captain: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'captain'
    },

    pickup: {
        type: String,
        required: true
    },

    destination: {
        type: String,
        required: true
    },

    // =========================
    // PICKUP COORDINATES
    // =========================

    pickupLocation: {
        lat: {
            type: Number,
            required: true
        },
        lng: {
            type: Number,
            required: true
        }
    },

    // =========================
    // DESTINATION COORDINATES
    // =========================

    destinationLocation: {
        lat: {
            type: Number,
            required: true
        },
        lng: {
            type: Number,
            required: true
        }
    },

    fare: {
        type: Number,
        required: true
    },

    status: {
        type: String,
        enum: [
            'pending',
            'accepted',
            'ongoing',
            'completed',
            'cancelled'
        ],
        default: 'pending'
    },

    duration: {
        type: Number,
        required: true
    },

    distance: {
        type: Number,
        required: true
    },

    paymentID: {
        type: String
    },

    orderId: {
        type: String
    },

    signature: {
        type: String
    },

    otp: {
        type: String,
        select: false,
        required: true
    }

});

module.exports = mongoose.model('Ride', rideSchema);