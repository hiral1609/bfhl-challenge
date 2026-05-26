# Bajaj Finserv Health Dev Challenge - Qualifier 1

A production-ready Full Stack application built for the **Bajaj Finserv Health Dev Challenge (Qualifier 1)**. 

This repository contains:
1. **Backend API**: Node.js + Express REST API supporting GET and POST requests, with strict input validation, prime number checking, and base64 file analysis (including magic-bytes MIME detection).
2. **Frontend Application**: Vite + React single-page application with a premium dark-mode glassmorphic user interface. It features real-time JSON syntax validation, automated file-to-base64 encoding helpers, a custom multi-select filter dropdown, and structured response parsing.

---

## 📂 Project Folder Structure

```text
bfhl-challenge/
├── backend/
│   ├── package.json           # Backend dependency configuration
│   ├── index.js               # Express server and route handlers
│   └── utils.js               # Logic helpers (Prime check, Base64 validation)
├── frontend/
│   ├── package.json           # Frontend dependency configuration
│   ├── vite.config.js         # Vite settings
│   ├── index.html             # Entry HTML (Title set to Roll Number: 0827IT231056)
│   └── src/
│       ├── main.jsx           # React app mount entrypoint
│       ├── App.jsx            # Core frontend logic & components
│       ├── App.css            # Custom CSS styles (Glassmorphism & animations)
│       └── index.css          # CSS resets
├── package.json               # Root helper package.json (run shortcuts)
└── README.md                  # Complete documentation (this file)
```

---

## 🚀 Setup & Installation Instructions

