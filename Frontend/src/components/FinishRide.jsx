import React from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';


const FinishRide = (props) => {

    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    async function endRide() {

        try {
            setLoading(true);
            const response = await axios.post(
                `${import.meta.env.VITE_BASE_URL}/rides/end-ride`,
                {
                    rideId: props.ride._id
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            console.log("Ride ended:", response.data);

            if (response.status === 200) {

                props.setFinishRidePanel(false);

                navigate('/captain-home');
            }

        } catch (error) {

            console.error(
                "Error ending ride:",
                error.response?.data || error.message
            );

        } finally {

            setLoading(false);

        }
    }

    return (
        <div className="bg-white rounded-t-3xl p-5 flex flex-col h-full">

            {/* Down Arrow */}
            <div className="flex justify-center mb-2">

                <button
                    onClick={() => {
                        props.setFinishRidePanel(false);
                    }}
                >
                    <i className="ri-arrow-down-wide-fill text-3xl text-gray-400"></i>
                </button>

            </div>


            <h2 className="text-3xl font-semibold mb-5">
                Finish this Ride
            </h2>


            {/* Rider Info */}
            <div className="flex justify-between items-center bg-yellow-50 p-4 rounded-xl">

                <div className="flex items-center gap-3">

                    <img
                        src="https://randomuser.me/api/portraits/women/44.jpg"
                        alt=""
                        className="w-14 h-14 rounded-full object-cover"
                    />

                    <div>

                        <h4 className="font-semibold text-lg">
                            {props.ride?.user?.fullname?.firstname}{" "}
                            {props.ride?.user?.fullname?.lastname}
                        </h4>

                    </div>

                </div>


                <div className="text-right">

                    <h4 className="font-bold text-xl">
                        ₹{props.ride?.fare}
                    </h4>

                    <p className="text-gray-500">
                        {props.ride?.distance} km
                    </p>

                </div>

            </div>


            {/* Pickup */}
            <div className="mt-5 border-b pb-4">

                <p className="text-xs text-gray-400 uppercase">
                    Pick Up
                </p>

                <h4 className="text-lg font-medium mt-1">
                    {props.ride?.pickup}
                </h4>

            </div>


            {/* Drop Off */}
            <div className="mt-4 border-b pb-4">

                <p className="text-xs text-gray-400 uppercase">
                    Drop Off
                </p>

                <h4 className="text-lg font-medium mt-1">
                    {props.ride?.destination}
                </h4>

            </div>


            {/* Fare */}
            <div className="mt-4">

                <p className="text-xs text-gray-400 uppercase mb-3">
                    Trip Fare
                </p>

                <div className="flex justify-between py-1">
                    <span>Distance</span>
                    <span>
                        {props.ride?.distance} km
                    </span>
                </div>

                <div className="flex justify-between py-1">
                    <span>Duration</span>
                    <span>
                        {props.ride?.duration} min
                    </span>
                </div>

                <div className="flex justify-between py-1 font-semibold">
                    <span>Paid Amount</span>
                    <span>
                        ₹{props.ride?.fare}
                    </span>
                </div>

            </div>

            {/* FINISH */}
            <div className="mt-8">
                <button
                    onClick={endRide}
                    disabled={loading}
                    className="w-full bg-green-600 text-white font-semibold py-4 rounded-xl disabled:opacity-50"
                >
                    {loading
                        ? "Finishing..."
                        : "Finish Ride"}

                </button>
            </div>
        </div>
    );
};

export default FinishRide;