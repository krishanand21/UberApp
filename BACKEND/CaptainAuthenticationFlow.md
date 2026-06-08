# UBER APP BACKEND - CAPTAIN LOGIN, PROFILE & LOGOUT COMPLETE CODE EXPLANATION

## 1. ROUTES/CAPTAIN.ROUTES.JS - Captain Authentication Endpoints

```javascript
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const captainController = require('../controllers/captain.controller');
const authMiddleware = require('../middlewares/auth.middleware');

router.post('/login',[
    body('email').isEmail().withMessage('Invalid email'),
    body('password').isLength({ min: 6 }).withMessage('Cryptographic security requirements dictate min 6 lengths.')
], captainController.loginCaptain);

router.get('/profile', authMiddleware.authCaptain, captainController.getCaptainProfile);

router.get('/logout', authMiddleware.authCaptain, captainController.logoutCaptain);

module.exports = router;
```

**LINE BY LINE EXPLANATION:**

**LOGIN ENDPOINT:**

Line 8: router.post('/login',[
  → POST request to /login endpoint
  → [ ] = validation array (runs before controller)

Line 9: body('email').isEmail().withMessage('Invalid email'),
  Validation 1:
    - Field: email
    - Rule: Must be valid email format
    - Error message: 'Invalid email'

Line 10: body('password').isLength({ min: 6 }).withMessage('Cryptographic security requirements dictate min 6 lengths.')
  Validation 2:
    - Field: password
    - Rule: Minimum 6 characters
    - Error message: Cryptographic security message

Line 11: ], captainController.loginCaptain);
  → If all validations pass, call loginCaptain function

**PROFILE ENDPOINT:**

Line 13: router.get('/profile', authMiddleware.authCaptain, captainController.getCaptainProfile);
  → GET request to /profile endpoint
  → authMiddleware.authCaptain = runs authentication middleware before controller
  → Only authenticated captains can access
  → Calls getCaptainProfile function

**LOGOUT ENDPOINT:**

Line 15: router.get('/logout', authMiddleware.authCaptain, captainController.logoutCaptain);
  → GET request to /logout endpoint
  → authMiddleware.authCaptain = authentication middleware required
  → Only authenticated captains can logout
  → Calls logoutCaptain function

**ENDPOINT DETAILS:**

Full URLs:
  1. POST http://localhost:4000/captains/login
  2. GET http://localhost:4000/captains/profile
  3. GET http://localhost:4000/captains/logout

---

## 2. MIDDLEWARES/AUTH.MIDDLEWARE.JS - Captain Token Authentication

```javascript
const captainModel = require('../models/captain.model');
const blacklistTokenModel = require('../models/blacklistToken.model');
const jwt = require('jsonwebtoken');

module.exports.authCaptain = async(req,res,next)=>{
    const token = 
    req.cookies.token || 
    req.headers.authorization?.split(' ')[1];
    
    if(!token){
        return res.status(401).json({message: 'Unauthorized'});
    }

    const isBlacklisted = await blacklistTokenModel.findOne({token: token});
    if(isBlacklisted){
        return res.status(401).json({message : 'Unauthorized'});
    }

    try {
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        const captain = await captainModel.findById(decoded._id)

        req.captain = captain;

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
const isBlacklisted = await blacklistTokenModel.findOne({token: token});
if(isBlacklisted){
    return res.status(401).json({message : 'Unauthorized'});
}
```
Explanation:
  - Check if token is in blacklist
  - Blacklist stores logged-out tokens
  - If found in blacklist, return 401
  - Captain cannot use old token

**STEP 4 - Verify Token (Line 19-25)**
```
try {
    const decoded = jwt.verify(token,process.env.JWT_SECRET);
    const captain = await captainModel.findById(decoded._id)
    
    req.captain = captain;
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
    - Find captain by ID from token
    - req.captain = captain object (available in controller)
    - next() = pass control to next middleware/controller

**KEY CONCEPT - Middleware Chain:**
```
Request → authMiddleware.authCaptain → Controller
          ↓
       Validates token
       Extracts captain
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

