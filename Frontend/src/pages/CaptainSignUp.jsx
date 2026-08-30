import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import { CaptainDataContext } from '../context/CaptainContext';
import axios from 'axios';



const CaptainSignUp = () => {

  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [vehicleColor, setVehicleColor] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleCapacity, setVehicleCapacity] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [error, setError] = useState('');

  const { setCaptain } = React.useContext(CaptainDataContext);

  const submitHandler = async (e)=>{
    e.preventDefault();
    setError('');

    const CaptainData = {
      fullname:{
        firstname:firstName,
        lastname:lastName
      },
      email:email,
      password:password,
      vehicle:{
        color:vehicleColor,
        plate:vehiclePlate,
        capacity:vehicleCapacity,
        vehicleType:vehicleType
      }
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/captains/register`, CaptainData)
      if(response.status === 201){
        const data = response.data;
        setCaptain(data.captain);
        localStorage.setItem('token', data.token)
        localStorage.setItem('userId', data.captain._id)
        localStorage.setItem('userType', 'captain')
        navigate('/captain-home')
      }

      setEmail('');
      setPassword('');
      setFirstName('');
      setLastName('');
      setVehicleColor('');
      setVehiclePlate('');
      setVehicleCapacity('');
      setVehicleType('');
    } catch (err) {
      const validationMessage = err.response?.data?.errors?.[0]?.msg;
      const message = err.response?.data?.message;

      setError(validationMessage || message || 'Captain signup failed');
      console.error('Captain signup failed:', err.response?.data || err.message);
    }
  }

  return (
    <div className='p-7 h-screen flex flex-col justify-between'>
      <div>
        <img
        className="w-16 mb-8"
        src="OIP-removebg-preview.png"
        alt="Uber"
      />
      <form onSubmit={(e)=>{
        submitHandler(e);
      }}>
<h3 className='text-base font-medium mb-2'>What's our Captain's name</h3>
<div className='flex gap-4 mb-6 '>
        <input 
        type="text"
        className='bg-[#efefef] w-1/2 rounded px-4 py-2 border  text-base placeholder:text-base '
        required
        placeholder='First name' 
        value={firstName}
        onChange={(e)=>{
          setFirstName(e.target.value);
        }}
        />

        <input 
        type="text"
        className='bg-[#efefef] w-1/2 rounded px-4 py-2 border  text-base placeholder:text-base '
        required
        placeholder='Last name'
        value={lastName}
        onChange={(e)=>{
          setLastName(e.target.value);
        }}
        />
</div>




        <h3 className='text-base font-medium mb-2'>What's our Captain's email</h3>
        <input 
        
        type="email"
        className='bg-[#efefef] mb-6 rounded px-4 py-2 border w-full text-base placeholder:text-base '
        required
        placeholder='email@example.com' 
        value={email}
        onChange={(e)=>{
          setEmail(e.target.value);
        }}
        />
        <h3 className='text-base font-medium mb-2'>Enter Password</h3>
        <input
        value={password}
        onChange={(e)=>{
          setPassword(e.target.value);
        }}

         type="password" 
         className='bg-[#efefef] mb-6 rounded px-4 py-2 border w-full text-base placeholder:text-base '
         required 
         placeholder='Password'
        />

        <h3 className='text-base font-medium mb-2'>Vehicle Color</h3>
        <input 
        type="text"
        className='bg-[#efefef] mb-6 rounded px-4 py-2 border w-full text-base placeholder:text-base '
        required
        placeholder='Vehicle color' 
        value={vehicleColor}
        onChange={(e)=>{
          setVehicleColor(e.target.value);
        }}
        />

        <h3 className='text-base font-medium mb-2'>Vehicle Plate</h3>
        <input 
        type="text"
        className='bg-[#efefef] mb-6 rounded px-4 py-2 border w-full text-base placeholder:text-base '
        required
        placeholder='Vehicle plate' 
        value={vehiclePlate}
        onChange={(e)=>{
          setVehiclePlate(e.target.value);
        }}
        />

        <h3 className='text-base font-medium mb-2'>Vehicle Capacity</h3>
        <input 
        type="number"
        className='bg-[#efefef] mb-6 rounded px-4 py-2 border w-full text-base placeholder:text-base '
        required
        placeholder='Vehicle capacity' 
        value={vehicleCapacity}
        onChange={(e)=>{
          setVehicleCapacity(e.target.value);
        }}
        />

        <h3 className='text-base font-medium mb-2'>Vehicle Type</h3>
        <select 
        className='bg-[#efefef] mb-6 rounded px-4 py-2 border w-full text-base'
        required
        value={vehicleType}
        onChange={(e)=>{
          setVehicleType(e.target.value);
        }}
        >
          <option value="">Select vehicle type</option>
          <option value="car">Car</option>
          <option value="motorcycle">Motorcycle</option>
          <option value="auto">Auto</option>
        </select>
        {error && (
          <p className='text-red-600 text-sm mb-3'>
            {error}
          </p>
        )}
        <button 
          className='font-semibold bg-black text-white text-lg w-full py-2 rounded mb-2'>
          Sign Up
        </button>
      </form>
      <p className='text-center'>Already have an account? <Link to='/captain-login' className='text-blue-600'>Login here</Link></p>
      </div>
      <div>
        <p className='text-[10px] leading-tight'>This site is protected by reCAPTCHA and the <span className='underline'>Google Privacy Policy</span> and <span className='underline'>Terms of Service apply</span>.</p>
      </div>
    </div>
  )
}

export default CaptainSignUp
