import React, { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import axios from 'axios';
import 'remixicon/fonts/remixicon.css'
import LocationSearchPanel from '../components/LocationSearchPanel'
import VehiclePanel from '../components/VehiclePanel';
import ConfirmRidePanel from '../components/ConfirmRide';
import LookingForDriver from '../components/LookingForDriver';
import WaitingForDriver from '../components/WaitingForDriver';
import { SocketDataContext } from '../context/SocketContext';
import { useContext } from 'react';
import { UserDataContext } from '../context/UserContext'
import { useNavigate } from 'react-router-dom';




const Home = () => {
  const [pickup, setPickup] = useState('')
  const [destination, setDestination] = useState('')
  const [activeField, setActiveField] = useState('pickup')
  const [suggestions, setSuggestions] = useState([])
  const [panelOpen, setPanelOpen] = useState(false)
  const [vehiclePanelOpen, setVehiclePanelOpen] = useState(false)
  const [confirmRidePanel, setConfirmRidePanel] = useState(false)
  const panelRef = useRef(null)
  const panelCloseRef = useRef(null)
  const vehiclePanelRef = useRef(null);
  const confirmRidePanelRef = useRef(null);
  const vehicleFoundRef = useRef(null);
  const [vehiclefound, setVehiclefound] = useState(false);
  const [waitingForDriver, setWaitingForDriver] = useState(false);
  const waitingForDriverRef = useRef(null);
  const [fare, setfare] = useState({});
  const [vehicleType, setvehicleType] = useState(null);
  const [ride, setride] = useState(null)
  const navigate = useNavigate()

  const { sendMessage, receiveMessage } = useContext(SocketDataContext);
  const { user } = useContext(UserDataContext);
  const { socket } = useContext(SocketDataContext);

  useEffect(() => {
    const input = activeField === 'pickup' ? pickup : destination;

    if (input.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const token = localStorage.getItem('token');
    const timeoutId = setTimeout(async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/maps/get-suggestions`,
          {
            params: { input },
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setSuggestions(response.data);

        // Send location search event via socket.io
        sendMessage('user_location_search', {
          userId: user?._id,
          searchType: activeField,
          input: input,
          timestamp: new Date()
        });

      } catch (error) {
        console.error('Unable to fetch location suggestions:', error);
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [activeField, pickup, destination, sendMessage, user]);

  const selectSuggestion = (suggestion) => {
    const address = suggestion.display_name;

    if (activeField === 'pickup') {
      setPickup(address);
    } else {
      setDestination(address);
    }

    setSuggestions([]);
  };

  const submitHandler = (e) => {
    e.preventDefault()
  }
  socket.on('ride-confirmed', (ride) => {
    setVehiclefound(false)
    setWaitingForDriver(true);
    setride(ride)
  });
  socket.on('ride-started', (ride) => {
    setWaitingForDriver(false);
    navigate('/riding', {
      state: {
        ride: ride
      }
    });
  });

  async function FindTrip() {
    if (!pickup.trim() || !destination.trim()) return;

    try {
      const response = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/rides/get-fare`,
        {
          params: {
            pickup,
            destination,
          },
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setfare(response.data);
      setVehiclePanelOpen(true);
      setPanelOpen(false);

    } catch (error) {
      console.error("Unable to fetch fare:", error);
    }
  }
  async function createRide() {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/rides/create`,
        {
          pickup,
          destination,
          vehicleType,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      console.log(response.data);

    } catch (error) {
      console.error(
        'Unable to create ride:',
        error.response?.data || error.message
      );
    }
  }

  useGSAP(() => {
    if (vehiclePanelOpen) {
      gsap.to(vehiclePanelRef.current, {
        y: 0,
        duration: 0.4,
      });
    } else {
      gsap.to(vehiclePanelRef.current, {
        y: "100%",
        duration: 0.4,
      });
    }
  }, [vehiclePanelOpen]);

  useGSAP(() => {
    if (confirmRidePanel) {
      gsap.to(confirmRidePanelRef.current, {
        y: 0,
        duration: 0.4,
      });
    } else {
      gsap.to(confirmRidePanelRef.current, {
        y: "100%",
        duration: 0.4,
      });
    }
  }, [confirmRidePanel]);

  useGSAP(function () {
    if (panelOpen) {
      gsap.to(panelRef.current, {
        height: '70%',
        padding: 24
      })
      gsap.to(panelCloseRef.current, {
        opacity: 1
      })
    } else {
      gsap.to(panelRef.current, {
        height: '0%',
        padding: 0
      })
      gsap.to(panelCloseRef.current, {
        opacity: 0
      })
    }
  }, [panelOpen])

  useGSAP(() => {
    if (vehiclefound) {
      gsap.to(vehicleFoundRef.current, {
        y: 0,
        duration: 0.4,
      });
    } else {
      gsap.to(vehicleFoundRef.current, {
        y: "100%",
        duration: 0.4,
      });
    }
  }, [vehiclefound]);

  useGSAP(() => {
    if (waitingForDriver) {
      gsap.to(waitingForDriverRef.current, {
        transform: "translateY(0)",
        duration: 0.4,
      });
    } else {
      gsap.to(waitingForDriverRef.current, {
        transform: "translateY(100%)",
        duration: 0.4,
      });
    }
  }, [waitingForDriver]);


  return (
    <div className='h-screen w-screen relative overflow-hidden'>
      <img className='w-16 absolute left-5 top-5' src="src\assets\uber-logo-png-1584-removebg-preview.png" alt="" />
      <div className='h-screen w-screen '>
        <img className='h-full w-full object-cover' src="https://miro.medium.com/max/1280/0*gwMx05pqII5hbfmX.gif" alt="" />
      </div>
      <div className='fixed inset-0 w-full flex flex-col justify-end overflow-hidden' >
        <div className='h-[30%] p-6 bg-white relative ' >
          <h5 ref={panelCloseRef} onClick={() => {
            setPanelOpen(false)
          }} className='absolute opacity-0 top-6 right-6 text-2xl'>
            <i className="ri-arrow-down-wide-line "></i>
          </h5>
          <h4 className='text-2xl font-semibold'>Find a trip</h4>
          <form onSubmit={(e) => {
            submitHandler(e);
          }}>
            <div className='line absolute h-16 w-1 top-[45%] left-10 bg-gray-900 rounded-full'></div>
            <input
              onClick={() => {
                setActiveField('pickup');
                setPanelOpen(true);
              }}
              value={pickup}
              onChange={(e) => {
                setPickup(e.target.value)
              }}
              className='bg-[#eee] px-12 py-2 text-base rounded-lg w-full mt-5'
              type="text"
              placeholder='Add a pick-up location' />
            <input
              onClick={() => {
                setActiveField('destination');
                setPanelOpen(true);
              }}
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value)
              }}
              className='bg-[#eee] px-12 py-2 text-base rounded-lg w-full mt-3'
              type="text"
              placeholder='Enter your destination' />
          </form>
          {panelOpen && (
            <button
              onClick={FindTrip}
              disabled={!pickup.trim() || !destination.trim()}
              className='w-full mt-5 bg-black text-white font-semibold py-3 rounded-lg active:scale-[0.98] transition-transform disabled:bg-gray-300 disabled:text-gray-500 disabled:active:scale-100'
            >
              Find trip
            </button>
          )}
        </div>

        <div ref={panelRef} className='h-0 bg-white overflow-y-auto'>
          <LocationSearchPanel
            setPanelOpen={setPanelOpen}
            suggestions={suggestions}
            onSuggestionClick={selectSuggestion}
          />
        </div>

        <div
          ref={vehiclePanelRef}
          className="fixed bottom-0 w-full bg-white rounded-t-3xl z-50 translate-y-full"
        >
          <VehiclePanel
            selectVehicle={setvehicleType}
            setVehiclePanelOpen={setVehiclePanelOpen}
            setPanelOpen={setPanelOpen}
            setConfirmRidePanel={setConfirmRidePanel}
            createRide={createRide}
            fare={fare}
          />
        </div>
        <div
          ref={confirmRidePanelRef}
          className="fixed bottom-0 w-full bg-white rounded-t-3xl z-50 translate-y-full"
        >
          <ConfirmRidePanel
            createRide={createRide}
            pickup={pickup}
            destination={destination}
            fare={fare}
            vehicleType={vehicleType}
            setConfirmRidePanel={setConfirmRidePanel}
            setVehiclefound={setVehiclefound}
            setVehiclePanelOpen={setVehiclePanelOpen}
            setWaitingForDriver={setWaitingForDriver}
          />
        </div>

        <div
          ref={vehicleFoundRef}
          className="fixed bottom-0 w-full bg-white rounded-t-3xl z-50 translate-y-full">
          <LookingForDriver
            createRide={createRide}
            pickup={pickup}
            destination={destination}
            fare={fare}
            vehicleType={vehicleType}
            setConfirmRidePanel={setConfirmRidePanel}
            setVehiclefound={setVehiclefound}
          />
        </div>

        <div
          ref={waitingForDriverRef}
          className="fixed bottom-0 w-full bg-white rounded-t-3xl z-50 translate-y-full"
        >
          <WaitingForDriver
            waitingForDriver={waitingForDriver}
            ride={ride}
            setVehiclefound={setVehiclefound}
            setWaitingForDriver={setWaitingForDriver}
          />
        </div>
      </div>
    </div>
  )
}

export default Home
