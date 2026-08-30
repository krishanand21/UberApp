# UBER APP - Backend API Documentation

## Endpoints

### 1. User Registration Endpoint

#### **POST** `/users/register`
---

### Description
This endpoint allows users to register a new account in the UBER application. It validates the provided credentials, hashes the password using bcrypt, creates a new user in the database, and returns a JWT authentication token along with user information.
---

- **Full URL:** `POST /users/register`
---

### Request Headers
```
Content-Type: application/json
```

---

### Request Body

The request body must be sent as **JSON** with the following structure:

{
  "fullname": {
    "firstname": "string (required, minimum 3 characters)",
    "lastname": "string (optional)"
  },
  "email": "string (required, valid email format)",
}
```

#### Field Requirements
| Field | Type | Required | Validation Rules | Description |
|-------|------|----------|------------------|-------------|
| `fullname.firstname` | String | ✅ Yes | Min 3 characters | User's first name |
| `fullname.lastname` | String | ❌ No | - | User's last name |
| `email` | String | ✅ Yes | Valid email format, unique | User's email address (must be unique in database) |
| `password` | String | ✅ Yes | Min 6 characters | User's account password (will be hashed with bcrypt) |

---

### Request Example

```bash
curl -X POST http://localhost:3000/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullname": {
      "firstname": "John",
    },
    "email": "john.doe@example.com",
    "password": "password123"
  }'
```

---

### Response

#### Success Response (201 Created)

**Status Code:** `201`

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "fullname": {
      "firstname": "John",
      "lastname": "Doe"
    },
    "email": "john.doe@example.com",
    "socketId": null,
    "__v": 0
  }
}
```

---

#### Error Responses

##### 1. Validation Error (400 Bad Request)

**Status Code:** `400`

**Scenario:** When validation fails (invalid email, short password, etc.)

**Response Body:**
```json
{
  "errors": [
    {
      "param": "email",
      "msg": "Invalid email",
      "value": "invalid-email"
    },
    {
      "param": "fullname.firstname",
      "msg": "Minimum length standard violated.",
      "value": "Jo"
    },
    {
      "param": "password",
      "value": "123"
    }
  ]
}
```

##### 2. Validation Errors - Specific Cases

|---------------|-------|-----|
| `Invalid email` | Email is not in valid format | Provide a valid email address (e.g., user@example.com) |
| `Minimum length standard violated.` | First name is less than 3 characters | Ensure firstname has at least 3 characters |
| `Cryptographic security requirements dictate min 6 lengths.` | Password is less than 6 characters | Use a password with minimum 6 characters |

##### 3. Missing Required Fields (500 Internal Server Error)

**Status Code:** `500`


