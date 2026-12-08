# MediSlot – Clinic Appointment Booking System

MediSlot is a full-stack web application designed to simplify clinic appointment booking and management. Patients can register, log in, view available doctors, book appointments, and track their appointment status. Doctors can manage their availability and update patient visit statuses.

The application is built using React (Vite), Node.js, Express.js, and MongoDB with Mongoose.

---

## Tech Stack

### Frontend
- React.js (Vite)
- React Router DOM
- Context API for global authentication state
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- node-cache
- Node.js EventEmitter

---

## Project Structure

```text
MediSlot/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   └── DoctorPanel.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── .env
│
├── backend/
│   ├── config/db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── controllers/
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── .env
│   ├── .env.example
│   └── server.js
│
├── README.md
└── [RollNo]_SetB_Report.pdf
```

---

## Features

### 1. Authentication and Authorization
- Patient registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access for patients and doctors.
- Protected frontend and backend routes.

### 2. Appointment Management
- View available doctors and consultation fees.
- Book appointments with doctors.
- Choose date, time slot, and visit type.
- View personal appointment history.
- Cancel booked appointments.
- Doctors can update appointment statuses.

### 3. Appointment Fee Calculation

The consultation fee is calculated according to the selected visit type.

| Visit Type | Fee |
|---|---|
| In-person | 100% of consultation fee |
| Video | 80% of consultation fee |

Example: If the doctor's consultation fee is ₹500, the video consultation fee is ₹400.

### 4. Appointment Status

Appointments follow the following status sequence:

1. Booked
2. Checked-in
3. In-consultation
4. Completed
5. Cancelled

### 5. Performance Optimization
- Lazy loading of DoctorPanel using React.lazy and Suspense.
- In-memory caching using node-cache.
- Cache expiration after 60 seconds.
- Cache invalidation when doctor availability changes.
- Asynchronous appointment reminders using Node.js EventEmitter.

---

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB Community Server or MongoDB Atlas
- Git

### Step 1: Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd MediSlot
```

### Step 2: Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
node server.js
```

Or:

```bash
npm start
```

Backend URL:

```text
http://localhost:5000
```

### Step 3: Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## MongoDB Setup

1. Install MongoDB or create a MongoDB Atlas cluster.
2. Create a database named `MediSlot`.
3. Configure the MongoDB connection string in the backend `.env` file.
4. Create the following collections using Mongoose:

| Collection | Description |
|---|---|
| User | Stores patient, doctor, and admin details |
| Doctor | Stores doctor information and availability |
| Appointment | Stores appointment and visit details |

5. Seed at least three doctors, including one unavailable doctor.
6. Create a doctor account with the doctor role directly in MongoDB.

---

## API Endpoints

Base URL:

```text
/api/v1
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Register a patient |
| POST | /auth/login | Login and generate JWT |

### Doctor APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /doctors | Get all doctors |
| PATCH | /doctors/:id | Update doctor availability |

### Appointment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /appointments | Book an appointment |
| GET | /appointments/my | Get patient's appointments |
| PATCH | /appointments/:id/cancel | Cancel an appointment |
| PATCH | /appointments/:id/status | Update appointment status |

Total REST API endpoints: **8**

---

## Middleware

The backend uses custom middleware for security, validation, and request processing.

| Middleware | Purpose |
|---|---|
| requestLogger | Logs HTTP method, path, status code, and response time |
| authGuard | Verifies JWT authentication |
| authorize | Checks user roles |
| validateAppointment | Validates appointment booking data |

Additional error handling:
- 400 – Bad Request
- 401 – Unauthorized
- 403 – Forbidden
- 404 – Not Found
- 409 – Conflict
- 500 – Internal Server Error

---

## Task 2: Lazy Loading and Performance Analysis

DoctorPanel is loaded using React.lazy and Suspense.

This reduces the initial JavaScript bundle size by loading the doctor panel only when its route is accessed.

### Bundle Size Comparison

| Build | Main JS Bundle Size |
|---|---|
| Before Lazy Loading | [Enter measured size] |
| After Lazy Loading | [Enter measured size] |

**Observation:** Lazy loading reduces the initial JavaScript bundle size by separating the DoctorPanel code into an independent chunk.

---

## Task 3 Backend — Authoritative Setup and API Reference

### Backend Installation

```bash
cd backend
npm install
cp .env.example .env
```

Set `MONGO_URI` to a local MongoDB database or MongoDB Atlas connection and set `JWT_SECRET` to a long random value. Do not commit `.env`.

### Start MongoDB and the Backend

```bash
cd backend
npm run seed
npm start
```

The server runs at `http://localhost:5000`. The seed command creates three doctor accounts with password `Doctor123` and three matching Doctor records. Two doctors are available and one is unavailable.

