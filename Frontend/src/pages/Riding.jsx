import React, { useContext, useEffect } from 'react';
import { MapPin, Wallet } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SocketDataContext } from '../context/SocketContext';
import LiveTracking from "../components/LiveTracking";

const Riding = () => {

    const location = useLocation();
    const navigate = useNavigate();

    // Ride data received from navigate()
    const ride = location.state?.ride;

    const { socket } = useContext(SocketDataContext);


    // Listen for ride-ended
    useEffect(() => {

        if (!socket) return;

        const handleRideEnded = (data) => {

            console.log("Ride ended:", data);

            navigate('/home', {
                replace: true
            });
        };

        socket.on('ride-ended', handleRideEnded);

        // Cleanup listener
        return () => {
            socket.off('ride-ended', handleRideEnded);
        };

    }, [socket, navigate]);


    return (
        <div className="h-screen w-screen">

            {/* Home Button */}
            <div className="absolute top-5 right-5 z-50">

                <Link
                    to="/home"
                    className="bg-gray-400 px-4 py-2 rounded-full shadow-md flex items-center gap-2"
                >
                    <i className="ri-home-5-line"></i>
                </Link>

            </div>


            {/* Map */}
            <div className="h-1/2">
                <LiveTracking ride={ride} />
            </div>


            {/* Ride Details */}
            <div className="h-1/2 bg-white rounded-t-3xl p-6">

                {/* Captain Details */}
                <div className="flex justify-between items-center border-b pb-4">

                    <img
                        className="h-16"
                        src="/pngwing.com.png"
                        alt=""
                    />

                    <div className="text-right">

                        <h4 className="text-gray-500">

                            {ride?.captain?.fullname?.firstname}{' '}

                            {ride?.captain?.fullname?.lastname}

                        </h4>


                        <h2 className="text-2xl font-bold">

                            {ride?.captain?.vehicle?.plate}

                        </h2>


                        <p className="text-gray-500">

                            {ride?.captain?.vehicle?.color}{' '}

                            {ride?.captain?.vehicle?.vehicleType}

                        </p>

                    </div>

                </div>


                {/* Pickup */}
                <div className="flex gap-4 py-5 border-b">

                    <MapPin />

                    <div>

                        <h4 className="font-semibold text-lg">
                            Pickup
                        </h4>

                        <p className="text-gray-500">
                            {ride?.pickup}
                        </p>

                    </div>

                </div>


                {/* Drop Off */}
                <div className="flex gap-4 py-5 border-b">

                    <MapPin />

                    <div>

                        <h4 className="font-semibold text-lg">
                            Drop Off
                        </h4>

                        <p className="text-gray-500">
                            {ride?.destination}
                        </p>

                    </div>

                </div>


                {/* Fare */}
                <div className="flex gap-4 py-5 border-b">

                    <Wallet />

                    <div>

                        <h4 className="font-semibold text-lg">
                            ₹{ride?.fare}
                        </h4>

                        <p className="text-gray-500">
                            Cash
                        </p>

                    </div>

                </div>


                {/* Payment */}
                <button
                    className="w-full mt-6 bg-green-600 text-white py-4 rounded-xl font-semibold"
                >
                    Make Payment
                </button>

            </div>

        </div>
    );
};

export default Riding;