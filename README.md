# 🚀 Smart Campus Operations Hub (SCOH)

Professional Resource & Operations Management System for Modern University Campus. 
This system handles User Authentication, Resource Booking, Real-time Notifications, and Maintenance Ticketing across multiple roles (Admin, Technician, Student, and Staff).

---

## 🛠️ Setup Instructions

Follow these steps to get the full stack running on your machine:

### 1. Prerequisites
Ensure you have the following installed:
- **Java Development Kit (JDK)**: Version 17 or higher.
- **Node.js & npm**: Version 18.x or 20.x.
- **MongoDB**: Connection is pre-configured for a Cloud Atlas instance (requires internet).

### 2. Backend Setup (Spring Boot)
1. Open a terminal in the project root directory.
2. Build the project and install dependencies:
   ```powershell
   ./mvnw clean install
   ```
3. Start the application:
   ```powershell
   ./mvnw spring-boot:run
   ```
   *The backend server will start on [http://localhost:8080](http://localhost:8080).*

### 3. Frontend Setup (React + Vite)
1. Open a new terminal and navigate to the frontend directory:
   ```powershell
   cd frontend
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Start the development server:
   ```powershell
   npm run dev
   ```
   *The dashboard will be available at [http://localhost:5173/system](http://localhost:5173/system).*

---

## 🧪 Testing Guide (Postman)

### 1. User Authentication & Roles
- **Login:** `POST /api/auth/login`  
  - *Body:* `{"email": "...", "password": "..."}`
- **Registration:** `POST /api/auth/register`
- **Current User:** `GET /api/auth/me` (Requires Bearer Token)

**Available Roles:** `STUDENT`, `STAFF`, `VISITOR`, `ADMIN`, `SUPER_ADMIN`, `TECHNICIAN`.

### 2. Resource & Booking Management
- **View Resources:** `GET /api/resources`
- **Make Booking:** `POST /api/bookings`
- **Approve/Reject:** `PATCH /api/bookings/{id}/status` (Admin only)

### 3. Maintenance & Ticketing
- **Report Issue:** `POST /api/tickets`
- **Assign Technician:** `PATCH /api/tickets/{id}/assign`
- **Add Comment:** `POST /api/tickets/{id}/comments`

### 4. Real-time Notifications
- **Stream:** `GET /api/notifications/stream/{userId}` (SSE Protocol)
- **History:** `GET /api/notifications/user/{userId}`
- **Mark Read:** `PATCH /api/notifications/{id}/read`

---

## 📂 Project Structure

- `/src`: Spring Boot Backend (REST API, Security, MongoDB Integration).
- `/frontend`: React + Vite Frontend (Dashboard, Interactive Maps, UI Components).
- `/uploads`: Storage directory for ticket attachments and resource images.
- `pom.xml`: Maven configuration and dependencies.

---

## 🔍 Troubleshooting

- **System Handshake Failed:** Ensure the Backend is running on port `8080` and the Frontend on `5173`.
- **Database Connection:** The system requires an internet connection to reach the MongoDB Atlas cluster.
- **Port Conflicts:** If port `8080` is in use, you can change it in `src/main/resources/application.properties`.

---

🚀 *Built with SCOH Elite Node • Final Submission Build*

