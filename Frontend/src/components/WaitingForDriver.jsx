import React from "react";
import {
  Shield,
  Phone,
  MapPin,
  Share2,
  Star,
} from "lucide-react";

const WaitingForDriver = ({
  waitingForDriver,
  setWaitingForDriver
}) => {
  return (
    <div className="bg-white rounded-t-3xl">
      <h5
        className="p-1 text-center w-[93%] absolute top-0"
        onClick={() => {
          setWaitingForDriver(false);
        }}
      >
        <i className="text-3xl text-gray-200 ri-arrow-down-wide-line"></i>
      </h5>

      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 border-b">
        <h2 className="text-3xl font-semibold">
          Meet at the pickup point
        </h2>

        <div className="bg-black text-white h-20 w-20 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold">2</span>
          <span className="text-xl">min</span>
        </div>
      </div>

      {/* Driver Info */}
      <div className="px-6 py-6">
        <div className="flex justify-between items-center">

          {/* Driver + Car */}
          <div className="flex items-center gap-3">
            <img
              src="https://randomuser.me/api/portraits/men/32.jpg"
              alt="Driver"
              className="h-20 w-20 rounded-full object-cover"
            />

            <img
              src="https://img.icons8.com/fluency/240/car.png"
              alt="Car"
              className="h-24 object-contain"
            />
          </div>

          {/* Car Details */}
          <div className="text-right">
            <h4 className="text-xl uppercase">
              SANTH
            </h4>

            <h2 className="text-5xl font-bold">
              KA15AK00-0
            </h2>

            <p className="text-gray-500 text-2xl mt-1">
              White Suzuki S-Presso LXI
            </p>

            <div className="flex items-center justify-end gap-1 mt-2">
              <Star
                size={18}
                fill="currentColor"
              />
              <span className="text-xl">
                4.9
              </span>
            </div>
          </div>
        </div>

        {/* Message Box */}
        <div className="mt-8">
          <button className="bg-gray-100 px-6 py-4 rounded-2xl text-gray-500 text-2xl flex items-center gap-3">
            Send a message...
            <i className="ri-send-plane-fill"></i>
          </button>
        </div>

        {/* Actions */}
        <div className="flex justify-around mt-10">

          <div className="flex flex-col items-center gap-3">
            <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center">
              <Shield size={32} />
            </div>
            <p className="text-xl">
              Safety
            </p>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center">
              <Share2 size={32} />
            </div>
            <p className="text-xl">
              Share my trip
            </p>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center">
              <Phone size={32} />
            </div>
            <p className="text-xl">
              Call driver
            </p>
          </div>
        </div>
      </div>

      {/* Pickup */}
      <div className="border-t px-6 py-5 mt-4">
        <div className="flex items-start gap-4">
          <MapPin size={22} />

          <div>
            <h4 className="font-semibold text-3xl">
              562/11-A
            </h4>

            <p className="text-gray-500 text-xl">
              Kaikondrahalli, Bengaluru,
              Karnataka
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WaitingForDriver;
