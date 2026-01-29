# Pastebin-Lite

Pastebin-Lite is a simple full-stack web application where users can create text pastes, generate shareable links, and optionally set expiration based on time (TTL) or maximum view count.

---

## Tech Stack

Frontend:
- React (Vite)
- Tailwind CSS

Backend:
- Node.js
- Express.js

Database:
- MongoDB (Mongoose)

---

## Persistence Layer

MongoDB is used as the persistence layer.  
All pastes are stored in a MongoDB database to ensure data persists across requests and server restarts.

---

## Running Locally

### 1. Clone the Repository

```bash
git clone <your-github-repository-url>
cd <your-project-folder>

### 2. Backend Setup
cd server
npm install

### 3. Create a .env file inside the server folder:

MONGO_URI=mongodb://127.0.0.1:27017/pastebinlite
PORT=5000
BASE_URL=http://localhost:5173

### 4. Start the backend server:

node index.js
Backend will run at:

http://localhost:5000



### 5. Frontend Setup
cd client
npm install

(if react-router-dom is not installed ) -> npm i react-router-dom

### 6.  Create a .env file inside the client folder:

VITE_API_URL=http://localhost:5000

### 7. Start the frontend:

npm run dev



Frontend will run at:
http://localhost:5173