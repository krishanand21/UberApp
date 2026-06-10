import { useContext, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { UserDataContext } from "../context/UserContext";
import axios from "axios";

const UserProtectWrapper = ({ children }) => {
  const token = localStorage.getItem('token')
  const { user, setUser } = useContext(UserDataContext)
  const [ isLoading, setIsLoading ] = useState(true);
  const navigate = useNavigate();

  if (!token) {
    return <Navigate to="/login" replace />
  }

  axios.get(`${import.meta.env.VITE_BASE_URL}/users/profile`, {
    headers: {
        Authorization: `Bearer ${token}`
    }
})
.then(response => {
    if (response.status === 200) {
        setUser(response.data.user);
        setIsLoading(false);
    }
})
.catch(err => {
    console.log(err);
    localStorage.removeItem('token');
    navigate('/login');
});

if (isLoading) {
    return (
        <div>loading...</div>
    );
}

  return <>{children}</>
}

export default UserProtectWrapper