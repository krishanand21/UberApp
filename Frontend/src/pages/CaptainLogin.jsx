import axios from 'axios';
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CaptainDataContext } from '../context/CaptainContext';


const CaptainLogin = () => {
 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captainData, setCaptainData] = useState({});

  const { Captain, setCaptain } = React.useContext(CaptainDataContext)
  const navigate = useNavigate()

  const submitHandler = async (e)=>{
    e.preventDefault();
    const Captain = {
      email:email,
      password:password
    }

    const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/captains/login`, Captain)
    if(response.status === 200){
      const data = response.data; 
      setCaptain(data.captain);
      localStorage.setItem('token', data.token)
      localStorage.setItem('userId', data.captain._id)
      localStorage.setItem('userType', 'captain')
      navigate('/captain-home')
    }  
    
    setEmail('');
    setPassword('');
  }

  return (
    <div className='p-7 h-screen flex flex-col justify-between'>
      <div>
        <img
        className="w-20 mb-2"
        src="OIP-removebg-preview.png"
        alt="Uber"
      />
      <form onSubmit={(e)=>{
        submitHandler(e);
      }}>
        <h3 className='text-lg font-medium mb-2'>What's your email</h3>
        <input 
        value={email}
        onChange={(e)=>{
          setEmail(e.target.value)
        }}
        type="email"
        className='bg-[#efefef] mb-7 rounded px-4 py-2 border w-full text-lg placeholder:text-base '
        required
        placeholder='email@example.com' 
        />
        <h3 className='text-lg font-medium mb-2'>Enter Password</h3>
        <input
        value={password}
        onChange={(e)=>{
          setPassword(e.target.value);
        }}

         type="password" 
         className='bg-[#efefef] mb-7 rounded px-4 py-2 border w-full text-lg placeholder:text-base '
         required 
         placeholder='Password'
        />
        <button 
          className='font-semibold bg-black text-white text-lg w-full py-2 rounded mb-3 placeholder:text-base '>
          Login
        </button>
      </form>
      <p className='text-center'>Join a fleet? <Link to='/captain-signup' className='text-blue-600'>Register as a Captain</Link></p>
      </div>
      <div>
        <Link to='/login' className=' flex items-center justify-center font-semibold bg-[#e6c949] text-white text-lg w-full py-2 rounded mb-7 placeholder:text-base '>Sign in as User</Link>
      </div>
    </div>
  )
}

export default CaptainLogin
