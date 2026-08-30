import React from "react";
import { MapPin, Star } from "lucide-react";

const WaitingForDriver = (props) => {

  const ride = props.ride;

  console.log("WAITING FOR DRIVER RIDE:", ride);

  return (
    <div className="bg-white rounded-t-3xl overflow-hidden">

      {/* Close Button */}
      <div
        className="flex justify-center py-2 cursor-pointer"
        onClick={() => props.setWaitingForDriver(false)}
      >
        <i className="ri-arrow-down-wide-line text-3xl text-gray-300"></i>
      </div>


      {/* Driver & Vehicle */}
      <div className="px-6 py-5">

        <div className="flex items-center justify-between">

          {/* Car */}
          <div className="flex items-center gap-5">

            <img
              src="https://img.icons8.com/fluency/240/car.png"
              alt="Car"
              className="w-24 h-16 object-contain"
            />

            <div className="w-3 h-3 rounded-full bg-gray-400"></div>

          </div>


          {/* Driver Details */}
          <div className="text-right">

            {/* NAME */}
            <h4 className="text-lg font-semibold text-black">
              {ride?.captain?.fullname?.firstname}{" "}
              {ride?.captain?.fullname?.lastname}
            </h4>

            {/* PLATE */}
            <h2 className="text-2xl font-bold text-black">
              {ride?.captain?.vehicle?.plate}
            </h2>

            {/* VEHICLE */}
            <p className="text-sm text-gray-500">
              {ride?.captain?.vehicle?.color}{" "}
              {ride?.captain?.vehicle?.vehicleType}
            </p>

            {/* RATING */}
            <div className="flex items-center justify-end mt-2">
              <div className="bg-gray-100 border border-gray-200 rounded-lg px-3 py-1.5">
                <span className="text-xs text-gray-500 mr-2">
                  OTP
                </span>

                <span className="text-lg font-bold tracking-[0.25em] text-black">
                  {ride?.otp}
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>

   


      {/* PICKUP */ }
  <div className="border-t border-gray-200 px-6 py-5">

    <div className="flex items-start gap-4">

      <MapPin
        size={22}
        className="mt-1 shrink-0"
      />

      <div>

        <p className="text-xs text-gray-400 uppercase">
          Pickup
        </p>

        <h4 className="text-base font-medium mt-1 text-black">
          {ride?.pickup}
        </h4>

      </div>

    </div>

  </div>


  {/* DROP OFF */ }
  <div className="border-t border-gray-200 px-6 py-5">

    <div className="flex items-start gap-4">

      <MapPin
        size={22}
        className="mt-1 shrink-0"
      />

      <div>

        <p className="text-xs text-gray-400 uppercase">
          Drop Off
        </p>

        <h4 className="text-base font-medium mt-1 text-black">
          {ride?.destination}
        </h4>

      </div>

    </div>

  </div>


  {/* PAYMENT */ }
  <div className="border-t border-gray-200 px-6 py-5">

    <div className="flex items-start gap-4">

      <i className="ri-wallet-3-line text-xl mt-1"></i>

      <div>

        <p className="text-xs text-gray-400 uppercase">
          Payment
        </p>

        <h4 className="text-lg font-semibold mt-1 text-black">
          ₹{ride?.fare}
        </h4>

        <p className="text-sm text-gray-500">
          Cash
        </p>

      </div>

    </div>

  </div>

    </div >
  );
};

export default WaitingForDriver;