import React, {
    useEffect,
    useState
} from "react";

import {
    MapContainer,
    TileLayer,
    Marker,
    Popup
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";


// Fix Leaflet default marker
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({

    iconRetinaUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",

    iconUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",

    shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png"

});


const CaptainLiveTracking = ({
    socket,
    ride
}) => {

    const [
        captainLocation,
        setCaptainLocation
    ] = useState(
        ride?.captain?.location || null
    );


    // ==================================
    // GET CAPTAIN GPS
    // ==================================

    useEffect(() => {

        if (!socket || !ride?._id) {
            return;
        }


        const captainId =
            localStorage.getItem("userId");


        if (!captainId) {
            return;
        }


        const updateLocation = () => {

            if (!navigator.geolocation) {
                return;
            }


            navigator.geolocation.getCurrentPosition(

                (position) => {

                    const lat =
                        position.coords.latitude;

                    const lng =
                        position.coords.longitude;


                    const newLocation = {
                        lat,
                        lng
                    };


                    // Update marker immediately
                    setCaptainLocation(
                        newLocation
                    );


                    // Send to backend
                    socket.emit(
                        "update-location-captain",
                        {

                            userId:
                                captainId,

                            rideId:
                                ride._id,

                            location:
                                newLocation

                        }
                    );


                    console.log(
                        "Captain location:",
                        newLocation
                    );

                },

                (error) => {

                    console.log(
                        "GPS error:",
                        error.message
                    );

                }

            );

        };


        // Immediately
        updateLocation();


        // Every 5 seconds
        const interval =
            setInterval(
                updateLocation,
                5000
            );


        return () => {

            clearInterval(
                interval
            );

        };

    }, [
        socket,
        ride?._id
    ]);


    // ==================================
    // WAITING FOR LOCATION
    // ==================================

    if (!captainLocation) {

        return (
            <div className="h-full w-full flex items-center justify-center bg-gray-200">

                <div className="text-center">

                    <p className="font-semibold text-lg">
                        Live Ride
                    </p>

                    <p className="text-gray-500">
                        Getting your location...
                    </p>

                </div>

            </div>
        );

    }


    // ==================================
    // MAP
    // ==================================

    return (

        <MapContainer

            center={[
                captainLocation.lat,
                captainLocation.lng
            ]}

            zoom={15}

            scrollWheelZoom={true}

            className="h-full w-full"
        >

            <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />


            {/* Captain */}
            <Marker
                position={[
                    captainLocation.lat,
                    captainLocation.lng
                ]}
            >

                <Popup>
                    You are here
                </Popup>

            </Marker>


        </MapContainer>

    );

};


export default CaptainLiveTracking;