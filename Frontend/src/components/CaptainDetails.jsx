
import { useContext } from "react"
import {CaptainDataContext} from '../context/CaptainContext'


const CaptainDetails = ({setRidePopupPanel, captainStatus}) => {
  const {captain} = useContext(CaptainDataContext)
  const captainFullName = [
    captain?.fullname?.firstname,
    captain?.fullname?.lastname
  ].filter(Boolean).join(' ');

  return (
    <div>
        {/* Online Status */}
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-2xl font-semibold">
              Captain Dashboard
            </h4>
            <p className="mt-1 text-lg font-medium text-gray-800 capitalize">
              {captainFullName || 'Captain'}
            </p>
          </div>

          <span className={`px-3 py-1 rounded-full font-semibold ${
            captainStatus === 'active' 
              ? 'bg-green-100 text-green-700' 
              : 'bg-red-100 text-red-700'
          }`}>
            {captainStatus === 'active' ? 'Online' : 'Offline'}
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