**Response Body:**
```json


**Scenario:** Email already exists in the database

**Response Body:**
```json
{
  "error": "Email already in use"
}
```

---

### Status Codes Reference

| Status Code | Meaning | Scenario |
|-------------|---------|----------|
| `201` | Created | User successfully registered, token generated |
| `400` | Bad Request | Validation failed (invalid email, short password, etc.) |
| `500` | Internal Server Error | Missing required fields, database error, or other server-side issues |

---

### Security Features

1. **Password Hashing:** Passwords are hashed using **bcrypt** with salt rounds of 10 before storing in the database
2. **JWT Token:** Authentication token is generated using JWT and can be used for subsequent authenticated requests
3. **Email Validation:** Email format is validated and must be unique in the system
4. **Password Security:** Minimum 6 characters required for password strength

---

### Notes

- The password is never returned in the response
- The JWT token should be stored on the client and included in the `Authorization` header for future authenticated requests
- First name (`firstname`) is required and must have at least 3 characters
- Last name (`lastname`) is optional
- Email must be unique; attempting to register with an existing email will result in an error

---

### Example Response (Visual Guide)

![API Response Example](../images/api-response-example.png)

---

### Example Usage

#### Using JavaScript (Fetch API)

```javascript
const registerUser = async () => {
  try {
    const response = await fetch('/users/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fullname: {
          firstname: 'John',
          lastname: 'Doe'
        },
        email: 'john.doe@example.com',
        password: 'password123'
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('Registration successful!');
      console.log('Token:', data.token);
      localStorage.setItem('token', data.token);
    } else {
      console.log('Registration failed:', data.errors);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### Using Postman

1. Set request method to **POST**
2. Enter URL: `http://localhost:3000/users/register`
3. Go to **Body** tab, select **raw** and **JSON**
4. Paste the request body example
5. Click **Send**

---
## 2. User Login Endpoint

#### **POST** `/users/login`

---

### Description
This endpoint allows registered users to log in to the UBER application. It validates the provided credentials against the database, verifies the password using bcrypt, and returns a JWT authentication token along with user information if authentication is successful.

---

### Request Method
- **HTTP Method:** `POST`
- **Base URL:** `/users`
- **Endpoint:** `/login`
- **Full URL:** `POST /users/login`

---

### Request Headers
```
Content-Type: application/json
```

---

### Request Body

The request body must be sent as **JSON** with the following structure:

```json
{
  "email": "string (required, valid email format)",
  "password": "string (required, minimum 6 characters)"
}
```

#### Field Requirements

| Field | Type | Required | Validation Rules | Description |
|-------|------|----------|------------------|-------------|
| `email` | String | ✅ Yes | Valid email format | User's registered email address |
| `password` | String | ✅ Yes | Min 6 characters | User's account password |

---

### Request Example

```bash
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "password123"
  }'
```

---

### Response

#### Success Response (200 OK)

**Status Code:** `200`

**Response Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "fullname": {
      "firstname": "John",
      "lastname": "Doe"
    },
    "email": "john.doe@example.com",
    "socketId": null,
    "__v": 0
  }
}
```

---

#### Error Responses

##### 1. Validation Error (400 Bad Request)

**Status Code:** `400`

**Scenario:** When validation fails (invalid email, short password, etc.)

**Response Body:**
```json
{
  "errors": [
      "param": "email",
      "msg": "Invalid email",
      "value": "invalid-email"
    },
    {
      "param": "password",
      "msg": "Cryptographic security requirements dictate min 6 lengths.",
      "value": "123"
    }
  ]
}
```

##### 2. Validation Errors - Specific Cases

| Error Message | Cause | Fix |
|---------------|-------|-----|
| `Invalid email` | Email is not in valid format | Provide a valid email address (e.g., user@example.com) |
| `Cryptographic security requirements dictate min 6 lengths.` | Password is less than 6 characters | Use a password with minimum 6 characters |

##### 3. Invalid Credentials (401 Unauthorized)

**Status Code:** `401`

**Scenario:** Email not found or password is incorrect

**Response Body:**
```json
{
  "error": "Invalid email or password"
}
```

##### 4. Missing Required Fields (400 Bad Request)

**Status Code:** `400`

**Scenario:** Email or password field is missing from the request

**Response Body:**
```json
{
  "error": "Email and password are required"
}
```

---

### Status Codes Reference

| Status Code | Meaning | Scenario |
|-------------|---------|----------|
| `200` | OK | User successfully authenticated, token generated |
| `400` | Bad Request | Validation failed (invalid email, short password, missing fields) |
| `401` | Unauthorized | Invalid credentials (email not found or password incorrect) |

---

### Security Features

1. **Password Verification:** Passwords are verified using **bcrypt** to ensure secure authentication
2. **JWT Token:** Authentication token is generated using JWT and can be used for subsequent authenticated requests
3. **Email Validation:** Email format is validated before authentication attempt
4. **Password Security:** Minimum 6 characters required for password validation
5. **Secure Authentication:** Credentials are verified against stored hashed passwords, never stored in plaintext

---

### Notes

- The password is never returned in the response
- The JWT token should be stored on the client and included in the `Authorization` header for future authenticated requests
- Both email and password are required for login
- Login will fail if the email does not exist in the database or if the password does not match
- The login endpoint does not create new users; use `/users/register` for user registration

---

### Example Usage

#### Using JavaScript (Fetch API)

```javascript
const loginUser = async () => {
  try {
    const response = await fetch('/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'john.doe@example.com',
        password: 'password123'
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('Login successful!');
      console.log('Token:', data.token);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    } else {
      console.log('Login failed:', data.error || data.errors);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### Using Postman

1. Set request method to **POST**
2. Enter URL: `http://localhost:3000/users/login`
3. Go to **Body** tab, select **raw** and **JSON**
4. Paste the request body example with valid credentials
5. Click **Send**

---

## 3. User Profile Endpoint

#### **GET** `/users/profile`

---

### Description
This endpoint retrieves the current authenticated user's profile information. It requires a valid JWT token in the `Authorization` header or cookies and returns the user's details.

---

### Request Method
- **HTTP Method:** `GET`
- **Base URL:** `/users`
- **Endpoint:** `/profile`
- **Full URL:** `GET /users/profile`

---

### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
```
or the token can be sent via cookies automatically.

---

### Request Body
No request body required.

---

### Request Example

```bash
curl -X GET http://localhost:3000/users/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Response

#### Success Response (200 OK)

**Status Code:** `200`

**Response Body:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "fullname": {
    "firstname": "John",
    "lastname": "Doe"
  },
  "email": "john.doe@example.com",
  "socketId": null,
  "__v": 0
}
```

---

#### Error Responses

##### 1. Missing Authentication Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** No valid JWT token provided in Authorization header or cookies

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

##### 2. Invalid Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** Token is expired, malformed, or invalid

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

---

### Status Codes Reference

| Status Code | Meaning | Scenario |
|-------------|---------|----------|
| `200` | OK | Profile successfully retrieved |
| `401` | Unauthorized | Missing, invalid, or expired authentication token |

---

### Security Features

1. **Authentication Required:** This endpoint requires a valid JWT token for access
2. **Token Verification:** Token is verified before returning user data
3. **User Isolation:** Users can only access their own profile

---

### Notes

- Authentication token must be included in the `Authorization` header as `Bearer <token>` or via cookies
- The endpoint returns the authenticated user's complete profile information
- This endpoint does not modify any data; it is read-only

---

### Example Usage

#### Using JavaScript (Fetch API)

```javascript
const getUserProfile = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch('/users/profile', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('Profile retrieved successfully!');
      console.log('User:', data);
    } else {
      console.log('Failed to retrieve profile:', data.message);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### Using Postman

1. Set request method to **GET**
2. Enter URL: `http://localhost:3000/users/profile`
3. Go to **Headers** tab
4. Add header: `Authorization: Bearer <your_jwt_token>`
5. Click **Send**

---

## 4. User Logout Endpoint

#### **GET** `/users/logout`

---

### Description
This endpoint logs out the current authenticated user by clearing their authentication token and blacklisting it to prevent reuse. It requires a valid JWT token.

---

### Request Method
- **HTTP Method:** `GET`
- **Base URL:** `/users`
- **Endpoint:** `/logout`
- **Full URL:** `GET /users/logout`

---

### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
```
or the token can be sent via cookies automatically.

---

### Request Body
No request body required.

---

### Request Example

```bash
curl -X GET http://localhost:3000/users/logout \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Response

#### Success Response (200 OK)

**Status Code:** `200`

**Response Body:**
```json
{
  "message": "Logged out"
}
```

---

#### Error Responses

##### 1. Missing Authentication Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** No valid JWT token provided in Authorization header or cookies

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

##### 2. Invalid Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** Token is expired, malformed, or invalid

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

---

### Status Codes Reference

| Status Code | Meaning | Scenario |
|-------------|---------|----------|
| `200` | OK | User successfully logged out |
| `401` | Unauthorized | Missing, invalid, or expired authentication token |

---

### Security Features

1. **Authentication Required:** This endpoint requires a valid JWT token for access
2. **Token Blacklisting:** Logged-out tokens are blacklisted to prevent reuse
3. **Cookie Clearing:** Authentication cookies are cleared on the client side
4. **Session Invalidation:** Token becomes invalid for future authenticated requests

---

### Notes

- Authentication token must be included in the `Authorization` header as `Bearer <token>` or via cookies
- After logout, the token is blacklisted and cannot be used for future requests
- The `token` cookie is cleared automatically
- Subsequent requests with the blacklisted token will be rejected with a 401 Unauthorized response

---

### Example Usage

#### Using JavaScript (Fetch API)

```javascript
const logoutUser = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch('/users/logout', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('Logout successful!');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect to login page
      window.location.href = '/login';
    } else {
      console.log('Logout failed:', data.message);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### Using Postman

1. Set request method to **GET**
2. Enter URL: `http://localhost:3000/users/logout`
3. Go to **Headers** tab
4. Add header: `Authorization: Bearer <your_jwt_token>`
5. Click **Send**
6. You will receive a success message confirming logout

---

## 5. Captain Registration Endpoint

#### **POST** `/captains/register`

---

### Description
This endpoint allows captains to register a new account in the UBER application. It validates the provided credentials and vehicle information, hashes the password using bcrypt, creates a new captain in the database, and returns a JWT authentication token along with captain information.

---

### Request Method
- **HTTP Method:** `POST`
- **Base URL:** `/captains`
- **Endpoint:** `/register`
- **Full URL:** `POST /captains/register`

---

### Request Headers
```
Content-Type: application/json
```

---

### Request Body

The request body must be sent as **JSON** with the following structure:

```json
{
  "fullname": {
    "firstname": "string (required, minimum 3 characters)",
    "lastname": "string (optional, minimum 3 characters if provided)"
  },
  "email": "string (required, valid email format, unique)",
  "password": "string (required, minimum 6 characters)",
  "vehicle": {
    "color": "string (required, minimum 3 characters)",
    "plate": "string (required, minimum 3 characters)",
    "capacity": "number (required, minimum 1)",
    "vehicleType": "string (required, must be 'car', 'motorcycle', or 'auto')"
  }
}
```

#### Field Requirements

| Field | Type | Required | Validation Rules | Description |
|-------|------|----------|------------------|-------------|
| `fullname.firstname` | String | ✅ Yes | Min 3 characters | Captain's first name |
| `fullname.lastname` | String | ❌ No | Min 3 characters if provided | Captain's last name |
| `email` | String | ✅ Yes | Valid email format, unique | Captain's email address (must be unique in database) |
| `password` | String | ✅ Yes | Min 6 characters | Captain's account password (will be hashed with bcrypt) |
| `vehicle.color` | String | ✅ Yes | Min 3 characters | Vehicle color |
| `vehicle.plate` | String | ✅ Yes | Min 3 characters | Vehicle license plate |
| `vehicle.capacity` | Number | ✅ Yes | Min 1 | Number of passengers the vehicle can accommodate |
| `vehicle.vehicleType` | String | ✅ Yes | Must be 'car', 'motorcycle', or 'auto' | Type of vehicle |

---

### Request Example

```bash
curl -X POST http://localhost:3000/captains/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullname": {
      "firstname": "Rajesh",
      "lastname": "Kumar"
    },
    "email": "rajesh.kumar@example.com",
    "password": "securepass123",
    "vehicle": {
      "color": "White",
      "plate": "MH-01-AB-1234",
      "capacity": 4,
      "vehicleType": "car"
    }
  }'
```

---

### Response

#### Success Response (201 Created)

**Status Code:** `201`

**Response Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "captain": {
    "_id": "507f1f77bcf86cd799439011",
    "fullname": {
      "firstname": "Rajesh",
      "lastname": "Kumar"
    },
    "email": "rajesh.kumar@example.com",
    "socketId": null,
    "status": "inactive",
    "vehicle": {
      "color": "White",
      "plate": "MH-01-AB-1234",
      "capacity": 4,
      "vehicleType": "car"
    },
    "location": {
      "lat": null,
      "lng": null
    },
    "__v": 0
  }
}
```

---

#### Error Responses

##### 1. Validation Error (400 Bad Request)

**Status Code:** `400`

**Scenario:** When validation fails (invalid email, short password, invalid vehicle type, etc.)

**Response Body:**
```json
{
  "errors": [
    {
      "param": "email",
      "msg": "Please enter a valid email",
      "value": "invalid-email"
    },
    {
      "param": "fullname.firstname",
      "msg": "Firstname must be at least 3 characters long",
      "value": "Jo"
    },
    {
      "param": "password",
      "msg": "Password must be at least 6 characters long",
      "value": "123"
    },
    {
      "param": "vehicle.vehicleType",
      "msg": "Vehicle type must be car, motorcycle or auto",
      "value": "truck"
    }
  ]
}
```

##### 2. Validation Errors - Specific Cases

| Error Message | Cause | Fix |
|---------------|-------|-----|
| `Please enter a valid email` | Email is not in valid format | Provide a valid email address (e.g., captain@example.com) |
| `Firstname must be at least 3 characters long` | First name is less than 3 characters | Ensure firstname has at least 3 characters |
| `Lastname must be at least 3 characters long` | Last name is less than 3 characters (if provided) | Ensure lastname has at least 3 characters |
| `Password must be at least 6 characters long` | Password is less than 6 characters | Use a password with minimum 6 characters |
| `Color must be at least 3 characters long` | Vehicle color is less than 3 characters | Provide a color with at least 3 characters |
| `Plate must be at least 3 characters long` | License plate is less than 3 characters | Provide a plate number with at least 3 characters |
| `Capacity must be at least 1` | Vehicle capacity is less than 1 | Set capacity to a minimum of 1 passenger |
| `Vehicle type must be car, motorcycle or auto` | Invalid vehicle type provided | Use one of: 'car', 'motorcycle', or 'auto' |

##### 3. Duplicate Email (400 Bad Request)

**Status Code:** `400`

**Scenario:** Email already exists in the database

**Response Body:**
```json
{
  "message": "Captain already exists"
}
```

##### 4. Missing Required Fields (500 Internal Server Error)

**Status Code:** `500`

**Scenario:** If any required field (firstname, email, password, vehicle details) is missing during captain creation

**Response Body:**
```json
{
  "error": "All fields are required"
}
```

---

### Status Codes Reference

| Status Code | Meaning | Scenario |
|-------------|---------|----------|
| `201` | Created | Captain successfully registered, token generated |
| `400` | Bad Request | Validation failed, duplicate email, or invalid data |
| `500` | Internal Server Error | Missing required fields, database error, or other server-side issues |

---

### Security Features

1. **Password Hashing:** Passwords are hashed using **bcrypt** with salt rounds of 10 before storing in the database
2. **JWT Token:** Authentication token is generated using JWT with 24-hour expiration and can be used for subsequent authenticated requests
3. **Email Validation:** Email format is validated and must be unique in the system
4. **Password Security:** Minimum 6 characters required for password strength
5. **Vehicle Type Validation:** Only predefined vehicle types ('car', 'motorcycle', 'auto') are allowed

---

### Notes

- The password is never returned in the response (marked as `select: false` in the schema for security)
- The JWT token should be stored on the client and included in the `Authorization` header for future authenticated requests
- First name (`firstname`) is required and must have at least 3 characters
- Last name (`lastname`) is optional but must have at least 3 characters if provided
- Email must be unique; attempting to register with an existing email will result in an error
- All vehicle details (color, plate, capacity, vehicleType) are required
- The initial status of a captain is set to `inactive` by default
- The location is initially set to null and can be updated later

---

### Example Usage

#### Using JavaScript (Fetch API)

```javascript
const registerCaptain = async () => {
  try {
    const response = await fetch('/captains/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fullname: {
          firstname: 'Rajesh',
          lastname: 'Kumar'
        },
        email: 'rajesh.kumar@example.com',
        password: 'securepass123',
        vehicle: {
          color: 'White',
          plate: 'MH-01-AB-1234',
          capacity: 4,
          vehicleType: 'car'
        }
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('Captain registration successful!');
      console.log('Token:', data.token);
      localStorage.setItem('token', data.token);
      localStorage.setItem('captain', JSON.stringify(data.captain));
    } else {
      console.log('Registration failed:', data.message || data.errors);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### Using Postman

1. Set request method to **POST**
2. Enter URL: `http://localhost:3000/captains/register`
3. Go to **Body** tab, select **raw** and **JSON**
4. Paste the request body example
5. Click **Send**

---

## 6. Captain Login Endpoint

#### **POST** `/captains/login`

---

### Description
This endpoint allows captains to log in to the UBER application. It validates the provided credentials against stored data, compares the hashed password using bcrypt, and returns a JWT authentication token along with captain information. The token is also stored as a secure cookie for session management.

---

### Request Method
- **HTTP Method:** `POST`
- **Base URL:** `/captains`
- **Endpoint:** `/login`
- **Full URL:** `POST /captains/login`

---

### Request Headers
```
Content-Type: application/json
```

---

### Request Body

The request body must be sent as **JSON** with the following structure:

```json
{
  "email": "string (required, valid email format)",
  "password": "string (required, minimum 6 characters)"
}
```

#### Field Requirements

| Field | Type | Required | Validation Rules | Description |
|-------|------|----------|------------------|-------------|
| `email` | String | ✅ Yes | Valid email format | Captain's registered email address |
| `password` | String | ✅ Yes | Min 6 characters | Captain's account password (must match hashed password in database) |

---

### Request Example

```bash
curl -X POST http://localhost:3000/captains/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "rajesh.kumar@example.com",
    "password": "securepass123"
  }'
```

---

### Response

#### Success Response (200 OK)

**Status Code:** `200`

**Response Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NzAwMDAwMDAwMDAwMDAwMDAwMDAwMDEiLCJpYXQiOjE3MjQ1MDk0MzUsImV4cCI6MTcyNDU5NTgzNX0...",
  "captain": {
    "_id": "670000000000000000000001",
    "fullname": {
      "firstname": "Rajesh",
      "lastname": "Kumar"
    },
    "email": "rajesh.kumar@example.com",
    "vehicle": {
      "color": "White",
      "plate": "MH-01-AB-1234",
      "capacity": 4,
      "vehicleType": "car"
    },
    "status": "inactive",
    "location": null,
    "__v": 0
  }
}
```

---

#### Error Responses

##### 1. Validation Error (400 Bad Request)

**Status Code:** `400`

**Scenario:** When validation fails (invalid email format or password less than 6 characters)

**Response Body:**
```json
{
  "errors": [
    {
      "param": "email",
      "msg": "Invalid email",
      "value": "invalid-email"
    }
  ]
}
```

##### 2. Validation Errors - Specific Cases

| Error Message | Cause | Fix |
|---------------|-------|-----|
| `Invalid email` | Email is not in valid format | Provide a valid email address |
| `Cryptographic security requirements dictate min 6 lengths.` | Password is less than 6 characters | Use a password with minimum 6 characters |

##### 3. Invalid Credentials (401 Unauthorized)

**Status Code:** `401`

**Scenario:** Email not found in database or password does not match

**Response Body:**
```json
{
  "message": "Invalid Email or Password"
}
```

##### 4. Missing Required Fields (400 Bad Request)

**Status Code:** `400`

**Scenario:** Email or password is not provided in the request body

**Response Body:**
```json
{
  "errors": [
    {
      "param": "email",
      "msg": "Invalid email",
      "value": ""
    },
    {
      "param": "password",
      "msg": "Cryptographic security requirements dictate min 6 lengths.",
      "value": ""
    }
  ]
}
```

---

### Status Codes Reference

| Status Code | Meaning | Scenario |
|-------------|---------|----------|
| `200` | OK | Captain successfully logged in, token generated |
| `400` | Bad Request | Validation failed or missing required fields |
| `401` | Unauthorized | Invalid email or password |

---

### Security Features

1. **Password Comparison:** Passwords are compared using bcrypt with the hashed password stored in the database
2. **JWT Token:** Authentication token is generated using JWT with 24-hour expiration
3. **Secure Cookie:** Token is also stored as a secure cookie (`token`) for automatic inclusion in subsequent requests
4. **Email Validation:** Email format is validated before checking credentials
5. **Generic Error Messages:** Returns generic "Invalid Email or Password" to prevent email enumeration attacks

---

### Notes

- Both email and password are required for login
- The login endpoint does not create new captains; use `/captains/register` for captain registration
- If credentials are valid, the token is automatically set as a cookie and should be included in subsequent authenticated requests
- Token expiration is set to 24 hours from the time of login
- The password is never returned in the response for security reasons

---

### Example Usage

#### Using JavaScript (Fetch API)

```javascript
const loginCaptain = async () => {
  try {
    const response = await fetch('/captains/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'rajesh.kumar@example.com',
        password: 'securepass123'
      })
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('Captain login successful!');
      console.log('Token:', data.token);
      localStorage.setItem('captainToken', data.token);
      localStorage.setItem('captain', JSON.stringify(data.captain));
      // Navigate to dashboard
    } else {
      console.log('Login failed:', data.message || data.errors);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### Using Postman

1. Set request method to **POST**
2. Enter URL: `http://localhost:3000/captains/login`
3. Go to **Headers** tab and ensure `Content-Type: application/json`
4. Go to **Body** tab, select **raw** and **JSON**
5. Paste the request body example
6. Click **Send**

---

## 7. Captain Profile Endpoint

#### **GET** `/captains/profile`

---

### Description
This endpoint retrieves the complete profile information of the authenticated captain. It requires a valid JWT token for authentication and returns the captain's full details including personal information and vehicle details.

---

### Request Method
- **HTTP Method:** `GET`
- **Base URL:** `/captains`
- **Endpoint:** `/profile`
- **Full URL:** `GET /captains/profile`

---

### Request Headers
```
Content-Type: application/json
Authorization: Bearer <jwt_token>
```

OR (if token is stored as cookie):
```
Content-Type: application/json
Cookie: token=<jwt_token>
```

---

### Authentication Required
✅ **Yes** - This endpoint requires authentication via JWT token. The token can be provided either:
1. In the `Authorization` header as `Bearer <token>`
2. As a `token` cookie

---

### Request Body
No request body is required for this endpoint.

---

### Request Example

```bash
curl -X GET http://localhost:3000/captains/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

OR using cookies:

```bash
curl -X GET http://localhost:3000/captains/profile \
  -H "Content-Type: application/json" \
  -b "token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Response

#### Success Response (200 OK)

**Status Code:** `200`

**Response Body:**
```json
{
  "_id": "670000000000000000000001",
  "fullname": {
    "firstname": "Rajesh",
    "lastname": "Kumar"
  },
  "email": "rajesh.kumar@example.com",
  "vehicle": {
    "color": "White",
    "plate": "MH-01-AB-1234",
    "capacity": 4,
    "vehicleType": "car"
  },
  "status": "inactive",
  "location": null,
  "__v": 0
}
```

---

#### Error Responses

##### 1. Missing Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** No token provided in Authorization header or cookies

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

##### 2. Invalid Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** Token is malformed, expired, or invalid

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

##### 3. Blacklisted Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** Token has been blacklisted (captain logged out)

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

##### 4. Captain Not Found (401 Unauthorized)

**Status Code:** `401`

**Scenario:** Captain ID from token does not exist in database

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

---

### Status Codes Reference

| Status Code | Meaning | Scenario |
|-------------|---------|----------|
| `200` | OK | Profile retrieved successfully |
| `401` | Unauthorized | Missing token, invalid token, expired token, or captain not found |

---

### Security Features

1. **JWT Verification:** Token is verified using the JWT_SECRET environment variable
2. **Token Blacklist Check:** Verifies token is not in the blacklist (not previously logged out)
3. **Database Validation:** Captain ID is validated against the database
4. **No Sensitive Data Leak:** Only authorized captain data is returned

---

### Notes

- This endpoint is protected and requires authentication
- Token can be provided in either Authorization header (preferred) or as a cookie
- The response returns all captain information except the password
- Status field indicates captain availability: `inactive` or `active`
- Location will be null if the captain has not started a ride

---

### Example Usage

#### Using JavaScript (Fetch API)

```javascript
const getCaptainProfile = async () => {
  try {
    const token = localStorage.getItem('captainToken');
    
    const response = await fetch('/captains/profile', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('Captain profile retrieved:', data);
      // Display captain information on dashboard
    } else {
      console.log('Failed to retrieve profile:', data.message);
      // Redirect to login if unauthorized
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### Using Postman

1. Set request method to **GET**
2. Enter URL: `http://localhost:3000/captains/profile`
3. Go to **Headers** tab
4. Add header: `Authorization` with value `Bearer <your_jwt_token>`
5. Click **Send**

---

## 8. Captain Logout Endpoint

#### **GET** `/captains/logout`

---

### Description
This endpoint logs out the authenticated captain by adding their JWT token to a blacklist, preventing further use of that token. The session cookie is also cleared on the client side. This is a secure logout mechanism that invalidates the current session.

---

### Request Method
- **HTTP Method:** `GET`
- **Base URL:** `/captains`
- **Endpoint:** `/logout`
- **Full URL:** `GET /captains/logout`

---

### Request Headers
```
Content-Type: application/json
Authorization: Bearer <jwt_token>
```

OR (if token is stored as cookie):
```
Content-Type: application/json
Cookie: token=<jwt_token>
```

---

### Authentication Required
✅ **Yes** - This endpoint requires authentication via JWT token. The token can be provided either:
1. In the `Authorization` header as `Bearer <token>`
2. As a `token` cookie

---

### Request Body
No request body is required for this endpoint.

---

### Request Example

```bash
curl -X GET http://localhost:3000/captains/logout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

OR using cookies:

```bash
curl -X GET http://localhost:3000/captains/logout \
  -H "Content-Type: application/json" \
  -b "token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Response

#### Success Response (200 OK)

**Status Code:** `200`

**Response Body:**
```json
{
  "message": "Logged out"
}
```

---

#### Error Responses

##### 1. Missing Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** No token provided in Authorization header or cookies

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

##### 2. Invalid Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** Token is malformed, expired, or invalid

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

##### 3. Blacklisted Token (401 Unauthorized)

**Status Code:** `401`

**Scenario:** Token has already been blacklisted (captain already logged out)

**Response Body:**
```json
{
  "message": "Unauthorized"
}
```

---

### Status Codes Reference

| Status Code | Meaning | Scenario |
|-------------|---------|----------|
| `200` | OK | Captain successfully logged out, token blacklisted |
| `401` | Unauthorized | Missing token, invalid token, or already blacklisted |

---

### Security Features

1. **Token Blacklist:** Token is added to blacklist collection to prevent reuse
2. **Cookie Clearing:** Session cookie is cleared on the client side
3. **Permanent Invalidation:** Tokens cannot be reused after logout, even if valid before
4. **JWT Verification:** Token is verified before adding to blacklist
5. **Session Termination:** Immediate session termination for enhanced security

---

### Notes

- This endpoint invalidates the current session immediately
- The captain must log in again to continue using the application
- Token is added to the blacklist and cannot be reused
- All subsequent requests with the same token will be rejected with 401 Unauthorized
- Captain should clear the token from client-side storage (localStorage, sessionStorage)
- The `token` cookie is automatically cleared on the server side

---

### Example Usage

#### Using JavaScript (Fetch API)

```javascript
const logoutCaptain = async () => {
  try {
    const token = localStorage.getItem('captainToken');
    
    const response = await fetch('/captains/logout', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('Captain logged out successfully');
      // Clear client-side storage
      localStorage.removeItem('captainToken');
      localStorage.removeItem('captain');
      // Redirect to login page
      window.location.href = '/login';
    } else {
      console.log('Logout failed:', data.message);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### Using Postman

1. Set request method to **GET**
2. Enter URL: `http://localhost:3000/captains/logout`
3. Go to **Headers** tab
4. Add header: `Authorization` with value `Bearer <your_jwt_token>`
5. Click **Send**
6. Verify response contains `"message": "Logged out"`

---

## 9. Maps Endpoints

All maps endpoints require:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Get Coordinates

#### **GET** `/maps/get-coordinates?address=<address>`

Returns the latitude and longitude for an address.

```bash
curl "http://localhost:3000/maps/get-coordinates?address=Bengaluru" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

Response:

```json
{
  "lat": 12.9716,
  "lng": 77.5946
}
```

### Get Distance and Time

#### **GET** `/maps/get-distance-time?origin=<origin>&destination=<destination>`

Returns route distance and estimated travel time.

```bash
curl "http://localhost:3000/maps/get-distance-time?origin=Bengaluru&destination=Mysuru" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

Response:

```json
{
  "distance": 143.5,
  "duration": 180.25,
  "durationText": "3 hr 0 min"
}
```

### Get Address Suggestions

#### **GET** `/maps/get-suggestions?input=<text>`

Returns up to five address suggestions. The current service uses OpenStreetMap Nominatim.

```bash
curl "http://localhost:3000/maps/get-suggestions?input=airport" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

Each suggestion contains fields such as `place_id`, `display_name`, `lat`, and `lon`.

---

## 10. Ride Endpoints

Ride endpoints require a logged-in user token.

### Get Fare

#### **GET** `/rides/get-fare?pickup=<pickup>&destination=<destination>`

Returns fare estimates for each vehicle type. This endpoint exposes only fare values to the client.

```bash
curl "http://localhost:3000/rides/get-fare?pickup=Bengaluru&destination=Mysuru" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

Response:

```json
{
  "auto": 125.5,
  "car": 210.75,
  "motorcycle": 95.25
}
```

### Create Ride

#### **POST** `/rides/create`

Creates a ride for the authenticated user. The client sends only pickup, destination, and vehicle type. The backend calculates distance and duration internally while creating the ride because those fields are required in the ride model.

Headers:

```http
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```

Body:

```json
{
  "pickup": "Bengaluru, Karnataka",
  "destination": "Mysuru, Karnataka",
  "vehicleType": "car"
}
```

`vehicleType` must be `auto`, `car`, or `motorcycle`.

Do not include `distance`, `duration`, or `fare` in this request body. The server derives them from the pickup, destination, and selected vehicle type.

Ride statuses are:

```text
pending, accepted, ongoing, completed, cancelled
```

---

## 11. Environment Configuration

Create `BACKEND/.env` with:

```env
PORT=3000
DB_CONNECT=mongodb://127.0.0.1:27017/uber-app
JWT_SECRET=your_jwt_secret
GOOGLE_MAPS_API=your_google_maps_api_key
```

Run the backend with:

```bash
npm install
npm start
```

For development:

```bash
npm run dev
```

> Note: `server.js` currently reads `process.env.port` instead of `process.env.PORT`, so it defaults to port `3000` unless the code is corrected.
