const axios = require('axios');
const captainModel = require('../models/captain.model');

const NOMINATIM_HEADERS = {
    'User-Agent': 'Uber-App-Learning-Project/1.0'
};


// ==========================================
// GET ADDRESS COORDINATES
// ==========================================

module.exports.getAddressCoordinate = async (address) => {

    if (!address) {
        throw new Error('Address is required');
    }

    try {

        const response = await axios.get(
            'https://nominatim.openstreetmap.org/search',
            {
                params: {
                    format: 'json',
                    q: address,
                    limit: 1
                },
                headers: NOMINATIM_HEADERS
            }
        );

        if (!response.data.length) {
            throw new Error(
                `No coordinates found for: ${address}`
            );
        }

        const location = response.data[0];

        return {
            lat: parseFloat(location.lat),
            lng: parseFloat(location.lon)
        };

    } catch (error) {

        console.error(
            'NOMINATIM ERROR:',
            error.response?.data || error.message
        );

        throw error;
    }
};


// ==========================================
// GET DISTANCE + TIME
// ==========================================

module.exports.getDistanceTime = async (
    origin,
    destination
) => {

    if (!origin || !destination) {
        throw new Error(
            'Origin and destination are required'
        );
    }

    try {

        // Get coordinates
        const originLocation =
            await module.exports.getAddressCoordinate(
                origin
            );

        const destinationLocation =
            await module.exports.getAddressCoordinate(
                destination
            );


        // OSRM requires:
        // longitude,latitude

        const url =
            `https://router.project-osrm.org/route/v1/driving/` +
            `${originLocation.lng},${originLocation.lat};` +
            `${destinationLocation.lng},${destinationLocation.lat}` +
            `?overview=false`;


        const response = await axios.get(url);


        if (
            response.data.code !== 'Ok' ||
            !response.data.routes.length
        ) {
            throw new Error(
                'Unable to fetch distance and time'
            );
        }


        const route = response.data.routes[0];


        const distanceInKm =
            route.distance / 1000;

        const durationInMinutes =
            route.duration / 60;


        const totalSeconds =
            Math.round(route.duration);

        const hours =
            Math.floor(totalSeconds / 3600);

        const minutes =
            Math.floor(
                (totalSeconds % 3600) / 60
            );


        let durationText;

        if (hours > 0) {

            durationText =
                `${hours} hr ${minutes} min`;

        } else {

            durationText =
                `${minutes} min`;

        }


        return {

            distance:
                Number(
                    distanceInKm.toFixed(2)
                ),

            duration:
                Number(
                    durationInMinutes.toFixed(2)
                ),

            durationText,

            originLocation,

            destinationLocation
        };

    } catch (error) {

        console.error(
            'DISTANCE/TIME ERROR:',
            error.message
        );

        throw error;
    }
};


// ==========================================
// AUTOCOMPLETE
// ==========================================

module.exports.getAutoCompleteSuggestions = async (
    input
) => {

    if (!input) {
        throw new Error('query is required');
    }

    try {

        const response = await axios.get(
            'https://nominatim.openstreetmap.org/search',
            {
                params: {
                    format: 'json',
                    q: input,
                    limit: 5,
                    addressdetails: 1
                },
                headers: NOMINATIM_HEADERS
            }
        );


        if (!response.data.length) {
            throw new Error(
                'Unable to fetch suggestions'
            );
        }


        return response.data;

    } catch (error) {

        console.error(error);

        throw error;
    }
};


// ==========================================
// CAPTAINS IN RADIUS
// ==========================================
module.exports.getCaptainsInTheRadius = async (
    lat,
    lng,
    radius
) => {

    // Get all active captains
    const captains = await captainModel.find({
        status: 'active'
    });

    // Convert degrees to radians
    const toRadians = (degree) => {
        return degree * Math.PI / 180;
    };

    // Calculate distance between two coordinates
    const getDistanceInKm = (
        lat1,
        lng1,
        lat2,
        lng2
    ) => {

        const R = 6371;

        const dLat =
            toRadians(lat2 - lat1);

        const dLng =
            toRadians(lng2 - lng1);

        const a =
            Math.sin(dLat / 2) *
            Math.sin(dLat / 2) +

            Math.cos(toRadians(lat1)) *
            Math.cos(toRadians(lat2)) *

            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);

        const c =
            2 * Math.atan2(
                Math.sqrt(a),
                Math.sqrt(1 - a)
            );

        return R * c;
    };


    // Filter captains within radius
    const captainsInRadius =
        captains.filter((captain) => {

            if (
                !captain.location ||
                captain.location.lat === undefined ||
                captain.location.lng === undefined
            ) {
                return false;
            }

            const distance =
                getDistanceInKm(
                    lat,
                    lng,
                    captain.location.lat,
                    captain.location.lng
                );

            console.log(
                `Captain ${captain._id}: ${distance.toFixed(2)} km`
            );

            return distance <= radius;
        });


    return captainsInRadius;
};