# Frontend-Backend Integration in UBER-APP

## Overview
This document explains how the frontend communicates with the backend, focusing on the integration points: API calls, authentication flow, data management, and protection mechanisms.

---

## 1. Architecture Setup (main.jsx)

### What Happens:
```javascript
import { CaptainContext } from './context/CaptainContext.jsx';
import UserContext from './context/UserContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CaptainContext>
    <UserContext>
      <BrowserRouter>
      <App />
    </BrowserRouter>
    </UserContext>
    </CaptainContext>
  </StrictMode>,
)
```

### Integration Points:
1. **CaptainContext & UserContext** - These are global state providers that wrap the entire app
   - They provide data that ANY component can access without passing props
   - This is where user/captain data from backend API responses gets stored
   - Components can subscribe to changes in this data

2. **BrowserRouter** - Enables client-side routing
   - Allows navigation between pages (login, signup, home, logout) without full page reload
   - Works with React Router to handle URL changes

### Backend Connection:
- These contexts don't directly call the backend, but they STORE the data that comes from backend responses
- When a login API call succeeds, the returned user/captain object gets stored here via `setUser()` or `setCaptain()`

---

## 2. Global State Management (Context Files)

### UserContext.jsx
```javascript
export const UserDataContext = createContext();

const UserContext = ({ children }) => {
  const [user, setUser] = useState({
    email: '',
    fullname: {
      firstname: '',
      lastname: '',
    },
  })

  return (
    <UserDataContext.Provider value={{ user, setUser }}>
      {children}
    </UserDataContext.Provider>
  )
}
```

### CaptainContext.jsx
```javascript
export const CaptainDataContext = createContext();

const CaptainContext = ({ children }) => {
    const [ captain, setCaptain ] = useState(null);
    const [ isLoading, setIsLoading ] = useState(false);
    const [ error, setError ] = useState(null);

    const updateCaptain = (captainData) => {
        setCaptain(captainData);
    };

    const value = {
        captain,
        setCaptain,
        isLoading,
        setIsLoading,
        error,
        setError,
        updateCaptain
    };

  return (
    <CaptainDataContext.Provider value={{ captain, setCaptain }}>
      {children}
    </CaptainDataContext.Provider>
  )
};
```

### Integration Points:
1. **Data Storage**: These contexts hold the logged-in user/captain object from the backend
   - `user` object contains: email, fullname (firstname, lastname)
   - `captain` object contains: email, fullname, vehicle details, and other data

2. **setUser / setCaptain**: These functions update the state when new data arrives from the backend
   - Called after successful login/signup with data from API response
   - Used in protected wrappers when fetching profile data

3. **isLoading, error, setError** (Captain only): Manage request states
   - Track if API calls are in progress
   - Store error messages from failed requests

### Why Used:
- **Avoid Prop Drilling**: Instead of passing user data through 10 component levels, just use context
- **Global Access**: Any component can access the logged-in user/captain without nested props
- **Centralized State**: Single source of truth for user data across the app

---

## 3. API Communication (axios)

### What is axios?
A JavaScript library for making HTTP requests to the backend API. It's used in every authentication and data-fetching operation.

### Base URL Configuration
```javascript
`${import.meta.env.VITE_BASE_URL}/users/login`
`${import.meta.env.VITE_BASE_URL}/captains/login`
```

- `VITE_BASE_URL` is defined in `.env` file (likely `http://localhost:5000` or similar)
- All API calls go to this base URL + specific endpoint

---

## 4. Authentication Flow

### A. User Registration (UserSignUp.jsx)