Ensure you have [Node.js](https://nodejs.org/) (v16+ recommended) installed.

### 1. Automated Setup (Recommended)
You can use the helper scripts from the root directory to set up both parts of the app:

```bash
# Clone the repository and enter the folder
cd bfhl-challenge

# Install dependencies for both Backend and Frontend in one command
npm run install-all
```

### 2. Manual Setup
If you prefer running individual commands:

#### Backend Setup
```bash
cd backend
npm install
```

#### Frontend Setup
```bash
cd ../frontend
npm install
```

---

## 🏃 Running the Application Locally

You will need two separate terminal windows (or tabs) to run the services simultaneously.

### Step 1: Start the Backend Server
```bash
cd backend
npm run dev
```
*The server will start on [http://localhost:4000](http://localhost:4000)*.

### Step 2: Start the Frontend Application
```bash
cd ../frontend
npm run dev
```
*The development server will boot up. Click the terminal link (usually [http://localhost:5173](http://localhost:5173)) to open the application in your browser.*

---

## 🔗 API Documentation & Examples

### 1. GET `/bfhl`
Returns a static operation code.

* **URL**: `/bfhl`
* **Method**: `GET`
* **Response Status**: `200 OK`
* **Response Example**:
  ```json
  {
    "operation_code": 1
  }
  ```

### 2. POST `/bfhl`
Processes input arrays and attached file base64 data.

* **URL**: `/bfhl`
* **Method**: `POST`
* **Headers**: `Content-Type: application/json`
* **Request Payload Format**:
  ```json
  {
    "data": ["H","i","r","a","l","2","3","1","0","5","6"],
    "file_b64": "SGVsbG8gV29ybGQ="
  }
  ```
  *(Note: `file_b64` is optional. It can be a raw base64 string or a Data URL like `data:image/png;base64,iVBORw...`)*

* **Response Status**: `200 OK`
* **Response Example**:
  ```json
  {
    "is_success": true,
    "user_id": "hiral_shah_16092005",
    "email": "hiralshah230823@acropolis.in",
    "roll_number": "0827IT231056",
    "numbers": ["2","3","1","0","5","6"],
    "alphabets": ["H","i","r","a","l"],
    "highest_lowercase_alphabet": ["r"],
    "is_prime_found": true,
    "file_valid": true,
    "file_mime_type": "application/octet-stream",
    "file_size_kb": "0"
  }
  ```

---

## 🧪 Testing the API via Terminal

### Testing GET Endpoint
Run the following curl command:
```bash
curl http://localhost:4000/bfhl
```

### Testing POST Endpoint
#### Linux/macOS Shell
```bash
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{"data": ["M","1","334","4","B","Z","a","7"]}' \
  http://localhost:4000/bfhl
```

#### Windows PowerShell
```powershell
Invoke-RestMethod -Uri "http://localhost:4000/bfhl" -Method Post -ContentType "application/json" -Body '{"data": ["M","1","334","4","B","Z","a","7"]}' | ConvertTo-Json -Depth 5
```

---

## 🌟 Key Implementation Highlights

### Backend Logic Features
1. **Prime Number Detection**: Evaluates numbers in the input array. If any element represents a positive integer greater than 1 that is prime (e.g. 7, 23), `is_prime_found` returns `true`.
2. **Robust Base64 Parser**:
   - Strips data header signatures (like `data:image/png;base64,`) if present.
   - Inspects the decoded binary buffer header ("magic numbers") to automatically detect MIME types (`image/png`, `image/jpeg`, `application/pdf`, etc.) even if a raw, unlabeled base64 string is provided.
   - Calculates the file size dynamically in Kilobytes (KB).
3. **Advanced Input Validation**: Rejects requests missing the `data` array or requests where `data` is not a list.

### Frontend UI Features
1. **Premium Glassmorphic Aesthetics**: Modern dark mode with neon accents (cyan and violet), custom backdrop-blur cards, subtle glow animations, and responsive layouts.
2. **Real-time JSON Checking**: Provides real-time syntax indicators (green borders for valid JSON, red for errors) and clear explanations of error positions as the developer types.
3. **Automatic File Base64 Encoder**: Allows the developer to drag-and-drop or select any file. The frontend reads it using a `FileReader`, encodes it, and seamlessly injects the `"file_b64"` string into the JSON request field automatically.
4. **Custom Multi-Select Filter Dropdown**: Pure React and CSS custom dropdown (no bloated external libraries) matching the theme, allowing toggled filtering of the response lists (`Alphabets`, `Numbers`, and `Highest lowercase alphabet`).
5. **Detailed Response Badges**: Visualizes the response array variables as colored neon badges, alongside summary statistics for prime existence, email details, and file validity.

---

## 🌐 Deployment Instructions

Here is how you can host the application live for submission:

### 1. Hosting the Backend (Render)
[Render](https://render.com/) is recommended for hosting Node.js APIs for free.
1. Sign up on Render and click **New > Web Service**.
2. Connect your GitHub repository.
3. Set the following configuration values:
   * **Name**: `bfhl-backend`
   * **Environment**: `Node`
   * **Root Directory**: `backend` (or leave empty if importing from a separate backend-only repo)
   * **Build Command**: `npm install`
   * **Start Command**: `node index.js`
4. Under **Advanced Settings**, add any custom environment variables (e.g., `PORT=10000`).
5. Click **Deploy Web Service**. Copy the generated URL (e.g., `https://bfhl-backend-xxx.onrender.com`).

### 2. Hosting the Frontend (Vercel)
[Vercel](https://vercel.com/) is recommended for hosting React/Vite SPAs.
1. Sign up on Vercel and click **Add New > Project**.
2. Import your Git repository.
3. Configure the Project Settings:
   * **Framework Preset**: `Vite`
   * **Root Directory**: `frontend`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
4. Under **Environment Variables**, add the environment variable linking Vercel to your live Render backend:
   * **Key**: `VITE_API_URL`
   * **Value**: `https://bfhl-backend-xxx.onrender.com/bfhl` (Replace with your actual Render backend URL)
5. Click **Deploy**. Vercel will build and launch your application.

### 3. Hosting the Frontend (Netlify)
Alternatively, you can use [Netlify](https://www.netlify.com/):
1. Sign up on Netlify and click **Add new site > Import from Git**.
2. Configure settings:
   * **Base Directory**: `frontend`
   * **Build Command**: `npm run build`
   * **Publish Directory**: `frontend/dist` (Vite's build output inside the frontend folder)
3. Set the environment variable:
   * Go to **Site settings > Environment variables** and add `VITE_API_URL` with your Render API endpoint.
4. Trigger a deploy, and Netlify will host the frontend.

---

## 👨‍💻 Submission Details
* **Name**: Hiral Shah
* **DOB**: 16/09/2005
* **User ID**: `hiral_shah_16092005`
* **Roll Number**: `0827IT231056`
* **Email**: `hiralshah230823@acropolis.in`
