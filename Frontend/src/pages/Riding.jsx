import React from 'react'
import { MapPin, Wallet } from 'lucide-react'
import { Link } from "react-router-dom";

const Riding = () => {
    return (
        <div className='h-screen w-screen'>

            <div className="absolute top-5 right-5 z-50">
                <Link
                    to="/home"
                    className="bg-gray-400 px-4 py-2 rounded-full shadow-md flex items-center gap-2"
                >
                    <i className="ri-home-5-line "></i>
                   
                </Link>
            </div>
            {/* Map */}
            <div className='h-1/2'>
                <img
                    className='h-full w-full object-cover'
                    src='https://miro.medium.com/max/1280/0*gwMx05pqII5hbfmX.gif'
                    alt=''
                />
            </div>

            {/* Ride Details */}
            <div className='h-1/2 bg-white rounded-t-3xl p-6'>

                <div className='flex justify-between items-center border-b pb-4'>
                    <img
                        className='h-16'
                        src='/pngwing.com.png'
                        alt=''
                    />

                    <div className='text-right'>
                        <h4 className='text-gray-500'>
                            Sarthak
                        </h4>

                        <h2 className='text-2xl font-bold'>
                            MP04 AB 1234
                        </h2>

                        <p className='text-gray-500'>
                            Maruti Suzuki Alto
                        </p>
                    </div>
                </div>

                {/* Pickup */}
                <div className='flex gap-4 py-5 border-b'>
                    <MapPin />
                    <div>
                        <h4 className='font-semibold text-lg'>
                            562/11-A
                        </h4>

                        <p className='text-gray-500'>
                            Kankariya Talab, Bhopal
                        </p>
                    </div>
                </div>

                {/* Fare */}
                <div className='flex gap-4 py-5 border-b'>
                    <Wallet />
                    <div>
                        <h4 className='font-semibold text-lg'>
                            ₹193.20
                        </h4>

                        <p className='text-gray-500'>
                            Cash
                        </p>
                    </div>
                </div>

                <button className='w-full mt-6 bg-green-600 text-white py-4 rounded-xl font-semibold'>
                    Make Payment
                </button>

            </div>
        </div>
    )
}

export default Riding
