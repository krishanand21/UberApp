# UBER APP BACKEND - USER LOGIN, PROFILE & LOGOUT COMPLETE CODE EXPLANATION

## 1. ROUTES/USER.ROUTES.JS - Authentication Endpoints

```javascript
const express = require('express');
const router = express.Router();
const { body } = require("express-validator");
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware'); 

router.post('/login',[
    body('email').isEmail().withMessage('Invalid email'),
    body('password').isLength({ min: 6 }).withMessage('Cryptographic security requirements dictate min 6 lengths.')
], userController.loginUser);

router.get('/profile', authMiddleware.authUser, userController.getUserProfile);

router.get('/logout', authMiddleware.authUser, userController.logoutUser);

module.exports = router;
```

**LINE BY LINE EXPLANATION:**

**LOGIN ENDPOINT:**

Line 7: router.post('/login',[
  → POST request to /login endpoint
  → [ ] = validation array (runs before controller)

Line 8: body('email').isEmail().withMessage('Invalid email'),
  Validation 1:
    - Field: email
    - Rule: Must be valid email format
    - Error message: 'Invalid email'

Line 9: body('password').isLength({ min: 6 }).withMessage('Cryptographic security requirements dictate min 6 lengths.')
  Validation 2:
    - Field: password
    - Rule: Minimum 6 characters
    - Error message: Cryptographic security message

Line 10: ], userController.loginUser);
  → If all validations pass, call loginUser function

**PROFILE ENDPOINT:**

Line 12: router.get('/profile', authMiddleware.authUser, userController.getUserProfile);
  → GET request to /profile endpoint
  → authMiddleware.authUser = runs authentication middleware before controller
  → Only authenticated users can access
  → Calls getUserProfile function

**LOGOUT ENDPOINT:**

Line 14: router.get('/logout', authMiddleware.authUser, userController.logoutUser);
  → GET request to /logout endpoint
  → authMiddleware.authUser = authentication middleware required
  → Only authenticated users can logout
  → Calls logoutUser function

**ENDPOINT DETAILS:**

Full URLs:
  1. POST http://localhost:4000/users/login
  2. GET http://localhost:4000/users/profile
  3. GET http://localhost:4000/users/logout

---

## 2. MIDDLEWARES/AUTH.MIDDLEWARE.JS - Token Authentication

```javascript
const userModel = require('../models/user-model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

module.exports.authUser = async(req,res,next)=>{
    const token = 
    req.cookies.token || 
    req.headers.authorization?.split(' ')[1];
    
    if(!token){
        return res.status(401).json({message: 'Unauthorized'});
    }

    const isBlacklisted = await userModel.findOne({token: token});
    if(isBlacklisted){
        return res.status(401).json({message : 'Unauthorized'});
    }

    try {
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        const user = await userModel.findById(decoded._id)

        req.user = user;

        return next();

    } catch (err){
        return res.status(401).json({message: 'Unauthorized'});
    }
}
```

**STEP BY STEP EXECUTION:**

**STEP 1 - Extract Token (Line 6-8)**
```
const token = 
req.cookies.token || 
req.headers.authorization?.split(' ')[1];
```
Explanation:
  - First, try to get token from cookies
  - If not in cookies, get from Authorization header
  - req.headers.authorization?.split(' ')[1]
    - Authorization header format: "Bearer eyJhb..."
    - split(' ') → ["Bearer", "eyJhb..."]
    - [1] → Get the token part
  - token = JWT token string OR undefined

**STEP 2 - Check Token Exists (Line 10-12)**
```
if(!token){
    return res.status(401).json({message: 'Unauthorized'});
}
```
Explanation:
  - If no token found
  - Return 401 (Unauthorized)
  - Stop execution

**STEP 3 - Check Blacklist (Line 14-17)**
```
const isBlacklisted = await userModel.findOne({token: token});
if(isBlacklisted){
    return res.status(401).json({message : 'Unauthorized'});
}
```
Explanation:
  - Check if token is in blacklist
  - Blacklist stores logged-out tokens
  - If found in blacklist, return 401
  - User cannot use old token

