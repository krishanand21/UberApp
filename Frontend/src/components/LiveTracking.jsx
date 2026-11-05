import React, {
    useContext,
    useEffect,
    useState
} from "react";

import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Polyline,
    useMap
} from "react-leaflet";

import L from "leaflet";

import { SocketDataContext } from "../context/SocketContext";


// ==========================================
// FIX LEAFLET ICON
// ==========================================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({

    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"

});


// ==========================================
// FIT MAP
// ==========================================

const MapBounds = ({
    pickup,
    destination,
    captain
}) => {

    const map = useMap();


    useEffect(() => {

        const points = [];


        if (pickup) {

            points.push([
                pickup.lat,
                pickup.lng
            ]);

        }


        if (destination) {

            points.push([
                destination.lat,
                destination.lng
            ]);

        }


        if (captain) {

            points.push([
                captain.lat,
                captain.lng
            ]);

        }


        if (points.length > 1) {

            const bounds =
                L.latLngBounds(points);


            map.fitBounds(
                bounds,
                {
                    padding: [
                        50,
                        50
                    ]
                }
            );

        }

    }, [
        pickup,
        destination,
        captain,
        map
    ]);


    return null;
};


// ==========================================
// LIVE TRACKING
// ==========================================

const LiveTracking = ({
    ride
}) => {

    const {
        socket
    } = useContext(
        SocketDataContext
    );


    const [
        captainLocation,
        setCaptainLocation
    ] = useState(
        ride?.captain?.location || null
    );


    const [
        route,
        setRoute
    ] = useState([]);


    // ==========================================
    // CAPTAIN LOCATION
    // ==========================================

    useEffect(() => {

        if (!socket) return;


        const handleCaptainLocation =
            (data) => {

                console.log(
                    "Captain live location:",
                    data
                );


                if (!data?.location) {
                    return;
                }


                setCaptainLocation({

                    lat:
                        Number(
                            data.location.lat
                        ),

                    lng:
                        Number(
                            data.location.lng
                        )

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


    // ==========================================
    // LOCATIONS
    // ==========================================

    const pickup =
        ride?.pickupLocation;


    const destination =
        ride?.destinationLocation;


    // ==========================================
    // GET ACTUAL ROAD ROUTE
    // ==========================================

    useEffect(() => {

        if (
            !pickup ||
            !destination
        ) {

            return;

        }


        const getRoute =
            async () => {

                try {

                    const url =
                        `https://router.project-osrm.org/route/v1/driving/` +
                        `${pickup.lng},${pickup.lat};` +
                        `${destination.lng},${destination.lat}` +
                        `?overview=full&geometries=geojson`;


                    const response =
                        await fetch(url);


                    const data =
                        await response.json();


                    if (
                        data.code !== "Ok" ||
                        !data.routes?.length
                    ) {

                        return;

                    }


                    const coordinates =
                        data.routes[0]
                            .geometry
                            .coordinates
                            .map(
                                ([lng, lat]) => [
                                    lat,
                                    lng
                                ]
                            );


                    setRoute(
                        coordinates
                    );


                } catch (error) {

                    console.error(
                        "Route error:",
                        error
                    );

                }

            };


        getRoute();

    }, [
        pickup,
        destination
    ]);


    // ==========================================
    // INITIAL CENTER
    // ==========================================

    const initialLocation =
        captainLocation ||
        pickup ||
        destination || {

            lat: 25.2513,

            lng: 87.0430

        };


    return (

        <MapContainer

            center={[
                initialLocation.lat,
                initialLocation.lng
            ]}

            zoom={14}

            scrollWheelZoom={true}

            className="h-full w-full"

        >

            <TileLayer

                attribution="&copy; OpenStreetMap contributors"

                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

            />


            <MapBounds

                pickup={pickup}

                destination={destination}

                captain={captainLocation}

            />


            {/* =========================
                PICKUP
            ========================= */}

            {pickup && (

                <Marker
                    position={[
                        pickup.lat,
                        pickup.lng
                    ]}
                >

                    <Popup>
                        📍 Pickup
                    </Popup>

                </Marker>

            )}


            {/* =========================
                DESTINATION
            ========================= */}

            {destination && (

                <Marker
                    position={[
                        destination.lat,
                        destination.lng
                    ]}
                >

                    <Popup>
                        🏁 Destination
                    </Popup>

                </Marker>

            )}


            {/* =========================
                CAPTAIN
            ========================= */}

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


            {/* =========================
                ROAD ROUTE
            ========================= */}

            {route.length > 0 && (

                <Polyline

                    positions={route}

                    pathOptions={{
                        weight: 6
                    }}

                />

            )}

        </MapContainer>

    );

};


export default LiveTracking;