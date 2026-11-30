# VisualGuard AI — How to Run the Project

Welcome to **VisualGuard AI** (An AI-Based Visual Privacy Protection System).  
Follow the steps below to set up and run both the **Backend** and **Frontend** on your machine.

---

## 1. Prerequisites

Make sure the following tools are installed on your computer:
* **Python** (version 3.10 or 3.11 recommended)
* **Node.js** (version 18 or higher) and **npm**
* **Git** (optional, for version control)

---

## 2. Project Folder Structure

```text
VisualGuardAI/
├── backend/            # FastAPI Python backend (AI models & processing)
├── frontend/           # React.js + Vite frontend (User Interface)
└── README_HOW_TO_RUN.md
```

You will need **two separate terminal windows** open at the same time:
* **Terminal 1:** Runs the FastAPI Backend server (Port `8000`)
* **Terminal 2:** Runs the React Frontend development server (Port `5173`)

---

## 3. Step-by-Step Guide

### Step 1: Start the Backend (Terminal 1)

1. Open a new terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```

2. Set up the Python virtual environment:
   * **If a virtual environment already exists (`.venv`):**
     * On Windows:
       ```bash
       .venv\Scripts\activate
       ```
     * On macOS / Linux:
       ```bash
       source .venv/bin/activate
       ```
   * **If you need to create a fresh virtual environment:**
     ```bash
     python -m venv .venv
     .venv\Scripts\activate
     pip install -r requirements.txt
     ```

3. Configure Environment Variables:
   * Copy `.env.example` to `.env` if `.env` does not already exist:
     ```bash
     copy .env.example .env
     ```

4. Start the FastAPI backend server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

5. **Verify Backend is Running:**
   * Open your browser and visit: `http://127.0.0.1:8000/docs`
   * You should see the interactive Swagger API documentation page.

---

### Step 2: Start the Frontend (Terminal 2)

1. Open a **second terminal** and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```

2. Install all required frontend packages:
   ```bash
   npm install
   ```

3. Check the environment file (`.env`):
   * Ensure a `.env` file exists in `frontend/` with the backend URL:
     ```env
     VITE_API_BASE_URL=http://127.0.0.1:8000
     ```

4. Start the React development server:
   ```bash
   npm run dev
   ```

5. **Open the Application:**
   * Open your web browser and navigate to:
     ```text
     http://localhost:5173/
     ```

---

## 4. How to Test the Complete Privacy Workflow

Once both servers are running:

1. **Upload Media (Stage 1 & 2):**
   * Drag and drop an image (`.jpg`, `.png`) or video (`.mp4`, `.mov`) into the upload zone.
   * The system will validate the file format and read frames.

2. **Review Detections (Stage 3):**
   * YOLO models detect human faces and vehicle license plates.
   * Detected targets are displayed as selectable cards below the preview player.

3. **Choose Protection Policy:**
   * **Protect All:** Applies privacy protection to every detected face and plate.
   * **Protect Selected Only:** Applies protection only to the targets you check.
   * **Protect All Except Selected:** Protects everyone except the targets you whitelist.

4. **Select Style & Strength (Stage 4):**
   * Choose between **Blur**, **Pixelate (Mosaic)**, or **Solid Mask**.
   * Adjust the intensity slider from 0% to 100%.

5. **Preview & Compare (Stage 5 & 6):**
   * View the processed output side-by-side with the original media in the comparison player.
   * If any small or distant faces were missed, click **"Re-scan for Missed Targets" (Deep Scan 960px)**.

6. **Export Media:**
   * Click **"Export Protected Media"** to download the final protected image or video to your computer.

---

## 5. Troubleshooting Common Issues

* **Port 8000 already in use:**
  If another process is using port 8000, close that terminal or specify a different port (remember to update `VITE_API_BASE_URL` in `frontend/.env` accordingly).
* **Missing Python modules:**
  Make sure your virtual environment is activated before running `uvicorn`. Run `pip install -r requirements.txt`.
* **Frontend cannot connect to backend:**
  Ensure the backend terminal is running and says `Uvicorn running on http://127.0.0.1:8000`. Test `http://127.0.0.1:8000/health` in your browser.
