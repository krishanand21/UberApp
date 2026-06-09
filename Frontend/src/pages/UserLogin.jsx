import React, { useState } from 'react'
import { Link } from 'react-router-dom'

const userLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [userData, setUserData] = useState({});

  const submitHandler = (e)=>{
    e.preventDefault();
    setUserData({
      email:email,
      password:password
    })

    setEmail('');
    setPassword('');
  }

  return (
    <div className='p-7 h-screen flex flex-col justify-between'>
      <div>
        <img
        className="w-16 mb-8"
        src="uber-logo-png-1584-removebg-preview.png"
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
      <p className='text-center'>New here? <Link to='/signup' className='text-blue-600'>Create new Account</Link></p>
      </div>
      <div>
        <Link to='/captain-login' className=' flex items-center justify-center font-semibold bg-[#71a872] text-white text-lg w-full py-2 rounded mb-7 placeholder:text-base '>Sign in as Captain</Link>
      </div>
    </div>
  )
}

export default userLogin
