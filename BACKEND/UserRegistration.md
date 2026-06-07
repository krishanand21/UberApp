# UBER APP BACKEND -  USER REGISTRATION COMPLETE CODE EXPLANATION

## 1. PACKAGE.JSON - Project Dependencies & Scripts

```json
{
  "name": "backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^5.2.1",
    "mongoose": "^9.6.3",
    "bcrypt": "^6.0.0",
    "jsonwebtoken": "^9.0.3",
    "express-validator": "^7.3.2",
    "cors": "^2.8.6",
    "dotenv": "^17.4.2"
  }
}
```

**EXPLANATION:**

- name: "backend" → Project name
- main: "server.js" → Entry point file
- scripts: Commands you run (npm start, npm run dev)
- dependencies: Required libraries

LIBRARIES USED:

1. express - Web framework for APIs
2. mongoose - MongoDB database connector
3. bcrypt - Password encryption
4. jsonwebtoken - JWT token generation
5. express-validator - Input validation
6. cors - Cross-origin requests
7. dotenv - Environment variables

---

## 2. .ENV - Environment Configuration

```
PORT = 4000
DB_CONNECT = mongodb://0.0.0.0/uber-app;
JWT_SECRET = uber-app-secret
```

**EXPLANATION:**

PORT = 4000
  → Server runs on port 4000

DB_CONNECT = mongodb://0.0.0.0/uber-app;
  → MongoDB connection string
  → 0.0.0.0 = localhost
  → uber-app = database name

JWT_SECRET = uber-app-secret
  → Secret key for signing tokens
  → Must be complex in production

---

## 3. SERVER.JS - Entry Point

```javascript
const http = require("http");
const app = require('./app');
const port = process.env.port || 3000;

const server = http.createServer(app);

server.listen(port, ()=>{
    console.log(`Server is running on port ${port}`);
});
```

**LINE BY LINE EXPLANATION:**

Line 1: const http = require("http");
  → Import Node's HTTP module

Line 2: const app = require('./app');
  → Import Express app from app.js

Line 3: const port = process.env.port || 3000;
  → Get port from .env file OR use 3000 if not set

Line 5: const server = http.createServer(app);
  → Create HTTP server using Express app

Line 7: server.listen(port, ()=>{});
  → Start listening on the port
  → Callback function runs when server starts

Line 8: console.log(`Server is running on port ${port}`);
  → Print message to console

**WHEN YOU RUN:** npm start or npm run dev
  → This file executes first
  → Server starts and listens for requests

---

## 4. APP.JS - Express Configuration & Middleware

```javascript
const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const app = express();
const connectToDB = require("./db/db");
const userRoutes = require('./routes/user.routes');

connectToDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.get('/',(req,res)=>{
    res.send('Hello world');
});

app.use('/users',userRoutes);

module.exports = app;
```

**LINE BY LINE EXPLANATION:**

Line 1-2: Load .env file
  const dotenv = require("dotenv");
  dotenv.config();
  → Reads PORT, DB_CONNECT, JWT_SECRET from .env

Line 4-6: Import libraries
  const express = require("express");
  const cors = require("cors");
  const app = express();
  → Create Express application

Line 7-8: Import database and routes
  const connectToDB = require("./db/db");
  const userRoutes = require('./routes/user.routes');

Line 10: connectToDB();
  → Connect to MongoDB

Line 12: app.use(cors());
  → Allow requests from other domains

Line 13: app.use(express.json());
  → Parse incoming JSON data from requests

Line 14: app.use(express.urlencoded({extended:true}));
  → Parse form data from requests

Line 16-18: Root route
  app.get('/',(req,res)=>{
    res.send('Hello world');
  });
  → GET http://localhost:4000/ → Returns "Hello world"

Line 20: app.use('/users',userRoutes);
  → Any request starting with /users goes to userRoutes
  → Example: POST /users/register

Line 22: module.exports = app;
  → Export app for server.js to use

---

## 5. DB/DB.JS - Database Connection

