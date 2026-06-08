# UBER APP - Backend API Documentation

## Endpoints

### 1. User Registration Endpoint

#### **POST** `/users/register`

---

### Description
This endpoint allows users to register a new account in the UBER application. It validates the provided credentials, hashes the password using bcrypt, creates a new user in the database, and returns a JWT authentication token along with user information.

---

### Request Method
- **HTTP Method:** `POST`
- **Base URL:** `/users`
- **Endpoint:** `/register`
- **Full URL:** `POST /users/register`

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
    "lastname": "string (optional)"
  },
  "email": "string (required, valid email format)",
  "password": "string (required, minimum 6 characters)"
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
      "lastname": "Doe"
    },
    "email": "john.doe@example.com",
    "password": "password123"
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
| `Minimum length standard violated.` | First name is less than 3 characters | Ensure firstname has at least 3 characters |
| `Cryptographic security requirements dictate min 6 lengths.` | Password is less than 6 characters | Use a password with minimum 6 characters |

##### 3. Missing Required Fields (500 Internal Server Error)

**Status Code:** `500`

**Scenario:** If firstname, email, or password is missing during user creation

**Response Body:**
```json
{
  "error": "All fields are required"
}
```

##### 4. Duplicate Email (400/500 depending on implementation)

**Status Code:** `400` or `500`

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
    {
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
