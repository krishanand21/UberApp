import React from 'react'
import { Link } from 'react-router-dom'

const Start = () => {
  return (
    <div>
      <div className="h-screen w-full flex flex-col justify-between bg-cover bg-no-repeat bg-bottom bg-[url('https://images.unsplash.com/photo-1557404763-69708cd8b9ce?q=80&w=1064&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')]">

      {/* Uber Logo */}
      <img
        className="w-16 ml-8 mt-8"
        src="uber-logo-png-1584-removebg-preview.png"
        alt="Uber"
      />

      {/* Bottom Card */}
      <div className="bg-white p-6">
        <h2 className="font-bold text-3xl">
          Get Started with Uber
        </h2>

        <Link to='/login' className= "flex items-center justify-center bg-black text-white text-xl w-full mt-5 py-3 rounded">
          Continue
        </Link>
      </div>

      </div>
    </div>
  )
}

export default Start
