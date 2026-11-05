import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const ConfirmRidePopUp = (props) => {

  const [otp, setOtp] = useState("");

  const navigate = useNavigate();

const submitHandler = async (e) => {

    e.preventDefault();

    try {

        const response = await axios.get(
            `${import.meta.env.VITE_BASE_URL}/rides/start-ride`,
            {
                params: {
                    rideId: props.ride._id,
                    otp: otp
                },

                headers: {
                    Authorization:
                        `Bearer ${localStorage.getItem("token")}`
                }
            }
        );


        console.log(
            "Ride started:",
            response.data
        );


        props.setConfirmRidePopupPanel(false);

        props.setRidePopupPanel(false);


        // IMPORTANT
        navigate("/captain-riding", {
            state: {
                ride: response.data
            }
        });


    } catch (error) {

        console.error(
            "Error starting ride:",
            error.response?.data ||
            error.message
        );

    }

};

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
          <span>{props.ride?.distance} km</span>
        </div>

        <div className="flex justify-between py-1">
          <span>Duration</span>
          <span>{props.ride?.duration} min</span>
        </div>

        <div className="flex justify-between py-1 font-semibold">
          <span>Total Fare</span>
          <span>₹{props.ride?.fare}</span>
        </div>

      </div>


      {/* OTP */}
      <div className="mt-6 w-full">

        <form onSubmit={submitHandler}>

          <input
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            type="text"
            maxLength={6}
            placeholder="Enter OTP"
            className="bg-[#eee] px-6 py-4 font-mono text-lg rounded-lg w-full"
          />

          {/* Confirm */}
          <button
            type="submit"
            className="w-full mt-5 bg-green-600 text-white font-semibold p-3 rounded-lg"
          >
            Confirm
          </button>

          {/* Cancel */}
          <button
            type="button"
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