**STEP 4 - Verify Token (Line 19-25)**
```
try {
    const decoded = jwt.verify(token,process.env.JWT_SECRET);
    const user = await userModel.findById(decoded._id)
    
    req.user = user;
    return next();
} catch (err){
    return res.status(401).json({message: 'Unauthorized'});
}
```
Explanation:
  - jwt.verify() checks if token is valid
  - Uses JWT_SECRET to decode
  - If invalid → throws error → catch block → return 401
  - If valid:
    - decoded = { _id: "507f1f77bcf86cd799439011" }
    - Find user by ID from token
    - req.user = user object (available in controller)
    - next() = pass control to next middleware/controller

**KEY CONCEPT - Middleware Chain:**
```
Request → authMiddleware.authUser → Controller
         ↓
      Validates token
      Extracts user
      Passes to next()
```

---

## 3. MODELS/BLACKLISTTOKEN.MODEL.JS - Logout Token Storage

```javascript
const mongoose = require("mongoose");

const blacklistTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true
    },

    createdAt: {
        type: Date,
        default: Date.now,
        expires: 60 * 60 * 24 // 24 hours
    }
});

module.exports = mongoose.model(
    "BlacklistToken",
    blacklistTokenSchema
);
```

**DATABASE SCHEMA EXPLANATION:**

FIELD: token
  Type: String
  Required: Yes
  Unique: Yes
  Stores: JWT token when user logs out

FIELD: createdAt
  Type: Date
  Default: Current timestamp
  Expires: 24 hours (TTL - Time To Live)
  Purpose: Auto-delete after 24 hours

**WHAT IS BLACKLIST?**

Blacklist = Collection of invalid tokens

When user logs out:
  1. Token is added to blacklist
  2. Token automatically expires after 24 hours
  3. If user sends old token → authMiddleware checks blacklist
  4. If found in blacklist → Return 401 Unauthorized

**TTL (Time To Live) EXPLANATION:**

```
Token added to blacklist at 10:00 AM
After 24 hours (10:00 AM next day)
MongoDB automatically deletes the record
User can reuse old JWT (won't match anything in database)
```

---

## 4. CONTROLLERS/USER.CONTROLLER.JS - Login, Profile, Logout Logic

### 4.1 LOGIN FUNCTION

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
    res.cookie('token',token);
    res.status(200).json({token,user});
}
```

**STEP BY STEP EXECUTION:**

**STEP 1 - Check Validation Errors (Line 3-7)**
```
const errors = validationResult(req);
if(!errors.isEmpty()){
    return res.status(400).json({errors: errors.array()});
}
```
Explanation:
  - Get validation errors from routes
  - If email is invalid or password < 6 chars
  - Return 400 (Bad Request) with error list
  - Stop execution

**STEP 2 - Extract Credentials (Line 9)**
```
const {email,password}=req.body;
```
Explanation:
  - email = "john@example.com"
  - password = "password123"

**STEP 3 - Find User (Line 11)**
```
const user = await userModel.findOne({email}).select('+password');
```
Explanation:
  - Search database for user with this email
  - .select('+password') = Include password (normally hidden)
  - user = document found OR null
  - Why hidden normally?
    - Model has: password { select: false }
    - Prevents accidental password exposure
    - Must explicitly request with .select('+password')

**STEP 4 - Check User Exists (Line 13-16)**
```
if(!user){
    return res.status(401).json({message: 'Invalid Email or Password'});
}
```
Explanation:
  - If user not found (email doesn't exist)
  - Return 401 (Unauthorized)
  - Generic message for security: "Invalid Email or Password"
  - Prevents attacker from knowing which email exists

**STEP 5 - Compare Password (Line 18-21)**
```
const isMatch = await user.comparePassword(password);
if(!isMatch){
    return res.status(401).json({message: 'Invalid Email or Password'})
}
```
Explanation:
  - comparePassword() = method from user model
  - Compares user input with stored hash
  - Returns true/false
  - If false (wrong password):
    - Return 401
    - Same generic message for security

**STEP 6 - Generate Token (Line 23)**
```
const token = user.generateAuthToken();
```
Explanation:
  - generateAuthToken() = method from user model
  - Creates JWT token with user ID
  - token = encoded JWT string
  - Example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

**STEP 7 - Set Cookie (Line 24)**
```
res.cookie('token',token);
```
Explanation:
  - Store token in cookie
  - Cookie name: 'token'
  - Cookie value: JWT token
  - Browsers automatically send cookies with requests
  - Alternative: Client stores in localStorage

**STEP 8 - Send Response (Line 25)**
```
res.status(200).json({token,user});
```
Explanation:
  - 200 = OK (success)
  - Return token and user object
  - Client can use token for future requests

**LOGIN RESPONSE EXAMPLE:**

Status: 200
Body:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "fullname": {
      "firstname": "John",
      "lastname": "Doe"
    },
    "email": "john@example.com",
    "socketId": null
  }
}
```