```javascript
const mongoose = require("mongoose");

function connectToDb(){
    mongoose.connect(process.env.DB_CONNECT)
    .then(()=> {
        console.log('Connected to DB');
    }).catch(err => console.log(err));
}

module.exports = connectToDb;
```

**LINE BY LINE EXPLANATION:**

Line 1: const mongoose = require("mongoose");
  → Import Mongoose for MongoDB

Line 3: function connectToDb(){
  → Function to connect to database

Line 4: mongoose.connect(process.env.DB_CONNECT)
  → Connect using DB_CONNECT from .env
  → Connects to: mongodb://0.0.0.0/uber-app

Line 5-7: If connection successful
  .then(()=> {
    console.log('Connected to DB');
  });
  → Print success message

Line 8: .catch(err => console.log(err));
  → If connection fails, print error

Line 11: module.exports = connectToDb;
  → Export function for app.js to use

**WHEN DOES THIS RUN?**
  → app.js calls connectToDB()
  → When server starts, it connects to MongoDB

---

## 6. MODELS/USER-MODEL.JS - Database Schema

```javascript
const mongoose = require("mongoose");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema ({
    fullname: {
        firstname: { type: String, required: true, minlength: [3, 'Firstname must be 3 chars'] },
        lastname: { type: String }
    },
    email: {
        type: String,
        required: true,
        unique: true,
        minlength: [5, 'Email must be atleast 5 characters long']
    },
    password: {
        type: String,
        required: true,
        select: false,
    },
    socketId: {
        type: String,
    },
});

userSchema.methods.generateAuthToken = function () {
    const token = jwt.sign(
        { _id: this._id },
        process.env.JWT_SECRET
    );
    return token;
}

userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
}

userSchema.statics.hashPassword = async function (password) {
    return await bcrypt.hash(password, 10);
}

const userModel = mongoose.model('User', userSchema);
module.exports = userModel;
```

**DATABASE SCHEMA EXPLANATION:**

FIELD: fullname
  Type: Object
  Properties:
    - firstname: String (Required, min 3 characters)
    - lastname: String (Optional)

FIELD: email
  Type: String
  Required: Yes
  Unique: Yes (no duplicate emails)
  Min length: 5 characters

FIELD: password
  Type: String
  Required: Yes
  select: false (doesn't return password by default)

FIELD: socketId
  Type: String
  For real-time features

**CUSTOM METHODS:**

Method 1: generateAuthToken()
  Location: Line 26-32
  Purpose: Create JWT token
  Usage: Called after user registration
  Code:
    const token = jwt.sign(
      { _id: this._id },
      process.env.JWT_SECRET
    );
  
  Explanation:
    - jwt.sign() creates token
    - { _id: this._id } = payload (user ID)
    - process.env.JWT_SECRET = secret key for signing
    - Returns encoded token string

Method 2: comparePassword()
  Location: Line 34-36
  Purpose: Check if login password matches stored hash
  Async: Yes (waits for bcrypt comparison)
  Code:
    return await bcrypt.compare(password, this.password);
  
  Explanation:
    - bcrypt.compare() checks password
    - password = user input
    - this.password = hashed password in database
    - Returns true/false

Method 3: hashPassword()
  Location: Line 38-40
  Purpose: Encrypt password before saving
  Type: Static method (called on model, not instance)
  Async: Yes
  Code:
    return await bcrypt.hash(password, 10);
  
  Explanation:
    - bcrypt.hash() encrypts password
    - password = plain text password
    - 10 = salt rounds (higher = more secure but slower)
    - Returns hashed password

Line 42: const userModel = mongoose.model('User', userSchema);
  → Create User collection in MongoDB

Line 43: module.exports = userModel;
  → Export for controllers to use

---

## 7. ROUTES/USER.ROUTES.JS - API Endpoints & Validation

```javascript
const express = require('express');
const router = express.Router();
const { body } = require("express-validator");
const userController = require('../controllers/user.controller');

router.post('/register', [
    body('email').isEmail().withMessage('Invalid email'),
    body('fullname.firstname').isLength({ min: 3 }).withMessage('Minimum length standard violated.'),
    body('password').isLength({ min: 6 }).withMessage('Cryptographic security requirements dictate min 6 lengths.')
], userController.registerUser);

module.exports = router;
```

**LINE BY LINE EXPLANATION:**

Line 1-4: Import libraries
  const express = require('express');
  const router = express.Router();
  const { body } = require("express-validator");
  const userController = require('../controllers/user.controller');

Line 6: router.post('/register', [
  → POST request to /register endpoint
  → [ ] = validation array (runs before controller)

Line 7: body('email').isEmail().withMessage('Invalid email'),
  Validation 1:
    - Field: email
    - Rule: Must be valid email format
    - Error message: 'Invalid email'

Line 8: body('fullname.firstname').isLength({ min: 3 }).withMessage('Minimum length standard violated.'),
  Validation 2:
    - Field: fullname.firstname
    - Rule: Minimum 3 characters
    - Error message: 'Minimum length standard violated.'

Line 9: body('password').isLength({ min: 6 }).withMessage('Cryptographic security requirements dictate min 6 lengths.')
  Validation 3:
    - Field: password
    - Rule: Minimum 6 characters
    - Error message: 'Cryptographic security requirements...'

Line 10: ], userController.registerUser);
  → If all validations pass, call registerUser function

**WHAT HAPPENS:**

Request comes in:
  1. Express-validator checks all conditions
  2. If ANY validation fails → Return 400 error with error messages
  3. If ALL validations pass → Call userController.registerUser

**ENDPOINT DETAILS:**

Full URL: POST http://localhost:4000/users/register

Request Body Example:
{
  "fullname": {
    "firstname": "John",
    "lastname": "Doe"
  },
  "email": "john@example.com",
  "password": "password123"
}

---

## 8. CONTROLLERS/USER.CONTROLLER.JS - Business Logic

```javascript
const userModel = require('../models/user-model');
const userService = require('../services/user.service');
const { validationResult } = require('express-validator');

module.exports.registerUser = async (req,res,next) => {
    const errors = validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({errors: errors.array()});
    }

    const {fullname, email, password } = req.body;

    const hashedPassword = await userModel.hashPassword(password);

    const user = await userService.createUser({
        firstname:fullname.firstname,
        lastname: fullname.lastname,
        email,
        password: hashedPassword
    });

    const token = user.generateAuthToken();
    res.status(201).json({token,user});
}
```

**STEP BY STEP EXECUTION:**

STEP 1 - Check for validation errors (Line 5-8)
  const errors = validationResult(req);
  → Get all validation errors from routes
  if(!errors.isEmpty()){
    return res.status(400).json({errors: errors.array()});
  }
  → If errors exist, return 400 with error details
  → Stop execution (return)

STEP 2 - Extract data (Line 10)
  const {fullname, email, password } = req.body;
  → Get data from request body
  → fullname = { firstname: "John", lastname: "Doe" }
  → email = "john@example.com"
  → password = "password123"

STEP 3 - Hash password (Line 12)
  const hashedPassword = await userModel.hashPassword(password);
  → Encrypt password using bcrypt
  → await = wait for encryption to complete
  → hashedPassword = encrypted string
  → Original password is never stored

STEP 4 - Create user in database (Line 14-20)
  const user = await userService.createUser({
    firstname: fullname.firstname,
    lastname: fullname.lastname,
    email,
    password: hashedPassword
  });
  → Call service to save user
  → Pass firstname, lastname, email, hashedPassword
  → await = wait for database save
  → user = document returned from database

STEP 5 - Generate JWT token (Line 22)
  const token = user.generateAuthToken();
  → Call generateAuthToken() method
  → Creates JWT token with user ID
  → token = encoded JWT string

STEP 6 - Send response (Line 23)
  res.status(201).json({token,user});
  → 201 = Created (success)
  → Return token and user object as JSON

**RESPONSE EXAMPLE:**

Status: 201
Body:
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

---

## 9. SERVICES/USER.SERVICE.JS - Database Operations

```javascript
const userModel = require('../models/user-model')

module.exports.createUser = async ({
    firstname,lastname,email,password
}) => {
    if(!firstname || !email || !password){
        throw new Error('All fields are required');
    }
    const user = userModel.create({
        fullname: {
            firstname,
            lastname
        },
        email,
        password
    })
    return user;
}
```

**LINE BY LINE EXPLANATION:**

Line 1: const userModel = require('../models/user-model')
  → Import User model

Line 3-5: Function definition
  module.exports.createUser = async ({
    firstname,lastname,email,password
  }) => {
  → Receive 4 parameters
  → async = can use await

Line 6-8: Validation
  if(!firstname || !email || !password){
    throw new Error('All fields are required');
  }
  → Check if required fields exist
  → If missing, throw error
  → firstname is required
  → email is required
  → password is required
  → lastname is optional

Line 9: const user = userModel.create({
  → Create new user in MongoDB

Line 10-15: User object
  fullname: {
    firstname,
    lastname
  },
  email,
  password
  → Save to database structure

Line 17: return user;
  → Return created user document
  → Goes back to controller

**SUMMARY OF FLOW:**

1. Controller calls createUser()
2. Service validates required fields
3. Service saves to MongoDB
4. Service returns user object
5. Controller gets user object back

---

## COMPLETE REQUEST FLOW DIAGRAM

```
1. CLIENT SENDS REQUEST
   POST /users/register
   Body: { fullname, email, password }
   ↓

2. EXPRESS ROUTES REQUEST
   app.js → app.use('/users', userRoutes)
   ↓

3. VALIDATION MIDDLEWARE RUNS
   routes/user.routes.js
   - Check email is valid
   - Check firstname length >= 3
   - Check password length >= 6
   ↓
   If validation fails → Return 400 error
   If validation passes → Continue
   ↓

4. CONTROLLER RECEIVES REQUEST
   controllers/user.controller.js → registerUser()
   ↓

5. HASH PASSWORD
   userModel.hashPassword(password)
   - Original: "password123"
   - Hashed: "$2b$10$abc123xyz..."
   ↓

6. CREATE USER IN DATABASE
   userService.createUser()
   - Save to MongoDB
   - Trigger schema validations
   ↓

7. GENERATE TOKEN
   user.generateAuthToken()
   - Create JWT token
   - Sign with JWT_SECRET
   ↓

8. SEND RESPONSE
   res.status(201).json({token, user})
   ↓

9. CLIENT RECEIVES
   Status: 201
   {
     "token": "eyJhb...",
     "user": { _id, fullname, email, ... }
   }
```

---

## QUICK REFERENCE

FILES SUMMARY:

1. package.json
   → Lists all dependencies and scripts

2. .env
   → Stores PORT, DB_CONNECT, JWT_SECRET

3. server.js
   → Starts HTTP server on port 4000

4. app.js
   → Configures Express, middleware, routes

5. db/db.js
   → Connects to MongoDB

6. models/user-model.js
   → Defines user schema and methods

7. routes/user.routes.js
   → Defines /register endpoint and validation

8. controllers/user.controller.js
   → Handles registration logic

9. services/user.service.js
   → Saves user to database

---

ARCHITECTURE PATTERN:

Routes → Validation → Controller → Service → Model → Database

This is MVC Architecture:
- M = Model (user-model.js) = Database schema
- V = View (JSON responses) = What client sees
- C = Controller (user.controller.js) = Business logic

---

KEY CONCEPTS:

1. JWT Token
   - Used for authentication
   - Contains user ID
   - Sent by client in future requests
   - Server verifies using JWT_SECRET

2. Bcrypt
   - Password encryption
   - One-way encryption (cannot decrypt)
   - Salt rounds = complexity level

3. Mongoose
   - MongoDB library for Node.js
   - Provides schema validation
   - Easier to work with than raw MongoDB

4. Express-Validator
   - Validates incoming request data
   - Prevents invalid data from reaching database

5. Middleware
   - Functions that run before route handler
   - Used for validation, logging, etc.

---
