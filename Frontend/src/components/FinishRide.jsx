import React from 'react'
import { Link } from 'react-router-dom';
const FinishRide = (props) => {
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
                            Esther Berry
                        </h4>

                        <div className="flex gap-2 mt-1">
                            <span className="bg-yellow-200 text-xs px-2 py-1 rounded-full">
                                ApplePay
                            </span>

                            <span className="bg-yellow-200 text-xs px-2 py-1 rounded-full">
                                Discount
                            </span>
                        </div>
                    </div>
                </div>

                <div className="text-right">
                    <h4 className="font-bold text-xl">
                        ₹69.69
                    </h4>

                    <p className="text-gray-500">
                        2.2 km
                    </p>
                </div>
            </div>

            {/* Pickup */}
            <div className="mt-5 border-b pb-4">
                <p className="text-xs text-gray-400 uppercase">
                    Pick Up
                </p>

                <h4 className="text-lg font-medium mt-1">
                    7958 Swift Village
                </h4>
            </div>

            {/* Drop Off */}
            <div className="mt-4 border-b pb-4">
                <p className="text-xs text-gray-400 uppercase">
                    Drop Off
                </p>

                <h4 className="text-lg font-medium mt-1">
                    105 William St, Chicago, US
                </h4>
            </div>


            {/* Fare Details */}
            <div className="mt-4">
                <p className="text-xs text-gray-400 uppercase mb-3">
                    Trip Fare
                </p>

                <div className="flex justify-between py-1">
                    <span>Apple Pay</span>
                    <span>₹15.20</span>
                </div>

                <div className="flex justify-between py-1">
                    <span>Discount</span>
                    <span>₹10.19</span>
                </div>

                <div className="flex justify-between py-1 font-semibold">
                    <span>Paid Amount</span>
                    <span>₹69.69</span>
                </div>
            </div>

            {/* Buttons */}
            {/* Complete Ride Button */}
            <div className="mt-8 ">
                <Link to='/captain-home'
                    className="block w-full text-center bg-green-600 text-white font-semibold py-4 rounded-xl"
                >
                    Finish Ride
                </Link>
            </div>
        </div>
    );

}

export default FinishRide
