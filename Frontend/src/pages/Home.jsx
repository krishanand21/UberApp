import React, { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import 'remixicon/fonts/remixicon.css'
import LocationSearchPanel from '../components/LocationSearchPanel'
import VehiclePanel from '../components/VehiclePanel';
import ConfirmRidePanel from '../components/ConfirmRide';
import LookingForDriver from '../components/LookingForDriver';
import WaitingForDriver from '../components/WaitingForDriver';



const Home = () => {
  const [pickup, setPickup] = useState('')
  const [destination, setDestination] = useState('')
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

  const submitHandler = (e) => {
    e.preventDefault()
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
        </div>

        <div ref={panelRef} className='h-0 bg-white overflow-y-auto'>
          <LocationSearchPanel
            setVehiclePanelOpen={setVehiclePanelOpen}
            setPanelOpen={setPanelOpen}
          />
        </div>

        <div
          ref={vehiclePanelRef}
          className="fixed bottom-0 w-full bg-white rounded-t-3xl z-50 translate-y-full"
        >
          <VehiclePanel
            setVehiclePanelOpen={setVehiclePanelOpen}
            setPanelOpen={setPanelOpen}
            setConfirmRidePanel={setConfirmRidePanel}
          />
        </div>
        <div
          ref={confirmRidePanelRef}
          className="fixed bottom-0 w-full bg-white rounded-t-3xl z-50 translate-y-full"
        >
          <ConfirmRidePanel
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
            setWaitingForDriver={setWaitingForDriver}
          />
        </div>
      </div>
    </div>
  )
}

export default Home
