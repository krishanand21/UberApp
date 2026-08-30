import React, { useContext, useEffect, useState } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap
} from "react-leaflet";

import L from "leaflet";

import { SocketDataContext } from "../context/SocketContext";


// Fix Leaflet's default marker icons
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});


// Component to automatically move the map
// when captain location changes
const MapUpdater = ({ location }) => {

    const map = useMap();

    useEffect(() => {

        if (!location) return;

        map.setView(
            [location.lat, location.lng],
            map.getZoom()
        );

    }, [location, map]);

    return null;
};


const LiveTracking = ({ ride }) => {

    const { socket } = useContext(SocketDataContext);

    const [captainLocation, setCaptainLocation] = useState(
        ride?.captain?.location || null
    );


    // Listen for captain's live location
    useEffect(() => {

        if (!socket) return;

        const handleCaptainLocation = (data) => {

            console.log(
                "Captain location:",
                data
            );

            if (!data?.location) return;

            setCaptainLocation({
                lat: Number(data.location.lat),
                lng: Number(data.location.lng)
            });

        };


        socket.on(
            "captain-location",
            handleCaptainLocation
        );


        return () => {

            socket.off(
                "captain-location",
                handleCaptainLocation
            );

        };

    }, [socket]);


    // Initial location
    const initialLocation = captainLocation || {
        lat: 25.2513,
        lng: 87.0430
    };


    return (

        <MapContainer
            center={[
                initialLocation.lat,
                initialLocation.lng
            ]}
            zoom={15}
            scrollWheelZoom={true}
            className="h-full w-full"
        >

            {/* OpenStreetMap */}
            <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />


            {/* Automatically move map */}
            <MapUpdater
                location={captainLocation}
            />


            {/* Captain */}
            {captainLocation && (

                <Marker
                    position={[
                        captainLocation.lat,
                        captainLocation.lng
                    ]}
                >

                    <Popup>
                        🚗 Captain
                    </Popup>

                </Marker>

            )}

        </MapContainer>

    );
};


export default LiveTracking;