---

### 4.2 GET PROFILE FUNCTION

```javascript
module.exports.getUserProfile = async(req,res,next)=>{
    res.status(200).json(req.user);
}
```

**EXPLANATION:**

Line 1: module.exports.getUserProfile = async(req,res,next)=>{}
  → Function executed only if user is authenticated
  → authMiddleware.authUser already ran and set req.user

Line 2: res.status(200).json(req.user);
  → req.user = user object from middleware
  → Return user profile as JSON
  → 200 = OK (success)

**HOW IT WORKS:**

Request Flow:
  1. GET /profile with token in header/cookie
  2. authMiddleware.authUser runs
  3. Verifies token is valid
  4. Sets req.user = user document from database
  5. Calls next() → passes to getUserProfile
  6. getUserProfile simply returns req.user
  7. Client gets user profile

**PROFILE RESPONSE EXAMPLE:**

Status: 200
Body:
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "fullname": {
    "firstname": "John",
    "lastname": "Doe"
  },
  "email": "john@example.com",
  "socketId": null
}
```

**USE CASE:**

After login, client can call:
  - GET /users/profile
  - Header: Authorization: Bearer eyJhb...
  - Get user's current profile data

---

### 4.3 LOGOUT FUNCTION

```javascript
module.exports.logoutUser = async(req,res,next)=>{
    res.clearCookie('token');

    const token = 
    req.cookies.token || 
    req.headers.authorization?.split(' ')[1];

    await blacklistTokenModel.create({token});

    res.status(200).json({message: 'Logged out'});
}
```

**STEP BY STEP EXECUTION:**

**STEP 1 - Clear Cookie (Line 2)**
```
res.clearCookie('token');
```
Explanation:
  - Remove token cookie from browser
  - Browser will no longer automatically send token
  - If cookie doesn't exist, no error

**STEP 2 - Extract Token (Line 4-6)**
```
const token = 
req.cookies.token || 
req.headers.authorization?.split(' ')[1];
```
Explanation:
  - Same extraction as middleware
  - Get token from cookie OR header
  - token = JWT string

**STEP 3 - Add to Blacklist (Line 8)**
```
await blacklistTokenModel.create({token});
```
Explanation:
  - Add token to blacklist collection
  - Saves: { token: "eyJhb...", createdAt: Date.now() }
  - Token expires after 24 hours automatically
  - If user sends old token:
    - Middleware checks blacklist
    - Finds token in blacklist
    - Returns 401 Unauthorized

**STEP 4 - Send Response (Line 10)**
```
res.status(200).json({message: 'Logged out'});
```
Explanation:
  - 200 = OK (success)
  - Return confirmation message

**LOGOUT RESPONSE EXAMPLE:**

Status: 200
Body:
```json
{
  "message": "Logged out"
}
```

---

## 5. COMPLETE AUTHENTICATION FLOW

### LOGIN FLOW:

```
1. CLIENT SENDS LOGIN REQUEST
   POST /users/login
   Body: { email: "john@example.com", password: "password123" }
   ↓

2. EXPRESS ROUTES REQUEST
   app.js → app.use('/users', userRoutes)
   ↓

3. VALIDATION MIDDLEWARE RUNS
   routes/user.routes.js
   - Check email is valid format
   - Check password length >= 6
   ↓
   If validation fails → Return 400 error
   If validation passes → Continue
   ↓

4. CONTROLLER RECEIVES REQUEST
   controllers/user.controller.js → loginUser()
   ↓

5. FIND USER IN DATABASE
   userModel.findOne({email}).select('+password')
   - Search by email
   - Include password field
   ↓
   If not found → Return 401
   If found → Continue
   ↓

