---
description: How to run the project online using localtunnel
---

# How to Run Online

This workflow guides you through exposing your local Livestream Simulator to the internet using `localtunnel`.

## Prerequisites
- Node.js installed
- Project dependencies installed (`npm install` in root)

## Steps

### 1. Start the Backend
Open a terminal and run:
```bash
cd backend
npm start
```
*The server should start on port 3000.*

### 2. Expose the Backend
Open a **new** terminal and run:
```bash
npx localtunnel --port 3000
```
*Copy the URL provided (e.g., `https://heavy-zebra-45.loca.lt`). This is your **Backend URL**.*

### 3. Configure Frontend
Open `frontend/.env` (create it if it doesn't exist, copy from `.env.example`) and set the `VITE_API_URL` to your **Backend URL**:
```env
VITE_API_URL=https://heavy-zebra-45.loca.lt
```

### 4. Start the Frontend
Open a **new** terminal and run:
```bash
cd frontend
npm run dev
```
*The frontend should start on port 5173.*

### 5. Expose the Frontend
Open a **new** terminal and run:
```bash
npx localtunnel --port 5173
```
*Copy the URL provided. This is your **Public App URL**.*

### 6. Access Online
Share the **Public App URL** with anyone or open it on your mobile device to test.

> [!NOTE]
> `localtunnel` URLs may expire or require a password (IP address) to access. Follow the on-screen instructions if prompted.
