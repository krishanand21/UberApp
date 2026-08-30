import { MapPin, Square, Wallet } from "lucide-react";

const ConfirmRidePanel = (props) => {
    return (
        <div className="bg-white p-6 rounded-t-3xl">
            {/* Close Button */}
            <div className="relative">
                <button
                    onClick={() => {
                        props.setConfirmRidePanel(false);
                        props.setVehiclePanelOpen(true);
                        
                    }}
                    className="absolute right-0 -top-2 text-3xl text-gray-500 cursor-pointer"
                >
                    <i className="ri-arrow-down-wide-fill"></i>
                </button>

                <h3 className="text-2xl font-semibold text-center mb-5">
                    Confirm your Ride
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
                            Pickup
                        </h4>
                        <p className="text-gray-500">
                            {props.pickup}
                        </p>
                    </div>
                </div>

                {/* Destination */}
                <div className="flex items-start gap-4 py-4 border-b">
                    <Square size={18} fill="black" />
                    <div>
                        <h4 className="font-semibold text-lg">
                            Destination
                        </h4>
                        <p className="text-gray-500">
                            {props.destination}
                        </p>
                    </div>
                </div>

                {/* Fare */}
                <div className="flex items-start gap-4 py-4">
                    <Wallet size={22} />
                    <div>
                        <h4 className="font-semibold text-lg">
                            {props.fare?.[props.vehicleType] ? `₹${props.fare[props.vehicleType]}` : 'Loading...'}
                        </h4>
                        <p className="text-gray-500">
                            Cash Cash
                        </p>
                    </div>
                </div>
            </div>

            {/* Confirm Button */}
            <button
            onClick={()=>{
                props.setVehiclefound(true);
                props.setConfirmRidePanel(false);
                props.createRide()

            }}
                className="w-full bg-green-600 text-white font-semibold py-3 rounded-xl mt-6 hover:bg-green-700 transition"
            >
                Confirm Ride
            </button>
        </div>
    );
};

export default ConfirmRidePanel;