6. COMPARE PASSWORD
   user.comparePassword(password)
   - Uses bcrypt
   - Compares plain text with hash
   ↓
   If match fails → Return 401
   If match succeeds → Continue
   ↓

7. GENERATE JWT TOKEN
   user.generateAuthToken()
   - Create token with user ID
   - Sign with JWT_SECRET
   ↓

8. SET COOKIE
   res.cookie('token', token)
   - Store token in cookie
   ↓

9. SEND RESPONSE
   res.status(200).json({token, user})
   ↓

10. CLIENT RECEIVES
    Status: 200
    {
      "token": "eyJhb...",
      "user": { _id, fullname, email, ... }
    }
    ↓

11. CLIENT STORES TOKEN
    - In localStorage, sessionStorage, or cookie
    - Will send with future requests
```

---

### GET PROFILE FLOW:

```
1. CLIENT SENDS REQUEST
   GET /users/profile
   Header: Authorization: Bearer eyJhb...
   ↓

2. EXPRESS ROUTES REQUEST
   app.js → app.use('/users', userRoutes)
   ↓

3. AUTHENTICATION MIDDLEWARE RUNS
   authMiddleware.authUser
   
   a) Extract Token
      From cookie OR Authorization header
      ↓
      If no token → Return 401
      ↓
   
   b) Check Blacklist
      Search blacklistTokenModel for this token
      ↓
      If found in blacklist → Return 401 (logged out)
      ↓
   
   c) Verify Token
      jwt.verify(token, JWT_SECRET)
      ↓
      If invalid signature → Return 401
      If expired → Return 401
      If valid → Decode and get user ID
      ↓
   
   d) Fetch User
      userModel.findById(decoded._id)
      ↓
      If user not found → Return 401
      If user found → Continue
      ↓
   
   e) Pass User to Controller
      req.user = user object
      next() → Call getUserProfile
   ↓

4. CONTROLLER RECEIVES REQUEST
   controllers/user.controller.js → getUserProfile()
   ↓

5. SEND RESPONSE
   res.status(200).json(req.user)
   ↓

6. CLIENT RECEIVES
   Status: 200
   {
     "_id": "507f...",
     "fullname": {...},
     "email": "john@example.com",
     ...
   }
```

---

### LOGOUT FLOW:

```
1. CLIENT SENDS REQUEST
   GET /users/logout
   Header: Authorization: Bearer eyJhb...
   ↓

2. EXPRESS ROUTES REQUEST
   app.js → app.use('/users', userRoutes)
   ↓

3. AUTHENTICATION MIDDLEWARE RUNS
   authMiddleware.authUser (same as profile)
   - Verifies token is valid
   - Sets req.user
   ↓

4. CONTROLLER RECEIVES REQUEST
   controllers/user.controller.js → logoutUser()
   ↓

5. CLEAR COOKIE
   res.clearCookie('token')
   ↓

6. EXTRACT TOKEN
   From cookie OR Authorization header
   ↓

7. ADD TO BLACKLIST
   blacklistTokenModel.create({token})
   - Save token to blacklist
   - Will auto-delete after 24 hours
   ↓

8. SEND RESPONSE
   res.status(200).json({message: 'Logged out'})
   ↓

9. CLIENT RECEIVES
   Status: 200
   { "message": "Logged out" }
   ↓

10. CLIENT CLEANUP
    - Delete stored token from localStorage/sessionStorage
    - Remove any auth headers
    - Redirect to login page
```

---

## 6. SECURITY FEATURES

### 1. PASSWORD HASHING
```
User enters: "password123"
bcrypt hashes to: "$2b$10$abc123xyz..."
Stored in DB: "$2b$10$abc123xyz..."
```
Why secure?
- One-way encryption (cannot decrypt)
- Salt rounds add complexity
- Same password different hash each time

---

### 2. JWT TOKENS
```
Token contains:
- User ID (not sensitive)
- Signature (created with JWT_SECRET)

