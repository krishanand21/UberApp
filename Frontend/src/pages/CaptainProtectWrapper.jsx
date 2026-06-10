import { useContext, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { CaptainDataContext } from "../context/CaptainContext";
import axios from "axios";



const CaptainProtectWrapper = ({ children }) => {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const { captain, setCaptain } = useContext(CaptainDataContext)
  const [ isLoading, setIsLoading ] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/captain-login', { replace: true })
      return
    }

    axios.get(`${import.meta.env.VITE_BASE_URL}/captains/profile`, {
      headers: {
          Authorization: `Bearer ${token}`
      }
    })
    .then(response => {
        if (response.status === 200) {
            setCaptain(response.data.captain);
            setIsLoading(false);
        }
    })
    .catch(err => {
        console.log(err);
        localStorage.removeItem('token');
        navigate('/captain-login', { replace: true });
    });
  }, [token, navigate, setCaptain])

  if (!token) {
    return <Navigate to="/captain-login" replace />
  }

  if (isLoading) {
    return (
        <div>loading...</div>
    );
  }

  return <>{children}</>
}

export default CaptainProtectWrapper