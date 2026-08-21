import React from "react";

const RidePopUp = ({ setRidePopupPanel, setConfirmRidePopupPanel}) => {
  return (
    <div className="bg-white rounded-t-3xl p-5">

      {/* Close Button */}
      <div className="flex justify-center">
        <button
          onClick={() => setRidePopupPanel(false)}
          className="text-3xl text-gray-400"
        >
          <i className="ri-arrow-down-wide-fill"></i>
        </button>
      </div>

      <h3 className="text-2xl font-semibold mb-5">
        New Ride Available
      </h3>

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

      {/* Drop */}
      <div className="mt-4">
        <p className="text-xs text-gray-400 uppercase">
          Drop Off
        </p>

        <h4 className="text-lg font-medium mt-1">
          105 William St, Chicago, US
        </h4>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 mt-8">
        <button
          onClick={() => setRidePopupPanel(false)}
          className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-600 font-semibold"
        >
          Ignore
        </button>

        <button
          onClick={() => setConfirmRidePopupPanel(true)}
          className="flex-1 py-3 rounded-xl bg-yellow-400 text-black font-semibold"
        >
          Accept
        </button>
      </div>
    </div>
  );
};

export default RidePopUp;