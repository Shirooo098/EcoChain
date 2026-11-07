# EcoLekta

This repository contains the operational execution manual for running the core services of the EcoLekta platform: **Backend API**, **ML Service**, **Web Administration Portal**, and **Mobile Application**.

---

## Table of Contents
1. [Backend API (`/backend`)](#1-backend-api-backend)
2. [ML Service (`/ml-service`)](#2-ml-service-ml-service)
3. [Web Administration Portal (`/web`)](#3-web-administration-portal-web)
4. [Mobile Client Application (`/mobile`)](#4-mobile-client-application-mobile)
5. [Raspberry Pi Kiosk (`/raspberry-pi`)](#5-raspberry-pi-kiosk-raspberry-pi)

---

## 1. Backend API (`/backend`)
The backend is powered by Express, TypeScript, Better-Auth, Drizzle ORM, and Neon PostgreSQL.

### Prerequisites
- Node.js (v18 or later)
- An active Neon PostgreSQL database instance

### Environment Setup
Navigate to the backend folder and duplicate the example configuration file to create your local `.env`:
```bash
cd backend
cp .env.example .env
```
Open `.env` and configure the required credentials:
- `DATABASE_URL` and `TEST_DATABASE_URL`: Your Neon PostgreSQL connection strings.
- `BETTER_AUTH_SECRET`: A generated secure secret for Better-Auth.
- `BETTER_AUTH_URL` (`http://localhost:5000`) & `FRONTEND_URL` (`http://localhost:5173` or `http://localhost:3000`).
- Google OAuth provider keys and Semaphore SMS Gateway API keys.

### Installation
Install dependencies using `npm`:
```bash
npm install
```

### Database Setup & Migrations
Run the Better-Auth database migration and seed commands before launching the server:
```bash
# Generate auth schema
npm run auth:generate

# Apply migrations to database
npm run auth:migrate

# Synchronize the application schema (required before deploying new backend code)
npm run db:push

# Seed initial admin account
npm run seed:admin
```

### Running the Development Server
Start the API dev server (uses `tsx watch` for hot-reloading):
```bash
npm run dev
```
The backend service starts at **`http://localhost:5000`**.

---

## 2. ML Service (`/ml-service`)
The machine learning inference engine utilizes FastAPI, ONNX Runtime (YOLOv11 for recyclable object detection), OpenCV, and Pillow.

### Prerequisites
- Python 3.10 or later

### Environment Setup
Navigate to the ML service folder and duplicate the example environment file:
```bash
cd ../ml-service
cp .env.example .env
```
Open `.env` and assign a secure key to `ML_SERVICE_API_KEY`. This key is verified via API middleware during inference calls.

### Installation & Virtual Environment
Set up an isolated Python virtual environment before installing required packages:

1. **Create the Virtual Environment**:
   ```bash
   python -m venv .venv
   ```
2. **Activate the Virtual Environment**:
   - **Windows (PowerShell)**:
     ```powershell
     .venv\Scripts\Activate.ps1
     ```
   - **Windows (Command Prompt / CMD)**:
     ```cmd
     .venv\Scripts\activate.bat
     ```
   - **macOS / Linux**:
     ```bash
     source .venv/bin/activate
     ```
3. **Install Python Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

### Running the Service
Launch the FastAPI application with Uvicorn dev reloading enabled:
```bash
uvicorn src.main:app --reload --port 8000 --env-file .env
```
- The service listens at **`http://localhost:8000`**.
- Interactive API documentation (Swagger UI) is available at **`http://localhost:8000/docs`**.

---

## 3. Web Administration Portal (`/web`)
The administration and governance web portal is built using React 19, TypeScript, Vite, and Tailwind CSS.

### Prerequisites
- Node.js (v18 or later)
- The Backend API running locally on port 5000

### Environment Setup
Navigate to the web folder and prepare your local configuration file:
```bash
cd ../web
cp .env.example .env
```
Verify that `VITE_API_URL` points to your locally running backend server (`http://localhost:5000`).

### Installation
Install project dependencies using `npm`:
```bash
npm install
```

### Running the Development Server
Launch the Vite hot-module-replacement development server:
```bash
npm run dev
```
The web portal will open on **`http://localhost:5173`** (default Vite port) or the port assigned in your terminal.

---

## 4. Mobile Client Application (`/mobile`)
The consumer mobile application is engineered with React Native 0.81, Expo 54 (Expo Router), Better-Auth, and NativeWind.

### Prerequisites
- Node.js (v18 or later)
- **For Physical Device Testing**: The **Expo Go** application installed on your iOS or Android mobile device.
- **For Simulator Testing**: Android Studio Emulator (Windows/Mac/Linux) or Xcode Simulator (macOS only).
- The Backend API running locally (if accessing via physical device on a local network, ensure your Backend URL relies on your machine's local LAN IP rather than `localhost`).

### Environment Setup
Navigate to the mobile directory and ensure any required `.env` variables point to your local development backend:
```bash
cd ../mobile
```

### Installation
Install dependencies using `npm`:
```bash
npm install
```

### Running the Application
Start the Expo development server:
```bash
npm start
```

Once the terminal outputs the Expo interactive dashboard and QR code:
- **Scan QR Code**: Open **Expo Go** on your device to scan the generated code and load the application live.
- **Android Emulator**: Press `a` in the interactive terminal to run directly on an active Android emulator or via USB-connected debugging.
- **iOS Simulator**: Press `i` in the interactive terminal to launch the iOS simulator (macOS required).
- **Web Browser (Preview)**: Press `w` to spin up a React Native web preview in your browser.

---

## 5. Raspberry Pi Kiosk (`/raspberry-pi`)

The Kiosk is a shared Raspberry Pi 4 device running a touchscreen React UI and
an on-device FastAPI service. The service reads the USB camera and Load Cell,
runs local YOLO inference, and submits completed **Submissions** to the Backend
API. Kiosk QR Authentication is primary; SMS OTP is available only while the
Kiosk is online.

### Kiosk Service

From `raspberry-pi/kiosk-service`, create and activate a Python 3.10+ virtual
environment, install `requirements.txt`, then run:

```bash
python main.py
```

The service listens on `http://127.0.0.1:8000` by default. Its configuration is
controlled by the `KIOSK_*` environment variables in `kiosk/config.py`.

`main.py` opens the real hardware and starts the app; the code lives in the
`kiosk/` package: `routes/` (HTTP API), `hardware/` (camera, load cell, motor,
servo and ultrasonic drivers, mocked off the Pi) and `sorting.py` (Item Sorting).
`calibrate.py` drives one sorting part at a time to find calibration values.

### Kiosk UI

From `raspberry-pi/kiosk-ui`, install dependencies and build or serve the UI:

```bash
npm install
npm run build
```

Set `VITE_API_URL` to the Backend API and `VITE_KIOSK_SERVICE_URL` to the local
Kiosk service when the defaults are not appropriate.

### Eco-Points

Eco-Points are whole integers. Each Submission item is scored from its measured
weight and active Material Rate Multiplier, then rounded to the nearest whole
Eco-Point before the Submission total and Eco-Points Ledger are updated.
