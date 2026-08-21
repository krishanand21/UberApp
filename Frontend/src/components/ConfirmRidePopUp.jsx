import React, { useState } from "react";
import { Link } from "react-router-dom";


const ConfirmRidePopUp = (props)=>{

    const [otp, setOtp] = useState("");
    const submitHandler=(e)=>{
        e.preventDefault()
    }

  return (
    <div className="bg-white rounded-t-3xl p-5 flex flex-col h-full">

      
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
      <div className="mt-6 w-full">
  <form onSubmit={(e)=>{
    submitHandler(e);
  }}>
    <input
    value = {otp}
    onChange={(e)=>setOtp(e.target.value)}
      type="text"
      placeholder="Enter OTP"
      className="bg-[#eee] px-6 py-4 font-mono text-lg rounded-lg w-full"
    />

    <Link
      to="/captain-riding"
      className="w-full mt-5 flex justify-center bg-green-600 text-white font-semibold p-3 rounded-lg"
    >
      Confirm
    </Link>

    <button
      onClick={() => {
        props.setConfirmRidePopupPanel(false);
        props.setRidePopupPanel(false);
      }}
      className="w-full mt-2 bg-red-600 text-white font-semibold p-3 rounded-lg"
    >
      Cancel
    </button>
  </form>
</div>
    </div>
  );
};

export default ConfirmRidePopUp;