Attacker cannot forge token because:
- Doesn't know JWT_SECRET
- Server verifies signature on every request
```

---

### 3. TOKEN BLACKLIST
```
User logs out
Token added to blacklist
Token still "valid" JWT but marked invalid
After 24 hours, auto-deleted from blacklist
```
Why needed?
- Prevents use of old token
- Allows time-limited forced logouts

---

### 4. PASSWORD NOT SELECTED BY DEFAULT
```
User model: password { select: false }
Normal find: password NOT included
Explicit find: .select('+password') includes it
```
Why secure?
- Accidental password exposure prevented
- Must explicitly request password

---

### 5. GENERIC ERROR MESSAGES
```
Wrong email: "Invalid Email or Password"
Wrong password: "Invalid Email or Password"
```
Why secure?
- Attacker cannot determine if email exists
- Prevents email enumeration attacks

---

## 7. ERROR HANDLING

### LOGIN ERRORS:

```javascript
// Validation errors
Status: 400
{
  "errors": [
    {
      "msg": "Invalid email",
      "param": "email",
      "location": "body"
    }
  ]
}

// Invalid email/password
Status: 401
{
  "message": "Invalid Email or Password"
}
```

### PROFILE/LOGOUT ERRORS:

```javascript
// No token provided
Status: 401
{
  "message": "Unauthorized"
}

// Token blacklisted (logged out)
Status: 401
{
  "message": "Unauthorized"
}

// Invalid/expired token
Status: 401
{
  "message": "Unauthorized"
}
```

---

## 8. REQUEST EXAMPLES

### LOGIN REQUEST:

```bash
POST http://localhost:4000/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Response (Success):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "fullname": {
      "firstname": "John",
      "lastname": "Doe"
    },
    "email": "john@example.com"
  }
}
```

---

### GET PROFILE REQUEST:

```bash
GET http://localhost:4000/users/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

OR with cookie:
```bash
GET http://localhost:4000/users/profile
Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Response (Success):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "fullname": {
    "firstname": "John",
    "lastname": "Doe"
  },
  "email": "john@example.com",
  "socketId": null
}
```

---

### LOGOUT REQUEST:

```bash
GET http://localhost:4000/users/logout
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Response (Success):
```json
{
  "message": "Logged out"
}
```

---

## 9. CLIENT-SIDE INTEGRATION

### After Login:

```javascript
// 1. Store token
localStorage.setItem('token', response.token);

// 2. For future requests, include token
fetch('/users/profile', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});

// OR browsers auto-send cookies if set
```

### After Logout:

```javascript
// 1. Clear stored token
localStorage.removeItem('token');

// 2. Clear headers
// 3. Redirect to login
```

---

## 10. QUICK REFERENCE

FILES SUMMARY:

1. routes/user.routes.js
   → Defines /login, /profile, /logout endpoints
   → Validation for login
   → Middleware for profile/logout

2. middlewares/auth.middleware.js
   → Extracts and verifies JWT token
   → Checks blacklist
   → Sets req.user for controller

3. models/blacklistToken.model.js
   → Stores logged-out tokens
   → Auto-expires after 24 hours

4. controllers/user.controller.js
   → loginUser() → Authentication logic
   → getUserProfile() → Return user data
   → logoutUser() → Clear cookie and blacklist token

---

## AUTHENTICATION ARCHITECTURE:

```
                    Login
                      ↓
        1. Validate email/password
        2. Hash password check
        3. Generate JWT token
        4. Set cookie
                      ↓
                    Token
                      ↓
        GET Profile / Logout
                      ↓
         authMiddleware.authUser
        1. Extract token from cookie/header
        2. Check blacklist
        3. Verify JWT signature
        4. Fetch user from database
        5. Set req.user and call next()
                      ↓
                  Controller
        Return profile / Logout
```

---

## KEY CONCEPTS SUMMARY

**JWT (JSON Web Token)**
- Contains user ID in payload
- Signed with JWT_SECRET
- Cannot be forged without secret
- Sent with every authenticated request

**Middleware**
- Runs before controller
- Can validate, check auth, transform data
- calls next() to continue or returns error

**Blacklist**
- Collection of invalidated tokens
- Prevents use of old tokens
- Auto-expires after 24 hours
- Checked on every authenticated request

**Cookies vs Headers**
- Cookies: Auto-sent by browser, vulnerable to CSRF
- Headers: Manual, better for CORS
- Both methods supported in this app

**Password Security**
- Hashed with bcrypt (one-way)
- Salt rounds add complexity
- Never store plain text password
- Always compare using bcrypt.compare()

---
