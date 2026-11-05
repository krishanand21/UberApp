import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import React, {
    useContext,
    useEffect,
    useRef,
    useState
} from "react";
import {
    useLocation,
    useNavigate
} from "react-router-dom";

import FinishRide from "../components/FinishRide";
import LiveTracking from "../components/LiveTracking";
import { SocketDataContext } from "../context/SocketContext";
import CaptainLiveTracking
    from "../components/CaptainLiveTracking";


const CaptainRiding = () => {
    const [FinishRidePanel, setFinishRidePanel] = useState(false)
    const FinishRidePanelRef = useRef(null)
    const location = useLocation();
    const navigate = useNavigate();
    const ride = location.state?.ride;
    const { socket } = useContext(
        SocketDataContext
    );





    // ==================================
    // FINISH PANEL
    // ==================================

    useGSAP(() => {

        if (FinishRidePanel) {

            gsap.to(
                FinishRidePanelRef.current,
                {
                    transform:
                        "translateY(0)"
                }
            );

        } else {

            gsap.to(
                FinishRidePanelRef.current,
                {
                    transform:
                        "translateY(100%)"
                }
            );

        }

    }, [
        FinishRidePanel
    ]);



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


            {/*Map*/}
            <div className="h-4/5">

                <CaptainLiveTracking
                    socket={socket}
                    ride={ride}
                />

            </div>


            {/* Captain Bottom Panel */}

            <div
                onClick={() => {
                    setFinishRidePanel(true);
                }}
                className="
        absolute
        bottom-0
        w-full
        bg-yellow-300
        px-6
        py-3
        z-[1000]
    "
            >
                <div className="flex justify-center mb-2">
                    <i className="ri-arrow-up-wide-line text-2xl"></i>
                </div>

                <div className="flex items-center justify-between">

                    <div>
                        <h2 className="text-2xl font-bold">
                            {ride?.destination}
                        </h2>

                        <p className="text-lg">
                            {ride?.distance} km
                        </p>
                    </div>

                    <button
                        className="
                bg-green-600
                text-white
                px-10
                py-4
                rounded-xl
                font-semibold
            "
                    >
                        Complete Ride
                    </button>

                </div>
            </div>


            {/* Finish Ride Panel */}

            <div
                ref={FinishRidePanelRef}
                className="
        fixed
        inset-0
        z-[9999]
        bg-white
        rounded-t-3xl
        translate-y-full
    "
            >
                <FinishRide
                    ride={ride}
                    setFinishRidePanel={setFinishRidePanel}
                />
            </div>
            


        </div>

    )
}

export default CaptainRiding
