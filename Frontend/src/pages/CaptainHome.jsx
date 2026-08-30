import React, { useRef, useState, useEffect, useContext } from "react";
import axios from "axios";
import CaptainDetails from "../components/CaptainDetails";
import RidePopUp from "../components/RidePopUp";
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import ConfirmRidePopUp from "../components/ConfirmRidePopUp";
import FinishRide from "../components/FinishRide";
import { SocketDataContext } from "../context/SocketContext";
import { CaptainDataContext } from "../context/CaptainContext";


const CaptainHome = () => {

  const [RidePopupPanel, setRidePopupPanel] = useState(false)
  const [incomingLocationSearch, setIncomingLocationSearch] = useState(null);
  const [captainStatus, setCaptainStatus] = useState('inactive');
  const [isToggling, setIsToggling] = useState(false);

  const { receiveMessage } = useContext(SocketDataContext);
  const RidePopUpPanelRef = useRef(null);

  const [ConfirmRidePopupPanel, setConfirmRidePopupPanel] = useState(false)
  const ConfirmRidePopUpPanelRef = useRef(null);

  const [FinishRidePanel, setFinishRidePanel] = useState(false)
  const FinishRidePanelRef = useRef(null)

  const { socket } = useContext(SocketDataContext)
  const { captain } = useContext(CaptainDataContext)
  const [ride, setRide] = useState(null)

  // Initialize captain status from context
  useEffect(() => {
    if (captain?.status) {
      setCaptainStatus(captain.status);
    }
  }, [captain?.status]);

  // Toggle Captain Status
  const toggleStatus = async () => {
    try {
      setIsToggling(true);
      const response = await axios.put(
        `${import.meta.env.VITE_BASE_URL}/captains/toggle-status`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      setCaptainStatus(response.data.captain.status);
      console.log('Status toggled to:', response.data.captain.status);
    } catch (error) {
      console.error('Error toggling status:', error.response?.data || error.message);
    } finally {
      setIsToggling(false);
    }
  };



  // -----------------------------
  // UPDATE CAPTAIN LOCATION
  // -----------------------------
  useEffect(() => {

    if (!socket) return;

    const captainId = localStorage.getItem("userId");

    if (!captainId) {
      console.log("Captain ID not found");
      return;
    }

    const updateLocation = () => {

      if (!navigator.geolocation) {
        console.log("Geolocation is not supported");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          console.log("Captain location:", latitude, longitude);
          socket.emit("update-location-captain", {
            userId: captainId,
            location: {
              lat: latitude,
              lng: longitude
            }
          });
        },
        (error) => {
          console.log("Geolocation error:", error.message);
        }
      );
    };
    // Get location immediately
    updateLocation();
    // Update location every 10 seconds
    const locationInterval = setInterval(
      updateLocation,
      10000
    );
    // Cleanup
    return () => {
      clearInterval(locationInterval);
    };
  }, [socket]);


  // Listen for incoming location search messages from users
  useEffect(() => {
    receiveMessage('user_location_search', (data) => {
      console.log('Received location search from user:', data);
      setIncomingLocationSearch(data);

      // Optional: You can use this data to show available rides to the captain
      // or trigger notifications for new ride requests
    });
  }, [receiveMessage]);

  useEffect(() => {

    if (!socket) return;

    const handleNewRide = (data) => {
        console.log("NEW RIDE:", data);

        setRide(data);
        setRidePopupPanel(true);
    };

    socket.on('new-ride', handleNewRide);

    return () => {
        socket.off('new-ride', handleNewRide);
    };

}, [socket]);

  async function confirmRide() {

    const response = await axios.post(
      `${import.meta.env.VITE_BASE_URL}/rides/confirm`,
      {
        rideId: ride._id
      },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    );

    console.log(response.data);

    setRidePopupPanel(false);
    setConfirmRidePopupPanel(true);
  }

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

      {/* Toggle Status Button */}
      <button
        onClick={toggleStatus}
        disabled={isToggling}
        className={`absolute top-2 right-20 z-10 py-2 px-4 rounded-full shadow-md font-semibold transition-all ${captainStatus === 'active'
            ? 'bg-green-500 text-white'
            : 'bg-red-500 text-white'
          } disabled:opacity-50`}
      >
        {isToggling ? 'Toggling...' : (captainStatus === 'active' ? 'Online' : 'Offline')}
      </button>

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
          setRidePopupPanel={setRidePopupPanel}
          captainStatus={captainStatus}
        />
      </div>

      <div
        ref={RidePopUpPanelRef}
        className="fixed bottom-0 w-full bg-white rounded-t-3xl z-50 translate-y-full">
        <RidePopUp
          ride={ride}
          setConfirmRidePopupPanel={setConfirmRidePopupPanel}
          setRidePopupPanel={setRidePopupPanel}
          confirmRide={confirmRide}
        />

      </div>

      <div
        ref={ConfirmRidePopUpPanelRef}
        className="fixed bottom-0 h-full w-full bg-white rounded-t-3xl z-50 translate-y-full">
        <ConfirmRidePopUp
          ride={ride}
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