From the repository root, the same backend can be started with:

```bash
npm run backend
```

### Authentication

Send protected requests using:

```http
Authorization: Bearer <JWT_TOKEN>
```

JWTs contain user ID and role and expire after one hour. Passwords are hashed with bcrypt. Registration ignores any submitted role and always creates a `patient` account.

### Complete API Reference

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Authorization | Request body / purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | `{ "name": "Aarav Patel", "email": "patient@test.com", "password": "Patient123" }` |
| POST | `/auth/login` | Public | `{ "email": "patient@test.com", "password": "Patient123" }` |
| GET | `/doctors` | Bearer token | No body; returns `{ "doctors": [...] }` |
| PATCH | `/doctors/:id` | Doctor token | `{ "isAvailable": false }` |
| POST | `/appointments` | Patient token | `{ "doctorId": "<id>", "date": "2026-12-10", "timeSlot": "09:00 AM", "visitType": "video" }` |
| GET | `/appointments/my` | Patient or doctor token | Patients receive their appointments; doctors receive appointments assigned to their profile |
| PATCH | `/appointments/:id/cancel` | Patient token | No body; owner may cancel only a `Booked` appointment |
| PATCH | `/appointments/:id/status` | Doctor token | `{ "status": "Checked-in" }` |

Example success responses:

```json
{
  "message": "Login successful",
  "token": "<jwt>",
  "user": { "name": "Aarav Patel", "email": "patient@test.com", "role": "patient" }
}
```

```json
{
  "message": "Appointment booked successfully",
  "appointmentNumber": "MS-20261208-A1B2C3",
  "appointment": {}
}
```

All frontend-compatible list responses use array data directly or the `doctors`/`appointments` properties. Appointment objects include `_id`, `appointmentNumber`, populated `doctorId`, `date`, `timeSlot`, `visitType`, `fee`, and `status`.

### Thunder Client Test Plan

1. Register a patient; expect `201`.
2. Log in; expect `200` and copy `token`.
3. GET `/doctors` with the patient token; expect `200`.
4. POST a valid appointment; expect `201`.
5. Repeat the identical appointment; expect `409`.
6. Repeat a protected request with a fake token; expect `401`.
7. Attempt to create an appointment using a doctor token; expect `403`.
8. POST an appointment with a missing `doctorId` or an invalid visit type; expect `400`.
9. Cancel the booked appointment with its owner patient token; expect `200`.
10. Log in as a seeded doctor; update its doctor's availability with `PATCH /doctors/:id`; expect `200`.
11. Create another appointment, then update it in sequence: `Checked-in` → `In-consultation` → `Completed`; expect `200` for each forward transition.
12. Attempt to skip a status or move it backward; expect `409`.

### Richardson Maturity Model

The API is **Level 2**: resources have distinct URLs and operations use appropriate HTTP verbs and status codes. It does not implement HATEOAS links, so it does not reach Level 3.

### Viva: Important Code

- `models/User.js`, `models/Doctor.js`, and `models/Appointment.js` define schema validation, references, timestamps, indexes, and enum constraints.
- `middleware/authGuard.js` verifies the bearer JWT and attaches `req.user`.
- `middleware/authorize.js` implements role checks for patient and doctor routes.
- `middleware/validateAppointment.js` validates required fields, date, and visit type before controller logic.
- `controllers/authController.js` hashes passwords with bcrypt and signs JWTs with a one-hour expiry.
- `controllers/appointmentController.js` prevents active duplicate slots, verifies doctor availability and slots, calculates video fees at 80%, generates unique IDs, and enforces ownership and forward status transitions.
- `server.js` contains CORS, JSON parsing, request logging, 404 handling, and a safe global error handler that never exposes stack traces or password hashes.

---

## Task 4: Mongoose Database Models and Validation

The backend uses the existing `users`, `doctors`, and `appointments` collections. It does not recreate or delete collections and it does not duplicate Mongoose models.

- `User`: required name, email, password, and role; lowercase/trimmed unique email; password minimum length; optional phone number matching `^\+?[0-9]{10,15}$`.
- `Doctor`: required name, specialization, and fee; consultation fee range `0–1000000`; availability fields; timestamps.
- `Appointment`: required `appointmentNo`/`appointmentNumber`, patient reference, doctor reference, UTC-midnight date, time slot, visit type, fee, and status; timestamps.