#### Frontend Action:
```javascript
const submitHandler = async(e)=>{
    e.preventDefault();
    
    const newUser = {
      fullname:{
        firstname:firstName,
        lastname:lastName
      },
      email:email,
      password:password
    }
    
    // Make API call to backend
    const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/users/register`,
        newUser
    );
    
    if(response.status === 201){
      const data = response.data;  // {token: "...", user: {...}}
      setUser(data.user);          // Store in context
      localStorage.setItem('token', data.token)  // Store token locally
      navigate('/home')             // Redirect to home
    }
}
```

#### Backend Endpoint (Backend/controllers/user.controller.js):
```javascript
module.exports.registerUser = async(req,res,next)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array()});
    }

    const { fullname,email,password } = req.body;

    const isUserAlreadyExist = await userModel.findOne({ email });
    if(isUserAlreadyExist){
        return res.status(400).json({message: 'User already exists'});
    }

    const hashedPassword = await userModel.hashPassword(password);

    const user = await userService.createUser({
            firstname: fullname.firstname,
            lastname: fullname.lastname,
            email,
            password: hashedPassword
        });

    const token = user.generateAuthToken();  // JWT token
    res.status(201).json({token, user});     // Send back token + user data
}
```

#### Integration Summary:
1. **Frontend sends**: newUser object with email, password, name
2. **Backend processes**: 
   - Validates input
   - Checks if user exists
   - Hashes password
   - Creates user in database
   - Generates JWT token
3. **Backend returns**: 201 status + {token, user}
4. **Frontend receives**: 
   - Stores user in context (`setUser`)
   - Stores token in localStorage
   - Navigates to `/home`

---

### B. User Login (UserLogin.jsx)

#### Frontend Action:
```javascript
const submitHandler = async(e)=>{
    e.preventDefault();

    const userData = {
      email: email,
      password: password
    }

    // API call to backend
    const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/users/login`,
        userData
    );
    
    if(response.status === 200){
      const data = response.data;
      setUser(data.user)                     // Store user in context
      localStorage.setItem('token', data.token)  // Store token
      navigate('/home')                      // Redirect to home
    }
}
```

#### Backend Endpoint (Backend/controllers/user.controller.js):
```javascript
module.exports.loginUser = async(req,res,next)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array()});
    }

    const {email,password}=req.body;

    const user = await userModel.findOne({email}).select('+password');

    if(!user){
        return res.status(401).json({message: 'Invalid Email or Password'});
    }

    const isMatch = await user.comparePassword(password);
    if(!isMatch){
        return res.status(401).json({message: 'Invalid Email or Password'})
    }
    
    const token = user.generateAuthToken();
    res.cookie('token',token);  // Also set as cookie
    res.status(200).json({token,user});
}
```

#### Integration Summary:
1. **Frontend sends**: email + password
2. **Backend processes**:
   - Finds user by email
   - Compares hashed passwords
   - Generates JWT token if valid
3. **Backend returns**: {token, user}
4. **Frontend stores**: token in localStorage + user in context + navigate to home

---

### C. Captain Registration (CaptainSignUp.jsx)

#### Frontend Action:
```javascript
const submitHandler = async (e)=>{
    e.preventDefault();
    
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
    
    // API call with captain registration data
    const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/captains/register`,
        CaptainData
    );
    
    if(response.status === 201){
      const data = response.data;
      setCaptain(data.captain);  // Store in CaptainContext
      localStorage.setItem('token', data.token)
      navigate('/captain-home')
    }
}
```

#### Backend Endpoint (Backend/controllers/captain.controller.js):
```javascript
module.exports.registerCaptain = async(req,res,next)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array()});
    }

    const { fullname,email,password,vehicle} = req.body;

    const isCaptainAlreadyExist = await captainModel.findOne({ email });
    if(isCaptainAlreadyExist){
        return res.status(400).json({message: 'Captain already exists'});
    }

    const hashedPassword = await captainModel.hashPassword(password);

    const captain = await captainService.createCaptain({
            firstname: fullname.firstname,
            lastname: fullname.lastname,
            email,
            password: hashedPassword,
            color: vehicle.color,
            plate: vehicle.plate,
            capacity: vehicle.capacity,
            vehicleType: vehicle.vehicleType
        });

    const token = captain.generateAuthToken();
    res.status(201).json({token,captain});
}
```

#### Integration Summary:
- Similar to user registration, but includes additional vehicle data
- Captain object contains more fields (vehicle info) than user object

---

### D. Captain Login (CaptainLogin.jsx)

#### Frontend Action:
```javascript
const submitHandler = async (e)=>{
    e.preventDefault();
    
    const Captain = {
      email:email,
      password:password
    }

    // API call to captain login
    const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/captains/login`,
        Captain
    );
    
    if(response.status === 200){
      const data = response.data;
      setCaptain(data.captain);  // Store in CaptainContext
      localStorage.setItem('token', data.token)
      navigate('/captain-home')
    }
}
```

#### Backend Endpoint (Backend/controllers/captain.controller.js):
```javascript
module.exports.loginCaptain = async(req,res,next)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array()});
    }

    const {email,password}=req.body;

    const captain = await captainModel.findOne({email}).select('+password');

    if(!captain){
        return res.status(401).json({message: 'Invalid Email or Password'});
    }

    const isMatch = await captain.comparePassword(password);
    if(!isMatch){
        return res.status(401).json({message: 'Invalid Email or Password'})
    }
    
    const token = captain.generateAuthToken();
    res.cookie('token',token);
    res.status(200).json({token,captain});
}
```

#### Integration Summary:
- Same flow as user login but uses captain endpoints
- Token stored in localStorage for protected route access

---

## 5. Token Management

### What is a Token?
A **JWT (JSON Web Token)** is a secure token that proves a user is logged in. It contains:
- User/Captain ID
- Issue date
- Expiration date
- A signature to prevent tampering

### How Tokens are Used:

#### A. Storage (After Login/Signup)
```javascript
localStorage.setItem('token', data.token)
```
- Token is stored in browser's localStorage
- Persists even after browser closes
- Available on every page

#### B. Sending Token to Backend
In protected routes (profile, logout), the token is sent in the Authorization header:

```javascript
axios.get(`${import.meta.env.VITE_BASE_URL}/users/profile`, {
  headers: {
    Authorization: `Bearer ${token}`  // Token sent here
  }
})
```

**Why "Bearer"?** 
- Standard HTTP authentication format
- Format: `Authorization: Bearer <token>`

#### C. Backend Token Validation (auth.middleware.js)

```javascript
module.exports.authUser = async(req,res,next)=>{
    // Extract token from request
    const token = 
        req.cookies.token ||  // From cookie if present
        req.headers.authorization?.split(' ')[1];  // From header: "Bearer token"
    
    if(!token){
        return res.status(401).json({message: 'Unauthorized'});
    }

    // Check if token is blacklisted (logged out)
    const isBlacklisted = await blacklistTokenModel.findOne({token: token});
    if(isBlacklisted){
        return res.status(401).json({message : 'Unauthorized'});
    }

    try {
        // Verify token signature using secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user from database using ID from token
        const user = await userModel.findById(decoded._id);

        req.user = user;  // Attach user to request
        return next();    // Allow request to proceed

    } catch (err){
        return res.status(401).json({message: 'Unauthorized'});
    }
}
```

### Token Flow Summary:
1. **Login**: Backend generates JWT with user ID
2. **Frontend**: Stores token in localStorage
3. **Protected Routes**: Frontend sends token in Authorization header
4. **Middleware**: Backend validates token signature and checks if blacklisted
5. **Backend**: If valid, proceeds with request; if invalid, returns 401

---

## 6. Protected Routes (Route Protection)

### Purpose
Prevent unauthorized users from accessing pages (home, captain-home) without logging in first.

### User Protected Route (UserProtectedWrapper.jsx)

#### What It Does:
```javascript
const UserProtectWrapper = ({ children }) => {
  // 1. Check if token exists in localStorage
  const token = localStorage.getItem('token')
  const { user, setUser } = useContext(UserDataContext)  // Access context
  const [ isLoading, setIsLoading ] = useState(true);
  const navigate = useNavigate();

  // 2. If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />
  }

  // 3. If token exists, fetch user profile from backend
  axios.get(`${import.meta.env.VITE_BASE_URL}/users/profile`, {
    headers: {
        Authorization: `Bearer ${token}`
    }
  })
  .then(response => {
    if (response.status === 200) {
        setUser(response.data.user);  // Update context with latest user data
        setIsLoading(false);
    }
  })
  .catch(err => {
    console.log(err);
    localStorage.removeItem('token');  // Token invalid, remove it
    navigate('/login');
  });

  // 4. Show loading while fetching data
  if (isLoading) {
    return <div>loading...</div>;
  }

  // 5. If authenticated, render the protected component
  return <>{children}</>
}
```

#### Backend Endpoint (Backend/controllers/user.controller.js)
```javascript
module.exports.getUserProfile = async(req,res,next)=>{
    res.status(200).json(req.user);  // req.user set by auth middleware
}
```

#### How App.jsx Uses It:
```javascript
<Route path='/home' element={
  <UserProtectWrapper>
    <Home />
  </UserProtectWrapper>
}/>
```

#### Flow:
1. User tries to access `/home`
2. UserProtectWrapper checks for token
3. If no token → Redirect to `/login`
4. If token exists → Call `/users/profile` endpoint
5. Backend validates token and returns user data
6. Frontend stores user in context
7. Show the Home component

### Captain Protected Route (CaptainProtectWrapper.jsx)

#### What It Does:
```javascript
const CaptainProtectWrapper = ({ children }) => {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const { captain, setCaptain } = useContext(CaptainDataContext)
  const [ isLoading, setIsLoading ] = useState(true);

  useEffect(() => {
    // 1. If no token, redirect
    if (!token) {
      navigate('/captain-login', { replace: true })
      return
    }

    // 2. Fetch captain profile
    axios.get(`${import.meta.env.VITE_BASE_URL}/captains/profile`, {
      headers: {
          Authorization: `Bearer ${token}`
      }
    })
    .then(response => {
        if (response.status === 200) {
            setCaptain(response.data.captain);  // Store in context
            setIsLoading(false);
        }
    })
    .catch(err => {
        console.log(err);
        localStorage.removeItem('token');  // Invalid token
        navigate('/captain-login', { replace: true });
    });
  }, [token, navigate, setCaptain])

  if (!token) {
    return <Navigate to="/captain-login" replace />
  }

  if (isLoading) {
    return <div>loading...</div>;
  }

  return <>{children}</>
}
```

#### Backend Endpoint (Backend/controllers/captain.controller.js)
```javascript
module.exports.getCaptainProfile = async(req,res,next)=>{
    res.status(200).json(req.captain);  // req.captain set by auth middleware
}
```

#### How App.jsx Uses It:
```javascript
<Route path='/captain-home' element={<CaptainProtectWrapper>
  <CaptainHome/>
</CaptainProtectWrapper>}/>
```

#### Key Difference from UserProtectedWrapper:
- Uses `useEffect` to prevent infinite API calls
- Properly manages dependencies in useEffect array

---

## 7. Logout Flow

### User Logout (UserLogout.jsx)

#### Frontend Action:
```javascript
const UserLogout = () => {
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')

    // 1. Call backend logout endpoint with token in header
    axios.get(`${import.meta.env.VITE_BASE_URL}/users/logout`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then((response) => {
      if (response.status === 200) {
        // 2. Clear token from localStorage
        localStorage.removeItem('token')
        // 3. Redirect to login
        navigate('/login', { replace: true })
      }
    })
    .catch(() => {
      // Even if API fails, clear token and redirect
      localStorage.removeItem('token')
      navigate('/login', { replace: true })
    })
  }, [navigate])

  return null  // Component renders nothing
}
```

#### Backend Endpoint (Backend/controllers/user.controller.js)
```javascript
module.exports.logoutUser = async(req,res,next)=>{
    // 1. Get token from request
    const token = 
        req.cookies.token || 
        req.headers.authorization?.split(' ')[1];

    // 2. Add token to blacklist (prevents reuse)
    await blacklistTokenModel.create({token});

    // 3. Clear cookie
    res.clearCookie('token');

    // 4. Send success response
    res.status(200).json({message: 'Logged out'});
}
```

#### How App.jsx Uses It:
```javascript
<Route path='/user/logout' element={<UserProtectWrapper>
  <UserLogout />
</UserProtectWrapper>}/>
```

#### Flow:
1. User clicks logout
2. Frontend calls `/users/logout` endpoint with token
3. Backend adds token to **blacklist** (prevents reuse if token is stolen)
4. Frontend clears token from localStorage
5. Frontend redirects to `/login`
6. When accessing protected routes, token is invalid (either missing or blacklisted)

---

### Captain Logout (CaptainLogout.jsx)

#### Frontend Action:
```javascript
const CaptainLogout = () => {
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')

    // 1. Call backend logout endpoint
    axios.get(`${import.meta.env.VITE_BASE_URL}/captains/logout`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => {
        if (response.status === 200) {
          // 2. Clear token from localStorage
          localStorage.removeItem('token')
          // 3. Redirect to captain login
          navigate('/captain-login', { replace: true })
        }
      })
      .catch((error) => {
        // Even if API fails, clear token
        localStorage.removeItem('token')
        navigate('/captain-login', { replace: true })
      })
  }, [navigate])

  return null
}
```

#### Backend Endpoint (Backend/controllers/captain.controller.js)
```javascript
module.exports.logoutCaptain = async(req,res,next)=>{
    // Same flow as user logout
    const token = 
        req.cookies.token || 
        req.headers.authorization?.split(' ')[1];

    await blacklistTokenModel.create({token});

    res.clearCookie('token');

    res.status(200).json({message: 'Logged out'});
}
```

---

## 8. Complete Integration Flow Diagram

```
┌─────────────────┐
│   FRONTEND      │
└─────────────────┘
        ↓
    User Actions:
    - Login Form Submit
    - Signup Form Submit
    - Click Logout Button
        ↓
    axios HTTP Request to Backend
    - POST /users/register
    - POST /users/login
    - GET /users/logout
    - GET /users/profile
    - POST /captains/register
    - POST /captains/login
    - GET /captains/logout
    - GET /captains/profile
        ↓
┌─────────────────┐
│   BACKEND       │
└─────────────────┘
        ↓
    Express Routes + Controllers:
    - Validate Input
    - Check Database
    - Hash/Compare Passwords
    - Generate JWT Tokens
    - Create/Fetch Records
    - Add to Blacklist (logout)
        ↓
    Middleware (auth.middleware.js):
    - Extract token from header
    - Verify token signature
    - Check blacklist
    - Attach user/captain to request
        ↓
    Response:
    - 201 Created (signup success)
    - 200 OK (login/profile success)
    - 401 Unauthorized (invalid token)
    - 400 Bad Request (validation error)
        ↓
        ↓ (Response Data)
        ↓
┌─────────────────┐
│   FRONTEND      │
└─────────────────┘
        ↓
    Receive Response:
    - Extract token from response
    - Extract user/captain from response
        ↓
    Store Data:
    - localStorage.setItem('token', ...)
    - setUser() or setCaptain() in context
        ↓
    Navigate:
    - navigate('/home') or navigate('/captain-home')
        ↓
    Render Page:
    - Protected wrapper checks token
    - Fetches profile data
    - Displays user/captain information
```

---

## 9. Key Integration Concepts Summary

### 1. **Request-Response Cycle**
- Frontend sends data via axios
- Backend processes and validates
- Backend returns token + user object
- Frontend stores both for future use

### 2. **Token-Based Authentication**
- Token proves user is logged in
- Sent in every subsequent request header
- Backend validates before allowing access
- Prevents unauthorized access to protected routes

### 3. **Context for State Management**
- Stores logged-in user/captain globally
- Accessible in any component
- Updated after successful API calls
- Used to display user info on pages

### 4. **Protected Routes**
- Check if token exists before rendering
- Fetch profile data to verify token is still valid
- Redirect to login if token missing or invalid
- Show loading state while verifying

### 5. **Logout Process**
- Blacklist token on backend (prevent reuse)
- Remove token from frontend localStorage
- Redirect to login page
- Next API call with old token will fail (blacklisted)

### 6. **Error Handling**
- API returns specific error codes (401, 400)
- Frontend catches errors in .catch() blocks
- Clears token on authentication errors
- Shows loading/error states to user

---

## 10. File Structure & Responsibilities

```
BACKEND/
├── controllers/
│   ├── user.controller.js → Logic for register, login, logout, getProfile
│   ├── captain.controller.js → Logic for captain auth
├── routes/
│   ├── user.routes.js → Define /users/* endpoints
│   ├── captain.routes.js → Define /captains/* endpoints
├── middlewares/
│   ├── auth.middleware.js → Verify tokens, attach user/captain to request
├── models/
│   ├── user-model.js → User schema, hash password, compare password
│   ├── captain.model.js → Captain schema
│   ├── blacklistToken.model.js → Store logged-out tokens
└── services/
    └── user.service.js, captain.service.js → Database operations

FRONTEND/src/
├── pages/
│   ├── UserLogin.jsx → Form + axios.post(/users/login)
│   ├── UserSignUp.jsx → Form + axios.post(/users/register)
│   ├── UserLogout.jsx → axios.get(/users/logout) + clear localStorage
│   ├── UserProtectedWrapper.jsx → Check token + axios.get(/users/profile)
│   ├── CaptainLogin.jsx → Form + axios.post(/captains/login)
│   ├── CaptainSignUp.jsx → Form + axios.post(/captains/register)
│   ├── CaptainLogout.jsx → axios.get(/captains/logout) + clear localStorage
│   ├── CaptainProtectWrapper.jsx → Check token + axios.get(/captains/profile)
├── context/
│   ├── UserContext.jsx → Global state: {user, setUser}
│   ├── CaptainContext.jsx → Global state: {captain, setCaptain}
├── main.jsx → Setup contexts + router
└── App.jsx → Define routes with protected wrappers
```

---

## 11. Summary Table

| Operation | Frontend | Backend |
|-----------|----------|---------|
| **User Signup** | UserSignUp.jsx posts {name, email, password} to /users/register | Validates, hashes password, creates user, returns {token, user} |
| **User Login** | UserLogin.jsx posts {email, password} to /users/login | Finds user, compares password, returns {token, user} |
| **User Profile** | UserProtectedWrapper.jsx gets /users/profile with Bearer token | auth middleware validates token, returns user object |
| **User Logout** | UserLogout.jsx gets /users/logout with Bearer token | Adds token to blacklist, clears cookie, returns success |
| **Captain Signup** | CaptainSignUp.jsx posts {name, email, password, vehicle} to /captains/register | Validates, creates captain, returns {token, captain} |
| **Captain Login** | CaptainLogin.jsx posts {email, password} to /captains/login | Finds captain, compares password, returns {token, captain} |
| **Captain Profile** | CaptainProtectWrapper.jsx gets /captains/profile with Bearer token | auth middleware validates token, returns captain object |
| **Captain Logout** | CaptainLogout.jsx gets /captains/logout with Bearer token | Adds token to blacklist, clears cookie, returns success |

---

## 12. Important Security Concepts

### Why Hash Passwords?
```javascript
// Backend
const hashedPassword = await userModel.hashPassword(password);
// Never store plain password, always hash it
```
- If database is breached, hackers cannot see passwords
- Uses bcrypt to hash (one-way encryption)

### What is JWT?
```
Header.Payload.Signature
```
- Header: Algorithm used (HS256)
- Payload: User ID, expiration date, issued date
- Signature: Verified using secret key (process.env.JWT_SECRET)

### Why Blacklist?
```javascript
await blacklistTokenModel.create({token});
```
- When user logs out, token is added to blacklist
- Even if token is valid, if it's blacklisted, user is denied access
- Prevents someone using a stolen token after logout

### Bearer Token Format
```javascript
Authorization: `Bearer ${token}`
```
- "Bearer" is a standard HTTP authentication scheme
- Backend extracts token by splitting on space: `Bearer token` → `token`

---

This comprehensive guide covers every integration point between frontend and backend in your UBER-APP!
