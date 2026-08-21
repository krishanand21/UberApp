import React, { useRef, useState } from "react";
import CaptainDetails from "../components/CaptainDetails";
import RidePopUp from "../components/RidePopUp";
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import ConfirmRidePopUp from "../components/ConfirmRidePopUp";
import FinishRide from "../components/FinishRide";

const CaptainHome = () => {

  const [RidePopupPanel, setRidePopupPanel] = useState(true)
  const RidePopUpPanelRef = useRef(null);

   const [ConfirmRidePopupPanel, setConfirmRidePopupPanel] = useState(false)
  const ConfirmRidePopUpPanelRef = useRef(null);

  const [FinishRidePanel, setFinishRidePanel] = useState(false)
    const FinishRidePanelRef = useRef(null)

  useGSAP(() => {
    if (RidePopupPanel) {
      gsap.to(RidePopUpPanelRef.current, {
        transform: "translateY(0)",
      
      });
    } else {
      gsap.to(RidePopUpPanelRef.current, {
        transform: "translateY(100%)",

      });
    }
  }, [RidePopupPanel]);

  useGSAP(() => {
    if (ConfirmRidePopupPanel) {
      gsap.to(ConfirmRidePopUpPanelRef.current, {
        transform: "translateY(0)",
      
      });
    } else {
      gsap.to(ConfirmRidePopUpPanelRef.current, {
        transform: "translateY(100%)",

      });
    }
  }, [ConfirmRidePopupPanel]);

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
      <div className="h-full w-full">
        <img
          className="h-full w-full object-cover "
          src="https://miro.medium.com/max/1280/0*gwMx05pqII5hbfmX.gif"
          alt=""
        />
      </div>

       <div
       className="absolute bottom-0 w-full bg-white rounded-t-3xl p-6">
        <CaptainDetails 
        setRidePopupPanel={setRidePopupPanel}/>
       </div>

        <div
          ref={RidePopUpPanelRef}
          className="fixed bottom-0 w-full bg-white rounded-t-3xl z-50 translate-y-full">
          <RidePopUp 
          setConfirmRidePopupPanel={setConfirmRidePopupPanel}
          setRidePopupPanel={setRidePopupPanel}/>
     
        </div>

        <div
          ref={ConfirmRidePopUpPanelRef}
          className="fixed bottom-0 h-full w-full bg-white rounded-t-3xl z-50 translate-y-full">
          <ConfirmRidePopUp 
          setConfirmRidePopupPanel={setConfirmRidePopupPanel}
          setRidePopupPanel={setRidePopupPanel}
          setFinishRidePanel={setFinishRidePanel}
          />
     
        </div>

        <div
          ref={FinishRidePanelRef}
          className="fixed bottom-0 h-full w-full bg-white rounded-t-3xl z-50 translate-y-full">
          <FinishRide 
          setFinishRidePanel={setFinishRidePanel}
          setConfirmRidePopupPanel={setConfirmRidePopupPanel}
          />
     
        </div>

    </div>
  );
};

export default CaptainHome;