Required compound indexes:

```text
{ doctorId: 1, date: 1, timeSlot: 1 }
{ patientId: 1, date: -1 }
```

The first index is also partial and unique for active appointments, so cancelled appointments do not reserve a slot. Video appointments use 80% of the doctor's `consultationFee`. Existing records are preserved; `npm run ensure-task4` only initializes indexes and backfills the Task 4 `appointmentNo` field for existing appointments that lack it.

The existing database was inspected before changes. It contains at least three doctors and includes an unavailable doctor. No doctor records are created automatically by the Task 4 utility.

---

## Task 5: Caching and Performance Analysis

### 1. In-Memory Caching

`node-cache` caches `GET /api/v1/doctors` under the key `doctors:all` for 60 seconds.

- MISS: MongoDB is queried and the response header is `X-Cache: MISS`.
- HIT: the response is returned from memory and the header is `X-Cache: HIT`.
- Availability PATCH success calls `clearDoctorsCache()`, causing the next GET to be a MISS.
- A cache entry contains the complete doctor objects in a clone-safe NodeCache store.

To invalidate for testing, update a doctor with `PATCH /api/v1/doctors/:id`; then make the next doctor GET request.

### 2. Response Time Measurement

Use one cache-warming request or clear the cache by a doctor PATCH before each MISS test. The first cache-enabled request is MISS; subsequent immediate requests are HIT.

| Request | Test 1 | Test 2 | Test 3 | Average |
|---|---:|---:|---:|---:|
| MISS (MongoDB) | 19 ms | 26 ms | 16 ms | 20.33 ms |
| HIT (NodeCache) | 16 ms | 26 ms | 17 ms | 19.67 ms |

These timings were measured locally with HTTP requests. In this run, MISS averaged 20.33 ms and HIT averaged 19.67 ms; production results vary with network and MongoDB latency. Cache HIT avoids a database query.

A verified booking returned HTTP 201 in 12 ms. The `[REMINDER] start` log appeared at 09:41:51.301Z, and `[REMINDER] done` appeared at 09:41:53.308Z, confirming the API response is not delayed by the 2-second reminder.

### 3. Event-Driven Background Processing

A successful booking emits `appointment-booked` through the existing shared EventEmitter instance in `events/appointmentEvents.js`.

- `listeners/reminderListener.js` registers exactly once.
- The listener logs `[REMINDER] start` immediately.
- A 2-second timer simulates SMS processing.
- The listener logs `[REMINDER] done` after 2 seconds.
- Listener errors are caught and logged, not thrown to Express.
- The HTTP `201` response is sent immediately after the event is emitted; it does not await the timer.

---

## Scaling Analysis

Three backend instances would each own a separate `node-cache`, so availability updates or cache expiration on one instance can leave stale cache entries on the others; a shared Redis cache would provide consistent data and centralized invalidation. A local Node.js `EventEmitter` cannot deliver booking events to listeners in another process or instance, so Redis Pub/Sub or RabbitMQ should distribute reminder jobs and support durable retries. Simultaneous booking requests can otherwise pass the application-level check, but MongoDB's unique/partial slot index and atomic reservation operations prevent duplicate database records. Stateless instances, shared Redis and message queues, and database-level constraints provide a consistent horizontally scalable design.

---

## Environment Variables and Security

Never commit actual `.env` files to GitHub.

The backend `.env.example` should contain:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
```

The frontend `.env` should contain:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Add the following to `.gitignore`:

```gitignore
node_modules/
.env
dist/
```

---

## Testing

The application APIs can be tested using Postman or Thunder Client.

Important test cases:

- Patient registration and login.
- JWT authentication and protected routes.
- Successful appointment booking.
- Double-booking prevention (409 Conflict).
- Appointment cancellation.
- Doctor appointment status updates.
- Doctor availability updates.
- Cache HIT and MISS responses.
- Asynchronous reminder execution.

---

## Conclusion

MediSlot provides a complete clinic appointment management solution using modern web development technologies. It demonstrates reusable React components, protected routing, JWT authentication, REST API development, MongoDB schema validation, lazy loading, in-memory caching, and event-driven asynchronous processing.

The system helps reduce appointment conflicts, improves appointment tracking, and provides a foundation for scalable clinic management.

---

**Project:** MediSlot – Clinic Appointment Booking System  
**Subject:** ITUE301 – Advanced Web Development Frameworks  
**Set:** B  
**Institute:** CHARUSAT – CSPIT

