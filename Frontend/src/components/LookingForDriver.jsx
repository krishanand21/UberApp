import React from "react";
import { MapPin, Square, Wallet } from "lucide-react";

const LookingForDriver = ({setVehiclefound}) => {
    return (
        <div className="bg-white p-6 rounded-t-3xl">
            {/* Close Button */}
            <div className="relative">
                <button
                    onClick={() => {
                        setVehiclefound(false);
                    }}
                    className="absolute right-0 -top-2 text-3xl text-gray-500 cursor-pointer"
                >
                    <i className="ri-arrow-down-wide-fill"></i>
                </button>

                <h3 className="text-2xl font-semibold text-center mb-5">
                    Looking for a Driver
                </h3>
            </div>

            {/* Vehicle Image */}
            <div className="flex justify-center">
                <img
                    className="h-32 object-contain"
                    src="https://img.icons8.com/fluency/240/car.png"
                    alt="UberGo"
                />
            </div>

            {/* Ride Details */}
            <div className="mt-6">

                {/* Pickup */}
                <div className="flex items-start gap-4 py-4 border-b">
                    <MapPin size={22} />
                    <div>
                        <h4 className="font-semibold text-lg">
                            562/11-A
                        </h4>
                        <p className="text-gray-500">
                            Kaikondrahalli, Bengaluru, Karnataka
                        </p>
                    </div>
                </div>

                {/* Destination */}
                <div className="flex items-start gap-4 py-4 border-b">
                    <Square size={18} fill="black" />
                    <div>
                        <h4 className="font-semibold text-lg">
                            Third Wave Coffee
                        </h4>
                        <p className="text-gray-500">
                            17th Cross Rd, PWD Quarters,
                            1st Sector, HSR Layout,
                            Bengaluru, Karnataka
                        </p>
                    </div>
                </div>

                {/* Fare */}
                <div className="flex items-start gap-4 py-4">
                    <Wallet size={22} />
                    <div>
                        <h4 className="font-semibold text-lg">
                            ₹193.20
                        </h4>
                        <p className="text-gray-500">
                            Cash Cash
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LookingForDriver;