import axios from 'axios'
import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'




const CaptainLogout = () => {
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')

    axios.get(`${import.meta.env.VITE_BASE_URL}/captains/logout`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => {
        if (response.status === 200) {
          localStorage.removeItem('token')
          localStorage.removeItem('userId')
          localStorage.removeItem('userType')
          navigate('/captain-login', { replace: true })
        }
      })
      .catch((error) => {
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('userType')
        navigate('/captain-login', { replace: true })
      })
  }, [navigate])

  return null
}

export default CaptainLogout
