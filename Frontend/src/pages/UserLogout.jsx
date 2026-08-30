import axios from 'axios'
import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'




const UserLogout = () => {
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')

    axios.get(`${import.meta.env.VITE_BASE_URL}/users/logout`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).then((response) => {
      if (response.status === 200) {
        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('userType')
        navigate('/login', { replace: true })
      }
    }).catch(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('userType')
    navigate('/login', { replace: true })
  })
  }, [navigate])

  return null
}

export default UserLogout