module.exports = mongoose.model('BlacklistToken', blacklistTokenSchema);
```

**LINE BY LINE EXPLANATION:**

Line 3-13: Schema fields

token:
  - Stores JWT token as string
  - required: true = Must provide token when creating document
  - unique: true = No duplicate tokens in collection

createdAt:
  - Automatically set to current date/time
  - expires: 86400 seconds = 24 hours
  - MongoDB TTL index = Auto-deletes document after 24 hours
  - Tokens automatically removed from blacklist after 24 hours

**WHY BLACKLIST TOKENS?**

Without blacklist:
  - Token remains valid until expiration (24 hours)
  - Captain logs out but token still works
  - Anyone with token can still use it

With blacklist:
  - Token immediately invalidated on logout
  - Token becomes useless right away
  - Security: Prevents token reuse after logout
  - Tokens auto-deleted after 24 hours

---

## 4. CONTROLLERS/CAPTAIN.CONTROLLER.JS - Captain Authentication

```javascript
const captainModel = require('../models/captain.model');
const captainService = require('../services/captain.service');
const blacklistTokenModel = require('../models/blacklistToken.model');
const { validationResult } = require('express-validator');

module.exports.loginCaptain = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
        const captain = await captainModel.findOne({ email }).select('+password');

        if (!captain) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await captain.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = captain.generateAuthToken();

        res.cookie('token', token);

        res.status(200).json({
            token,
            captain
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports.getCaptainProfile = async (req, res) => {
    res.status(200).json(req.captain);
};

module.exports.logoutCaptain = async (req, res) => {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

    try {
        await blacklistTokenModel.create({
            token: token
        });

        res.clearCookie('token');

        res.status(200).json({ message: 'Logged out successfully' });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
```

**LINE BY LINE EXPLANATION:**

**LOGIN CAPTAIN FUNCTION (Line 6-34):**

Line 7-9: Validate input
  - validationResult(req) collects all validation errors from routes
  - If errors exist, return 400 status with errors
  - Stops execution if validation fails

Line 11: Extract email and password
  const { email, password } = req.body;
  → Destructure from request body

Line 14: Find captain by email
  const captain = await captainModel.findOne({ email }).select('+password');
  - Search database for captain with matching email
  - .select('+password') = Include password field (normally hidden for security)
  - Without .select('+password'), password would be undefined

Line 16-18: Check captain exists
  if (!captain) {
      return res.status(401).json({ message: 'Invalid email or password' });
  }
  - If no captain found, return 401
  - Generic message (doesn't reveal if email exists)

Line 20-24: Compare passwords
  const isMatch = await captain.comparePassword(password);
  if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
  }
  - Call comparePassword method from captain model
  - comparePassword uses bcrypt to compare plain password with hashed password
  - If doesn't match, return 401

Line 26: Generate token
  const token = captain.generateAuthToken();
  - Call generateAuthToken method from captain model
  - Creates JWT token valid for 24 hours
  - Token contains captain ID

Line 28: Set cookie
  res.cookie('token', token);
  - Store token in browser cookies
  - Browser sends cookie with every request automatically

Line 30-33: Send response
  res.status(200).json({
      token,
      captain
  });
  - Return 200 OK
  - Send token and captain data to frontend

**GET CAPTAIN PROFILE FUNCTION (Line 36-38):**

Line 37: Return captain
  res.status(200).json(req.captain);
  - req.captain = Captain object attached by auth middleware
  - Return captain data
  - Only authenticated captains reach here (middleware already checked)

**LOGOUT CAPTAIN FUNCTION (Line 40-53):**

Line 41: Extract token
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
  - Get token from cookies or Authorization header

Line 43-46: Add token to blacklist
  await blacklistTokenModel.create({
      token: token
  });
  - Create new document in blacklistTokenModel
  - Token now added to blacklist collection
  - Token becomes invalid immediately

Line 48: Clear cookie
  res.clearCookie('token');
  - Remove token from browser cookies
  - Browser will no longer send token with requests

Line 50-51: Send response
  res.status(200).json({ message: 'Logged out successfully' });
  - Return 200 OK with success message

---

## 5. CAPTAIN REGISTRATION - COMPLETE CODE WALKTHROUGH

```javascript
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const captainController = require('../controllers/captain.controller');

router.post('/register', [
    body('fullname.firstname')
        .isLength({ min: 3 }).withMessage('First name must be at least 3 characters long'),
    body('fullname.lastname')
        .isLength({ min: 3 }).withMessage('Last name must be at least 3 characters long'),
    body('email')
        .isEmail().withMessage('Invalid email address'),
    body('password')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('vehicle.color')
        .isLength({ min: 3 }).withMessage('Color must be at least 3 characters'),
    body('vehicle.plate')
        .isLength({ min: 3 }).withMessage('Plate must be at least 3 characters'),
    body('vehicle.capacity')
        .isInt({ min: 1 }).withMessage('Capacity must be a positive number'),
    body('vehicle.vehicleType')
        .isIn(['car', 'motorcycle', 'auto']).withMessage('Invalid vehicle type')
], captainController.registerCaptain);

module.exports = router;
```

**REGISTRATION ENDPOINT VALIDATION:**

Validation 1: fullname.firstname
  - Rule: Minimum 3 characters
  - Error: 'First name must be at least 3 characters long'

Validation 2: fullname.lastname
  - Rule: Minimum 3 characters
  - Error: 'Last name must be at least 3 characters long'

Validation 3: email
  - Rule: Must be valid email format
  - Error: 'Invalid email address'

Validation 4: password
  - Rule: Minimum 6 characters
  - Error: 'Password must be at least 6 characters long'

Validation 5: vehicle.color
  - Rule: Minimum 3 characters
  - Error: 'Color must be at least 3 characters'

Validation 6: vehicle.plate
  - Rule: Minimum 3 characters (license plate)
  - Error: 'Plate must be at least 3 characters'

Validation 7: vehicle.capacity
  - Rule: Must be positive integer (number of seats)
  - Error: 'Capacity must be a positive number'

Validation 8: vehicle.vehicleType
  - Rule: Must be one of: 'car', 'motorcycle', 'auto'
  - Error: 'Invalid vehicle type'

---

## MODELS/CAPTAIN.MODEL.JS - Captain Schema

```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const captainSchema = new mongoose.Schema({
    fullname: {
        firstname: {
            type: String,
            required: true,
            minlength: [3, 'First name should be at least 3 characters long'],
        },
        lastname: {
            type: String,
            minlength: [3, 'Last name should be at least 3 characters long'],
        }
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
    password: {
        type: String,
        required: true,
        select: false,
    },
    socketId: {
        type: String,
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'inactive',
    },
    vehicle: {
        color: {
            type: String,
            required: true,
            minlength: [3, 'Color should be at least 3 characters long'],
        },
        plate: {
            type: String,
            required: true,
            minlength: [3, 'Plate should be at least 3 characters long'],
        },
        capacity: {
            type: Number,
            required: true,
            min: [1, 'Capacity should be at least 1'],
        },
        vehicleType: {
            type: String,
            required: true,
            enum: ['car', 'motorcycle', 'auto'],
        }
    },
    location: {
        ltd: {
            type: Number,
        },
        lng: {
            type: Number,
        }
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

captainSchema.methods.generateAuthToken = function() {
    const token = jwt.sign(
        { _id: this._id },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
    );
    return token;
};

captainSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
};

captainSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        next();
    }
    this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model('captain', captainSchema);
```

**CAPTAIN SCHEMA FIELDS:**

fullname:
  - firstname: String, minimum 3 characters, required
  - lastname: String, minimum 3 characters, optional

email:
  - String, required, unique
  - lowercase: true = Converts to lowercase automatically
  - match: Regex validation for email format

password:
  - String, required
  - select: false = Won't be returned by default (security)

socketId:
  - String, optional
  - Used for real-time communication

status:
  - String, enum: ['active', 'inactive']
  - Default: 'inactive'
  - Tracks if captain is available for rides

vehicle:
  - color: String, minimum 3 chars, required
  - plate: String, minimum 3 chars (license plate), required
  - capacity: Number, minimum 1, required (number of seats)
  - vehicleType: String, required, must be 'car' or 'motorcycle' or 'auto'

location:
  - ltd: Number (latitude)
  - lng: Number (longitude)
  - Used for real-time location tracking

createdAt:
  - Date, automatically set to current time

**CAPTAIN METHODS:**

generateAuthToken():
  - Creates JWT token signed with JWT_SECRET
  - Token contains captain ID: { _id: this._id }
  - Expires in 24 hours
  - Used during registration and login

comparePassword(password):
  - Receives plain password
  - Compares with hashed password using bcrypt
  - Returns true or false
  - Used during login

**PRE-SAVE HOOK:**

captainSchema.pre('save', ...):
  - Runs automatically before saving to database
  - Checks if password was modified
  - If modified, hashes password with bcrypt (10 salt rounds)
  - Prevents double-hashing

---

## SERVICES/CAPTAIN.SERVICE.JS - Business Logic

```javascript
const captainModel = require('../models/captain.model');

module.exports.createCaptain = async ({
    firstname,
    lastname,
    email,
    password,
    color,
    plate,
    capacity,
    vehicleType
}) => {
    if (!firstname || !email || !password || !color || !plate || !capacity || !vehicleType) {
        throw new Error('All fields are required');
    }

    const captain = new captainModel({
        fullname: {
            firstname,
            lastname
        },
        email,
        password,
        vehicle: {
            color,
            plate,
            capacity,
            vehicleType
        }
    });

    await captain.save();

    return captain;
};

module.exports = {
    createCaptain
};
```

**LINE BY LINE EXPLANATION:**

Line 3-12: Function parameters
  - Destructured object with all captain details
  - Passed from controller

Line 13-15: Validate required fields
  - Check all fields are provided
  - If any missing, throw error
  - Prevents incomplete data from saving

Line 17-30: Create captain document
  - new captainModel() creates new instance
  - Set fullname object with firstname/lastname
  - Set email and password
  - Set vehicle object with color, plate, capacity, vehicleType

Line 32: Save to database
  - captain.save() saves document to MongoDB
  - Triggers pre-save hook = password gets hashed automatically
  - Document now in database

Line 34: Return captain
  - Return created captain
  - Used by controller to generate token

---

## COMPLETE CAPTAIN AUTHENTICATION FLOWS

**REGISTRATION FLOW:**

```
CLIENT REQUEST
    ↓
POST /captains/register
{
  fullname: { firstname: "Rahul", lastname: "Kumar" },
  email: "rahul@example.com",
  password: "password123",
  vehicle: {
    color: "white",
    plate: "UP32AB5678",
    capacity: 4,
    vehicleType: "car"
  }
}
    ↓
EXPRESS-VALIDATOR (8 Validations)
  • firstname >= 3 chars ✓
  • lastname >= 3 chars ✓
  • valid email ✓
  • password >= 6 chars ✓
  • color >= 3 chars ✓
  • plate >= 3 chars ✓
  • capacity >= 1 ✓
  • vehicleType in ['car', 'motorcycle', 'auto'] ✓
    ↓
registerCaptain Controller
  1. Check all validations pass
  2. Check email not already registered
  3. Call captainService.createCaptain()
  4. Service creates captain + hashes password
  5. Generate JWT token
  6. Return token + captain data
    ↓
RESPONSE (201 Created)
{
  token: "eyJhbGc...",
  captain: { _id, fullname, email, vehicle, status }
}
```

**LOGIN FLOW:**

```
CLIENT REQUEST
    ↓
POST /captains/login
{
  email: "rahul@example.com",
  password: "password123"
}
    ↓
EXPRESS-VALIDATOR (2 Validations)
  • valid email ✓
  • password >= 6 chars ✓
    ↓
loginCaptain Controller
  1. Find captain by email
  2. Check captain exists
  3. Compare password (bcrypt.compare)
  4. If match: Generate JWT token
  5. Set token in cookies
  6. Return token + captain
    ↓
RESPONSE (200 OK)
{
  token: "eyJhbGc...",
  captain: { _id, fullname, email, vehicle }
}
```

**PROFILE FETCH FLOW:**

```
CLIENT REQUEST
    ↓
GET /captains/profile
Headers: { Authorization: "Bearer <token>" }
    ↓
authCaptain Middleware
  1. Extract token from cookies/header
  2. Check token exists
  3. Check token NOT in blacklist
  4. Verify token (JWT_SECRET)
  5. Find captain by ID
  6. Attach to req.captain
  7. Call next() → Continue
    ↓
getCaptainProfile Controller
  Return req.captain
    ↓
RESPONSE (200 OK)
{
  _id, fullname, email, vehicle, status, location, createdAt
}
```

**LOGOUT FLOW:**

```
CLIENT REQUEST
    ↓
GET /captains/logout
Headers: { Authorization: "Bearer <token>" }
    ↓
authCaptain Middleware (validates token)
    ↓
logoutCaptain Controller
  1. Extract token
  2. Add token to blacklistTokenModel
  3. Clear cookie
  4. Return success message
    ↓
TOKEN STATUS
  • Immediately added to blacklist
  • Cannot be used again
  • Auto-deleted after 24 hours (TTL)
    ↓
RESPONSE (200 OK)
{
  message: "Logged out successfully"
}
```

---

## REQUEST/RESPONSE EXAMPLES

**REGISTRATION EXAMPLE:**

Request:
```
POST http://localhost:4000/captains/register
Content-Type: application/json

{
  "fullname": {
    "firstname": "Rahul",
    "lastname": "Kumar"
  },
  "email": "rahul@example.com",
  "password": "secure123",
  "vehicle": {
    "color": "white",
    "plate": "UP32AB5678",
    "capacity": 4,
    "vehicleType": "car"
  }
}
```

Response:
```
201 Created

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "captain": {
    "_id": "507f1f77bcf86cd799439011",
    "fullname": {
      "firstname": "Rahul",
      "lastname": "Kumar"
    },
    "email": "rahul@example.com",
    "vehicle": {
      "color": "white",
      "plate": "UP32AB5678",
      "capacity": 4,
      "vehicleType": "car"
    },
    "status": "inactive",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

---

**LOGIN EXAMPLE:**

Request:
```
POST http://localhost:4000/captains/login
Content-Type: application/json

{
  "email": "rahul@example.com",
  "password": "secure123"
}
```

Response:
```
200 OK

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "captain": {
    "_id": "507f1f77bcf86cd799439011",
    "fullname": {
      "firstname": "Rahul",
      "lastname": "Kumar"
    },
    "email": "rahul@example.com",
    "vehicle": {
      "color": "white",
      "plate": "UP32AB5678",
      "capacity": 4,
      "vehicleType": "car"
    },
    "status": "inactive"
  }
}
```

---

**PROFILE EXAMPLE:**

Request:
```
GET http://localhost:4000/captains/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Response:
```
200 OK

{
  "_id": "507f1f77bcf86cd799439011",
  "fullname": {
    "firstname": "Rahul",
    "lastname": "Kumar"
  },
  "email": "rahul@example.com",
  "password": null,
  "socketId": null,
  "status": "inactive",
  "vehicle": {
    "color": "white",
    "plate": "UP32AB5678",
    "capacity": 4,
    "vehicleType": "car"
  },
  "location": {
    "ltd": null,
    "lng": null
  },
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

**LOGOUT EXAMPLE:**

Request:
```
GET http://localhost:4000/captains/logout
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Response:
```
200 OK

{
  "message": "Logged out successfully"
}
```

After logout:
- Token is blacklisted
- Cannot use token in future requests
- Will get 401 Unauthorized if trying to access protected routes
- Must login again to get new token

---

## KEY DIFFERENCES - CAPTAIN vs USER AUTHENTICATION

**Captain Additional Features:**

1. Vehicle Information:
   - User: None
   - Captain: vehicle.color, vehicle.plate, vehicle.capacity, vehicle.vehicleType

2. Status Field:
   - User: None
   - Captain: active/inactive status for availability

3. Location Tracking:
   - User: None
   - Captain: location with latitude/longitude

4. Registration Validations:
   - User: Basic (name, email, password)
   - Captain: 8 validations including vehicle details

**Similarities:**

- Both use JWT tokens (24-hour expiration)
- Both use bcrypt for password hashing
- Both use same blacklistTokenModel for logout
- Both use pre-save hooks to hash passwords
- Both store tokens in cookies
- Both have dedicated auth middleware
