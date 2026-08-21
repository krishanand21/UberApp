import React from 'react'

const CaptainDetails = ({setRidePopupPanel}) => {
  return (
    <div>
        {/* Online Status */}
        <div className="flex justify-between items-center">
          <h4 className="text-2xl font-semibold">
            Captain Dashboard
          </h4>

          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full">
            Online
          </span>
        </div>

        {/* Earnings */}
        <div className="flex justify-between items-center mt-6">
          <div>
            <h2 className="text-3xl font-bold">
              ₹1,250
            </h2>

            <p className="text-gray-500">
              Today's Earnings
            </p>
          </div>

          <i className="ri-money-rupee-circle-line text-4xl"></i>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-8">

          <div className="bg-gray-100 rounded-xl p-4 text-center">
            <h3 className="font-bold text-xl">12</h3>
            <p className="text-sm text-gray-500">
              Trips
            </p>
          </div>

          <div className="bg-gray-100 rounded-xl p-4 text-center">
            <h3 className="font-bold text-xl">4.9</h3>
            <p className="text-sm text-gray-500">
              Rating
            </p>
          </div>

          <div className="bg-gray-100 rounded-xl p-4 text-center">
            <h3 className="font-bold text-xl">8 hrs</h3>
            <p className="text-sm text-gray-500">
              Online
            </p>
          </div>

        </div>

      </div>
   
  )
}

export default CaptainDetails
