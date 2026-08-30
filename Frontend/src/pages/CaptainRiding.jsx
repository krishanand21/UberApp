import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import React, { useRef, useState } from 'react'
import FinishRide from '../components/FinishRide'
import { useLocation } from "react-router-dom";


const CaptainRiding = () => {
    const [FinishRidePanel, setFinishRidePanel] = useState(false)
    const FinishRidePanelRef = useRef(null)
    const location = useLocation();
    const ride = location.state?.ride;

    

    useGSAP(() => {
        if (FinishRidePanel) {
            gsap.to(FinishRidePanelRef.current, {
                transform: "translateY(0)",

            });
        } else {
            gsap.to(FinishRidePanelRef.current, {
                transform: "translateY(100%)",

            });
        }
    }, [FinishRidePanel]);



    return (
        <div className="h-screen w-screen relative">

            {/* Uber Logo */}
            <img
                className="w-16 absolute z-10 top-5 left-5"
                src="/uber-logo-png-1584-removebg-preview.png"
                alt=""
            />

            {/* Logout Button */}
            <button className="absolute top-2 right-5 z-10 bg-white py-2 px-3 rounded-full shadow-md">
                <i className="ri-logout-box-r-line text-xl"></i>
            </button>

            {/* Map */}
            <div className="h-4/5">
                <img
                    className="h-full w-full object-cover "
                    src="https://miro.medium.com/max/1280/0*gwMx05pqII5hbfmX.gif"
                    alt=""
                />
            </div>


            <div
                onClick={() => {
                    setFinishRidePanel(true);
                }}
                className="absolute bottom-0 w-full bg-yellow-300  px-6 py-3">

                <div className="flex justify-center mb-2 ">
                    <i className="ri-arrow-up-wide-line text-2xl "></i>
                </div>

                <div className="flex items-center justify-between">

                    <div>
                        <h2 className="text-4xl font-bold">
                            4 KM
                        </h2>
                        <p className="text-lg">
                            away
                        </p>
                    </div>

                    <button className="bg-green-600 text-white px-10 py-4 rounded-xl font-semibold">
                        Complete Ride
                    </button>

                </div>
            </div>
            <div
                ref={FinishRidePanelRef}
                className="fixed bottom-0 h-full w-full bg-white rounded-t-3xl z-50 translate-y-full">
                <FinishRide
                    ride={ride}
                    setFinishRidePanel={setFinishRidePanel}
                />
            </div>


        </div>

    )
}

export default CaptainRiding
