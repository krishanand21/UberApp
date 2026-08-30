const axios = require('axios');
const captainModel = require('../models/captain.model');

module.exports.getAddressCoordinate = async (address) => {

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;

    try {

        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Uber-App-Learning-Project/1.0'
            }
        });

        if (response.data.length > 0) {

            const location = response.data[0];

            return {
                lat: parseFloat(location.lat),
                lng: parseFloat(location.lon)
            };

        } else {
            throw new Error('No coordinates found');
        }

    } catch (error) {
        console.error("NOMINATIM ERROR:", error.response?.data || error.message);
        throw error;
    }
};

module.exports.getDistanceTime = async (origin, destination) => {

    if (!origin || !destination) {
        throw new Error('Origin and destination are required');
    }

    try {

        // 1. Get origin coordinates
        const originResponse = await axios.get(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(origin)}`,
            {
                headers: {
                    'User-Agent': 'Uber-App-Learning-Project/1.0'
                }
            }
        );

        // 2. Get destination coordinates
        const destinationResponse = await axios.get(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(destination)}`,
            {
                headers: {
                    'User-Agent': 'Uber-App-Learning-Project/1.0'
                }
            }
        );

        if (
            originResponse.data.length === 0 ||
            destinationResponse.data.length === 0
        ) {
            throw new Error('Location not found');
        }

        const originLocation = originResponse.data[0];
        const destinationLocation = destinationResponse.data[0];

        const originLat = parseFloat(originLocation.lat);
        const originLng = parseFloat(originLocation.lon);

        const destinationLat = parseFloat(destinationLocation.lat);
        const destinationLng = parseFloat(destinationLocation.lon);

        // 3. OSRM expects longitude,latitude
        const url =
            `https://router.project-osrm.org/route/v1/driving/` +
            `${originLng},${originLat};${destinationLng},${destinationLat}` +
            `?overview=false`;

        // 4. Get route
        const response = await axios.get(url);

        if (response.data.code === 'Ok') {

            const route = response.data.routes[0];

            // Numeric values for fare calculation
            const distanceInKm = route.distance / 1000;
            const durationInMinutes = route.duration / 60;

            // Readable duration
            const totalSeconds = Math.round(route.duration);

            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);

            let durationText;

            if (hours > 0) {
                durationText = `${hours} hr ${minutes} min`;
            } else {
                durationText = `${minutes} min`;
            }

            return {
                distance: Number(distanceInKm.toFixed(2)),
                duration: Number(durationInMinutes.toFixed(2)),
                durationText: durationText
            };

        } else {
            throw new Error('Unable to fetch distance and time');
        }

    } catch (error) {
        console.error(error);
        throw error;
    }
};

module.exports.getAutoCompleteSuggestions = async (input) => {

    if (!input) {
        throw new Error('query is required');
    }

    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(input)}&limit=5&addressdetails=1`;

    try {
        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Uber-App-Learning-Project/1.0'
            }
        });

        if (response.data.length > 0) {
            return response.data;
        } else {
            throw new Error('Unable to fetch suggestions');
        }

    } catch (err) {
        console.error(err);
        throw err;
    }
};

module.exports.getCaptainsInTheRadius = async (lat, lng, radius) => {

    const captains = await captainModel.find({
        $and: [
            {
                location: {
                    $geoWithin: {
                        $centerSphere: [[lat, lng], radius / 6371]
                    }
                }
            },
            { status: 'active' }
        ]
    });

    return captains;
};