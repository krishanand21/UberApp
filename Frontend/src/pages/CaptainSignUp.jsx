import React, { useState } from 'react'
import { Link } from 'react-router-dom';


const CaptainSignUp = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const [CaptainData, setCaptainData] = useState({});

  const submitHandler = (e)=>{
    e.preventDefault();
    setCaptainData({
      fullName:{
        firstName:firstName,
        lastName:lastName
      },
      email:email,
      password:password
    })
    

    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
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
