# VisualGuard AI: An AI-Based Visual Privacy Protection System

[![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.11-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![YOLOv8/v11](https://img.shields.io/badge/YOLO-Ultralytics_v8.4+-00FFFF?style=for-the-badge&logo=yolo&logoColor=black)](https://github.com/ultralytics/ultralytics)
[![OpenCV](https://img.shields.io/badge/OpenCV-4.9+-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)](https://opencv.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-Academic_FYP-orange?style=for-the-badge)](#academic-project-details)

> **Final Year Project (FYP)**  
> **VisualGuard AI** is a visual privacy protection system that automatically detects, tracks, and obfuscates sensitive visual elements—specifically human faces and vehicle license plates—in images and full-motion video sequences.

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
  - [Problem Statement](#problem-statement)
  - [Motivation](#motivation)
  - [Proposed Solution](#proposed-solution)
- [2. Objectives & Scope](#2-objectives--scope)
  - [Main Objectives](#main-objectives)
  - [System Scope](#system-scope)
  - [Key Features](#key-features)
- [3. Target Categories & Selection Modes](#3-target-categories--selection-modes)
  - [Supported Sensitive Object Categories](#supported-sensitive-object-categories)
  - [Target Selection Modes](#target-selection-modes)
  - [Privacy Concealment Techniques](#privacy-concealment-techniques)
- [4. Processing & AI Workflow](#4-processing--ai-workflow)
  - [Image Processing Pipeline](#image-processing-pipeline)
  - [Video Processing Pipeline](#video-processing-pipeline)
  - [Lightweight Tracking & Optical Flow](#lightweight-tracking--optical-flow)
  - [Scene Cut Detection & Identity Continuity](#scene-cut-detection--identity-continuity)
- [5. System Architecture](#5-system-architecture)
  - [Architecture Overview](#architecture-overview)
  - [Mermaid Workflow Diagram](#mermaid-workflow-diagram)
- [6. Technology Stack](#6-technology-stack)
- [7. Project Structure](#7-project-structure)
- [8. Setup & Installation Guide (Windows)](#8-setup--installation-guide-windows)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Database Configuration & Migration](#database-configuration--migration)
- [9. Execution & API Documentation](#9-execution--api-documentation)
  - [Running the Backend](#running-the-backend)
  - [Running the Frontend](#running-the-frontend)
  - [Core REST API Endpoints](#core-rest-api-endpoints)
  - [Sample API Workflows](#sample-api-workflows)
- [10. Database Schema Design](#10-database-schema-design)
- [11. Testing & Validation](#11-testing--validation)
- [12. Screenshots & Demonstrations](#12-screenshots--demonstrations)
- [13. Implementation Status, Limitations & Future Work](#13-implementation-status-limitations--future-work)
- [14. Project Team & Academic Acknowledgements](#14-project-team--academic-acknowledgements)

---

## 1. Project Overview

### Problem Statement
The widespread adoption of high-resolution smartphones, body-worn cameras, dashcams, and surveillance systems has led to massive amounts of unstructured video and imagery being collected and published online. Inadvertently exposed visual identifiers—such as personal facial features, bystander identities, and motor vehicle license plates—create severe privacy, security, and compliance risks under regulatory frameworks like GDPR, HIPAA, and local data protection regulations. 

Traditional visual redaction relies on tedious, frame-by-frame manual masking using video editing software, which is time-consuming, expensive, prone to human error, and completely impractical for high-volume or long-duration media.

### Motivation
Preserving visual privacy in digital media should be accessible, automated, and customizable. Existing automated blurring solutions frequently suffer from:
1. Complete lack of user selectivity (they blindly blur everything or nothing).
2. Identity leakage across video frames due to detector jitter, fast motion, or momentary occlusions.
3. Heavy compute footprints requiring cloud GPU farms or proprietary software.

VisualGuard AI was conceived as an end-to-end, privacy-first software solution that empowers users, content creators, law enforcement agencies, and privacy compliance officers to selectively conceal sensitive visual data with high precision and minimal manual effort.

### Proposed Solution
VisualGuard AI combines fine-tuned deep learning object detection models (YOLO) with lightweight Lucas-Kanade optical flow tracking and a modular web-based interface. The system automates:
- Real-time or batch detection of human faces and vehicle license plates.
- Frame-to-frame persistent identity tracking across occlusions and motion using Hungarian matching and optical flow.
- User-driven policy enforcement (granular selection of which specific entities to blur and which to keep clear).
- High-fidelity visual obfuscation (Gaussian blur, mosaic pixelation, solid masking) streamed through hardware-accelerated FFmpeg H.264 video encoding.

---

## 2. Objectives & Scope

### Main Objectives
- **Accurate Detection:** Detect human faces and motor vehicle license plates across varying angles, lighting conditions, and distances.
- **Temporal Consistency:** Maintain identity persistence across video frames using lightweight tracking without needing expensive continuous deep facial recognition.
- **Selective Redaction:** Allow granular selection modes (`All`, `Specific Only`, `All Except`) so subjects with consent can remain unblurred while protecting bystanders.
- **Dual Processing Pipeline:** Seamlessly process both still images (`.jpg`, `.png`, `.webp`) and full-motion video sequences (`.mp4`, `.avi`, `.mov`, `.mkv`, `.webm`).
- **Resilient Fallback Architecture:** Automatically operate on SQLite for zero-configuration standalone environments while supporting robust PostgreSQL production deployments.

### System Scope
- **Input Media:** Digital images and video recordings up to 100 MB per file (configurable).
- **Core Entities:** Human faces and vehicle license plates.
- **Output Media:** Standardized browser-playable web formats (JPEG/PNG for images; H.264 MP4 with AAC audio preservation for videos).
- **Client Interface:** Modern responsive web dashboard supporting multi-step wizard navigation, frame preview, bounding box overlay, side-by-side comparison, and one-click media export.

### Key Features
- **6-Stage Guided Workflow:** Upload $\rightarrow$ Validate $\rightarrow$ Detect $\rightarrow$ Configure Protection $\rightarrow$ Process $\rightarrow$ Preview & Export.
- **Deep Scan Resolution Scaling:** Standard inference at 640px, with an optional 960px Deep Scan re-scan feature to recover small, low-resolution, or distant targets.
- **Audio Track Preservation:** Automatically replicates the original audio stream into the privacy-protected MP4 container using AAC audio encoding.
- **Real-Time Task Polling:** Non-blocking asynchronous background execution in FastAPI with real-time percentage progress updates and error logging.
- **Side-by-Side Comparison:** Interactive before-and-after split/dual player comparing original and obfuscated media.

---

## 3. Target Categories & Selection Modes

### Supported Sensitive Object Categories
VisualGuard AI classifies and indexes sensitive visual entities into two primary categories:

| Target Category | Detection Method | Description |
| :--- | :--- | :--- |
| **Faces (`face`)** | Fine-tuned YOLO Face Model (`yolo26s-face.pt`) | Detects frontal, profile, angled, and partially occluded human faces. |
| **Number Plates (`license_plate`)** | Fine-tuned YOLO Plate Model (`license-plate-finetune-v1s.pt`) | Detects commercial, private, and standardized motor vehicle registration plates. |
| **Both (`both`)** | Dual Model Pipeline Execution | Concurrently evaluates frames for both faces and license plates in a single run. |

### Target Selection Modes
Users have granular control over the privacy policy applied to detected entities:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        SELECTION MODES                                 │
├─────────────────────┬───────────────────────────┬──────────────────────┤
│ 1. ALL TARGETS      │ 2. SPECIFIC TARGETS ONLY  │ 3. ALL EXCEPT TARGETS│
│                     │                           │                      │
│   [Face 1] -> BLUR  │   [Face 1] (Selected)->BLUR│ [Face 1] (Kept) ->OK │
│   [Face 2] -> BLUR  │   [Face 2] (Clear)   ->OK  │ [Face 2] (Masked)->BLUR│
│   [Plate 1]-> BLUR  │   [Plate 1](Clear)   ->OK  │ [Plate 1](Masked)->BLUR│
└─────────────────────┴───────────────────────────┴──────────────────────┘
```

1. **Protect All (`all`):** Every detected entity of the selected category is obfuscated across the entire media duration.
2. **Protect Selected Only (`selected_only`):** Only the user-checked entity IDs are blurred; unselected entities remain visible.
3. **Protect All Except Selected (`all_except_selected`):** Acts as a privacy whitelist; selected identities are preserved clearly, while all other detected subjects are obfuscated.

### Privacy Concealment Techniques
The system supports three customizable concealment styles with adjustable strength (0% to 100%):

- **Gaussian Blur (`blur`):** Smooth, low-pass filter over the bounding box region with a 15% bounding box safety margin padding.
- **Mosaic Pixelation (`pixelate`):** Downsamples the selected region into coarse grid blocks followed by smoothing filter passes to prevent edge recovery.
- **Solid Mask (`solid_mask`):** Overlays an opaque solid color rectangle over the target area for absolute privacy assurance.

---

## 4. Processing & AI Workflow

### Image Processing Pipeline
1. **Multi-Tier Image Loading:** Image data is read via OpenCV buffer decoders (`cv2.imdecode`), falling back to PIL/Pillow for non-standard image color profiles and orientations.
2. **Detection Inference:** Passes the frame to the active YOLO model(s) at the configured input resolution (640px or 960px).
3. **Bounding Box Padding:** Calculates a 15% safety margin padding around detected coordinates to prevent perimeter exposure.
4. **Obfuscation Rendering:** Conceals targeted regions in memory using the chosen style and intensity.
5. **Disk & Database Persistence:** Writes protected image file to `outputs/run_<uuid>/` and records entities into the database.

### Video Processing Pipeline
Video processing combines deep detection with temporal tracking to maximize performance while ensuring frame-to-frame identity stability:

```
[Input Video]
      │
      ▼
[OpenCV VideoCapture] ──► Reads Frame (Count: N)
      │
      ├── If (N % 2 == 0 or Scene Cut):
      │       ├── Run YOLO Face & Plate Detectors (imgsz=640/960)
      │       └── Hungarian Linear Assignment Matching (scipy)
      │
      └── If (N % 2 != 0):
              └── Lucas-Kanade Optical Flow (cv2.calcOpticalFlowPyrLK)
                      │
                      ▼
              [Track Smoothing & Motion Prediction]
                      │
                      ▼
              [Bounding Box Concealment (Blur/Pixelate)]
                      │
                      ▼
              [FFmpeg Pipe (imageio-ffmpeg)] ──► H.264 (yuv420p) + AAC Audio
```

### Lightweight Tracking & Optical Flow
To optimize processing speed, the system does not run compute-heavy YOLO inference on every single frame.
- **Detection Cadence (`detect_every = 2`):** Deep learning detectors run on alternate frames.
- **Lucas-Kanade Pyramidal Optical Flow:** On intervening frames, corner features are extracted from the target region (`cv2.goodFeaturesToTrack`) and tracked across frames (`cv2.calcOpticalFlowPyrLK`) with forward-backward error checking ($< 1.5$ px).
- **Bipartite Matching:** Detections are paired to existing track IDs using the Hungarian algorithm (`scipy.optimize.linear_sum_assignment`) based on Intersection over Union (IoU) and normalized Euclidean centroid distance.
- **Track Expiration:** Tracks without detections expire automatically after `max_gap_frames = 4` to prevent phantom bounding boxes.

### Scene Cut Detection & Identity Continuity
Fast scene cuts or camera transitions cause traditional trackers to stretch boxes across unrelated frames. VisualGuard AI monitors the mean pixel difference between consecutive grayscale frames:
$$\Delta I = \frac{1}{W \times H} \sum |I_t - I_{t-1}|$$
If $\Delta I > 60.0$ (`scene_cut_threshold`), a scene transition is flagged:
- All active optical flow tracks are cleared immediately.
- The detector triggers an immediate re-detection.
- Track IDs are incremented without reuse, guaranteeing identity integrity.

---

## 5. System Architecture

### Architecture Overview
The VisualGuard AI platform consists of three decoupled layers:
1. **Frontend Presentation Tier:** React 19 single-page application built with Vite and Tailwind CSS. Manages multi-stage workflow state, bounding box canvas drawing, and media playback.
2. **Backend Services Tier:** FastAPI application serving REST endpoints, background task orchestration, file streaming, and metadata extraction.
3. **Core Engine Tier:** Standalone `visualguard` Python package containing the YOLO detector wrappers, optical flow tracker, image obfuscation logic, and FFmpeg video pipeline.

### Mermaid Workflow Diagram

```mermaid
flowchart TD
    subgraph Client ["Frontend (React 19 + Vite)"]
        UI1["1. Upload Zone\n(Drag & Drop Media)"]
        UI2["2. Validation Card\n(Format, Resolution, FPS)"]
        UI3["3. Detection Viewer\n(Entity Inspection & Selection)"]
        UI4["4. Protection Settings\n(Style & Intensity Sliders)"]
        UI5["5. Task Monitor\n(Live Polling Progress Bar)"]
        UI6["6. Comparison Player\n(Dual Playback & Export)"]
    end

    subgraph Server ["Backend (FastAPI)"]
        API_V["/api/videos/upload\n(Store Original Media)"]
        API_P["/api/processing/tasks\n(Create & Dispatch Job)"]
        API_S["/api/processing/tasks/{id}\n(Poll Task Progress)"]
        API_R["/api/results/*\n(Fetch Entities & Detections)"]
        DB[(PostgreSQL / SQLite\nDatabase)]
    end

    subgraph CoreEngine ["VisualGuard Core Engine"]
        DET["YOLOv8/v11 Detectors\n(Faces & Number Plates)"]
        TRK["Optical Flow Tracker\n(Lucas-Kanade & Hungarian Matching)"]
        BLR["Concealment Engine\n(Gaussian Blur, Pixelate, Mask)"]
        ENC["FFmpeg Video Encoder\n(H.264 Libx264 + AAC Audio)"]
    end

    UI1 -->|"Upload media file"| API_V
    API_V -->|"Save file to uploads/\nExtract metadata"| DB
    API_V -->|"Return media_id & metadata"| UI2
    UI2 -->|"Confirm media"| UI3
    UI3 -->|"Trigger detection run"| API_P
    API_P -->|"Dispatch background task"| CoreEngine
    API_P -->|"Record task pending"| DB

    DET -->|"Bounding boxes"| TRK
    TRK -->|"Track IDs & smooth coords"| BLR
    BLR -->|"Rendered frames"| ENC
    ENC -->|"Save to outputs/run_xxx/"| DB

    UI5 -->|"Poll progress every 1s"| API_S
    API_S -->|"Query status & progress"| DB
    UI5 -->|"Task complete"| UI6
    UI6 -->|"Fetch processed media & entities"| API_R
    API_R -->|"Read media records"| DB
```

---

## 6. Technology Stack

| Layer / Component | Technology | Version | Purpose in VisualGuard AI |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React.js | 19.3.x | Component-driven user interface and multi-stage workflow management. |
| **Build Tool** | Vite | 8.3.x | Fast frontend development server and production bundler. |
| **Styling** | Tailwind CSS | 4.3.x | Modern utility-first responsive styling and UI theming. |
| **Icons** | Lucide React | 1.72.x | Consistent, lightweight SVG iconography across navigation and tools. |
| **HTTP Client** | Axios | 1.21.x | Asynchronous HTTP communication with backend REST endpoints. |
| **Backend Framework**| FastAPI | 0.110.x | High-performance asynchronous REST API framework with automatic Swagger docs. |
| **ASGI Server** | Uvicorn | 0.28.x | Production-grade ASGI web server for running the FastAPI backend. |
| **Data Validation** | Pydantic / Settings | 2.6.x | Strict schema validation, request deserialization, and environment parsing. |
| **Database ORM** | SQLAlchemy | 2.0.x | Relational database mapping, entity associations, and scoped query sessions. |
| **Schema Migrations**| Alembic | 1.13.x | Database versioning, auto-generated migrations, and schema upgrades. |
| **Primary Database** | PostgreSQL | 14+ | Relational data persistence for media, entities, detections, and tasks. |
| **Fallback Database**| SQLite | 3.x | Zero-configuration fallback database automatically used when PostgreSQL is offline. |
| **Computer Vision** | OpenCV (`opencv-python`)| 4.9.x | Video frame reading/decoding, color transformations, and optical flow tracking. |
| **AI Detection** | Ultralytics YOLO | 8.4+ | Deep convolutional neural network inference for human faces and license plates. |
| **Linear Assignment**| SciPy | 1.11.x | Hungarian algorithm (`linear_sum_assignment`) for tracking IoU matching. |
| **Numerical Arrays** | NumPy | 1.26+ | Fast coordinate array math, box clipping, and frame matrix operations. |
| **Video Encoding** | `imageio-ffmpeg` | 0.6.x | Bundled standalone FFmpeg binary for H.264 video rendering and AAC audio muxing. |
| **Testing** | Pytest & HTTPX | 8.0+ / 0.27+ | Unit, route integration, and end-to-end API testing. |

---

## 7. Project Structure

The project is structured cleanly into backend, frontend, and core processing modules:

```text
VisualGuardAI/
├── backend/
│   ├── ai_models/                             # Weights directory for YOLO models
│   │   ├── face/
│   │   │   └── yolo26s-face.pt                # Fine-tuned YOLO face detection model
│   │   └── number_plate/
│   │       └── license-plate-finetune-v1s.pt  # Fine-tuned YOLO license plate model
│   ├── alembic/                               # Database migration management
│   │   ├── versions/                          # Alembic schema version files
│   │   ├── env.py                             # Alembic runtime environment
│   │   └── script.py.mako                     # Migration script template
│   ├── app/                                   # FastAPI web application package
│   │   ├── models/                            # SQLAlchemy ORM database models
│   │   │   ├── user.py                        # User entity model
│   │   │   ├── media.py                       # Uploaded media records
│   │   │   ├── detected_entity.py             # Tracked face/plate entities
│   │   │   ├── detection.py                   # Frame-level bounding box detections
│   │   │   ├── processed_media.py             # Output media metadata
│   │   │   ├── processing_task.py             # Background task tracking
│   │   │   └── selected_object.py             # User concealment selections
│   │   ├── routes/                            # FastAPI endpoint routers
│   │   │   ├── system.py                      # Health checks and app metadata
│   │   │   ├── videos.py                      # Video uploading and media retrieval
│   │   │   ├── processing.py                  # Task creation and status polling
│   │   │   └── results.py                     # Entities, detections, and outputs
│   │   ├── schemas/                           # Pydantic schemas for request/response validation
│   │   ├── services/                          # Application business logic
│   │   │   ├── video_service.py               # Upload validation & media handling
│   │   │   ├── processing_service.py          # Task queuing & progress management
│   │   │   ├── results_service.py             # Querying detections and output manifests
│   │   │   └── ai_worker.py                   # Async wrapper executing visualguard engine
│   │   ├── config.py                          # Pydantic environment settings
│   │   ├── database.py                        # Database engine & resilient connection pool
│   │   └── main.py                            # FastAPI app entrypoint & middleware configuration
│   ├── visualguard/                           # Pure Python core CV/AI engine (No web dependencies)
│   │   ├── config.py                          # Core tracking & detector hyperparameters
│   │   ├── detector.py                        # Ultralytics YOLO inference wrapper
│   │   ├── tracking.py                        # Lucas-Kanade optical flow & Hungarian tracker
│   │   ├── video.py                           # FFmpeg pipe video writer (H.264/AAC)
│   │   └── pipeline.py                        # Unified process_video() orchestration engine
│   ├── outputs/                               # Generated privacy-protected videos & manifests
│   ├── uploads/                               # Stored original user uploads
│   ├── tests/                                 # Pytest automated test suite
│   ├── .env.example                           # Backend environment template
│   ├── alembic.ini                            # Alembic configuration file
│   └── requirements.txt                       # Backend Python dependencies
│
├── frontend/
│   ├── public/                                # Public assets & browser favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/                        # Reusable UI primitives (Alert, Badge, Button, ProgressBar)
│   │   │   ├── detection/                     # DetectionViewer, EntityList, SelectionControls
│   │   │   ├── layout/                        # Navbar and application layout wrappers
│   │   │   ├── navigation/                    # WorkflowStepper (Stages 1-6)
│   │   │   ├── preview/                       # MediaComparisonPlayer and ExportToolbar
│   │   │   ├── processing/                    # TaskMonitor and progress tracker
│   │   │   ├── protection/                    # ProtectionStylePicker and IntensitySlider
│   │   │   └── upload/                        # MediaUploadZone and ValidationCard
│   │   ├── context/
│   │   │   └── WorkflowContext.jsx            # Central React state store for workflow stages
│   │   ├── hooks/                             # Custom React hooks (useTaskPolling, useMediaLibrary)
│   │   ├── services/                          # Axios API clients for backend routes
│   │   ├── utils/                             # Constants, formatters, and canvas math helpers
│   │   ├── App.jsx                            # Root application component
│   │   ├── main.jsx                           # React DOM mount point
│   │   └── index.css                          # Global styles and Tailwind imports
│   ├── package.json                           # Frontend dependencies and npm scripts
│   ├── vite.config.js                         # Vite build configuration
│   └── .env                                   # Frontend API environment configuration
│
└── README.md                                  # Complete project documentation
```

---

## 8. Setup & Installation Guide (Windows)

Follow these comprehensive steps to set up and run VisualGuard AI on Windows.

### Prerequisites
1. **Python:** 3.10 or 3.11 installed (ensure `Add python.exe to PATH` is checked during installation).
2. **Node.js:** Node.js 18+ and `npm` installed.
3. **PostgreSQL (Optional but recommended):** Version 14 or higher running on port `5432`. *(Note: If PostgreSQL is not installed or unreachable, VisualGuard AI automatically falls back to an embedded SQLite database `backend/visualguard.db`).*
4. **Git:** Optional, for version control operations.

---

### Backend Setup

1. Open PowerShell or Command Prompt and navigate to the backend directory:
   ```powershell
   cd c:\Users\umer5\Downloads\VisualGuardAI\VisualGuardAI\backend
   ```

2. Create a Python virtual environment:
   ```powershell
   python -m venv .venv
   ```

3. Activate the virtual environment:
   ```powershell
   # In PowerShell:
   .venv\Scripts\Activate.ps1

   # If script execution is restricted in PowerShell, run:
   # Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

   # In Command Prompt (cmd):
   .venv\Scripts\activate.bat
   ```

4. Upgrade `pip` and install all dependencies:
   ```powershell
   python -m pip install --upgrade pip
   pip install -r requirements.txt
   ```

5. Configure environment variables:
   ```powershell
   copy .env.example .env
   ```
   Open `.env` in a text editor and adjust the settings if needed:
   ```env
   APP_NAME="VisualGuard AI Backend"
   APP_VERSION="1.0.0"
   ENVIRONMENT="development"
   DEBUG=True
   HOST="127.0.0.1"
   PORT=8000
   DATABASE_URL=postgresql+psycopg2://postgres:your_password@localhost:5432/visualguard_db
   UPLOAD_DIR="uploads"
   OUTPUT_DIR="outputs"
   MAX_UPLOAD_SIZE_MB=100
   ```

---

### Frontend Setup

1. Open a **second** terminal window and navigate to the frontend directory:
   ```powershell
   cd c:\Users\umer5\Downloads\VisualGuardAI\VisualGuardAI\frontend
   ```

2. Install all frontend JavaScript packages:
   ```powershell
   npm install
   ```

3. Verify or create the frontend `.env` file:
   Ensure a file named `.env` exists in `frontend/` containing:
   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000
   ```

---

### Database Configuration & Migration

VisualGuard AI uses SQLAlchemy models matching the official FYP database schema.

- **Option A: PostgreSQL (Production / Standard)**
  1. Create the database in PostgreSQL:
     ```sql
     CREATE DATABASE visualguard_db;
     ```
  2. Set your credentials in `backend/.env`.
  3. Run Alembic migrations to create all tables:
     ```powershell
     cd backend
     alembic upgrade head
     ```

- **Option B: Automatic SQLite Fallback (Zero Config)**
  - If no local PostgreSQL service is running, the backend automatically detects connection failure during startup and creates a local `backend/visualguard.db` SQLite database file, auto-seeding the initial default user. No manual database creation is required.

---

## 9. Execution & API Documentation

VisualGuard AI requires two running terminal sessions:

### Running the Backend

In Terminal 1 (with virtual environment active):
```powershell
cd backend
uvicorn app.main:app --reload --port 8000
```
- Server URL: `http://127.0.0.1:8000`
- Interactive Swagger API Documentation: `http://127.0.0.1:8000/docs`
- Alternative ReDoc Documentation: `http://127.0.0.1:8000/redoc`

### Running the Frontend

In Terminal 2:
```powershell
cd frontend
npm run dev
```
- Web Application URL: `http://localhost:5173`

---

### Core REST API Endpoints

#### System Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Application metadata and documentation links. |
| `GET` | `/health` | Server status and database connectivity diagnostics. |

#### Media & Video Management
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/videos/upload` | Upload media (`.mp4`, `.mov`, `.jpg`, `.png`), validate dimensions, and persist metadata. |
| `GET` | `/api/videos/{media_id}` | Retrieve metadata (FPS, duration, resolution, path) for uploaded media. |
| `GET` | `/api/videos` | Retrieve a paginated list of all uploaded media records. |
| `DELETE` | `/api/videos/{media_id}` | Delete a media record and clean up associated files on disk. |

#### Processing Task Management
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/processing/tasks` | Dispatch an asynchronous video processing job with chosen parameters. |
| `GET` | `/api/processing/tasks/{task_id}` | Poll the execution status (`pending`, `processing`, `completed`, `failed`) and progress percentage. |
| `GET` | `/api/processing/tasks` | List all historical processing jobs. |

#### Detection & Results Querying
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/results/media/{media_id}/entities` | Retrieve detected entities (faces, license plates) associated with a media record. |
| `GET` | `/api/results/entities/{entity_id}/detections`| Retrieve frame-level bounding boxes and timestamps for a specific entity. |
| `GET` | `/api/results/media/{media_id}/processed` | Retrieve final processed media records and output file paths. |
| `GET` | `/api/results/processed/{processed_id}/selections`| Retrieve user selection records and applied concealment parameters. |

---

### Sample API Workflows

#### 1. Uploading Media
```bash
curl -X POST "http://127.0.0.1:8000/api/videos/upload?user_id=1" \
     -H "accept: application/json" \
     -H "Content-Type: multipart/form-data" \
     -F "file=@sample_traffic.mp4;type=video/mp4"
```
**Response (201 Created):**
```json
{
  "media_id": 1,
  "file_name": "sample_traffic.mp4",
  "file_path": "uploads/sample_traffic_20261130_231500.mp4",
  "duration_seconds": 12.4,
  "fps": 30.0,
  "message": "Video uploaded and metadata extracted successfully."
}
```

#### 2. Creating a Processing Task
```bash
curl -X POST "http://127.0.0.1:8000/api/processing/tasks" \
     -H "Content-Type: application/json" \
     -d '{
       "media_id": 1,
       "protection_type": "both",
       "blur_intensity": 35.0,
       "image_size": 640
     }'
```
**Response (201 Created):**
```json
{
  "task_id": 1,
  "media_id": 1,
  "status": "pending",
  "progress": 0.0,
  "protection_type": "both",
  "blur_intensity": 35.0,
  "image_size": 640,
  "error_message": null,
  "created_at": "2026-11-30T23:15:30",
  "updated_at": "2026-11-30T23:15:30"
}
```

#### 3. Polling Task Progress
```bash
curl -X GET "http://127.0.0.1:8000/api/processing/tasks/1"
```
**Response (200 OK):**
```json
{
  "task_id": 1,
  "media_id": 1,
  "status": "processing",
  "progress": 68.5,
  "protection_type": "both",
  "blur_intensity": 35.0,
  "image_size": 640,
  "error_message": null,
  "created_at": "2026-11-30T23:15:30",
  "updated_at": "2026-11-30T23:15:42"
}
```

---

## 10. Database Schema Design

The system implements the official FYP relational database schema with full foreign key constraints and cascade rules:

```mermaid
erDiagram
    User ||--o{ Media : "uploads"
    Media ||--o{ ProcessingTask : "triggers"
    Media ||--o{ DetectedEntity : "contains"
    Media ||--o{ ProcessedMedia : "produces"
    DetectedEntity ||--o{ Detection : "has frame coordinates"
    DetectedEntity ||--o{ SelectedObject : "targeted by"
    ProcessedMedia ||--o{ SelectedObject : "applies"

    User {
        int user_id PK
    }

    Media {
        int media_id PK
        int user_id FK
        varchar file_name
        varchar file_path
        float duration_seconds
        float fps
    }

    ProcessingTask {
        int task_id PK
        int media_id FK
        varchar status
        int image_size
        double progress
        varchar protection_type
        double blur_intensity
        text error_message
        timestamp created_at
        timestamp updated_at
    }

    DetectedEntity {
        int entity_id PK
        int media_id FK
        varchar tracking_id
        varchar entity_type
    }

    Detection {
        int detection_id PK
        int entity_id FK
        int frame_number
        float confidence
        float timestamp
        float bbox_x
        float bbox_y
        float bbox_width
        float bbox_height
    }

    ProcessedMedia {
        int processed_id PK
        int media_id FK
        int task_id FK
        varchar output_path
        varchar output_type
    }

    SelectedObject {
        int selection_id PK
        int object_id FK
        int processed_id FK
        varchar Concealing_Type
        float intensity
    }
```

---

## 11. Testing & Validation

The backend includes a comprehensive automated test suite built with `pytest` and `httpx`.

### Running Tests
Activate the virtual environment and execute pytest from the `backend/` directory:
```powershell
cd backend
pytest -v
```

### Test Coverage Areas
- **`test_config.py`:** Validates Pydantic configuration parsing, directory resolution, and storage validation.
- **`test_main.py`:** Tests FastAPI server lifespan events, CORS middleware, and static file mounts (`/uploads`, `/outputs`).
- **`test_models.py`:** Tests SQLAlchemy model relations, foreign key cascades, and table constraints.
- **`test_video_upload.py`:** Validates upload mime-type verification, invalid file rejection, and metadata extraction.
- **`test_processing.py`:** Validates task dispatch, invalid parameter rejection, and progress tracking.
- **`test_results.py`:** Tests entity queries, frame-level detection bounding boxes, and processed media output retrieval.

---

## 12. Screenshots & Demonstrations

*(Placeholders: Add project demonstration screenshots to `docs/images/` and update paths below)*

| Stage | Interface Preview |
| :--- | :--- |
| **1. Media Upload & Validation** | ![Upload Interface Placeholder](docs/images/screenshot_upload.png)<br>*Drag-and-drop upload zone with automatic resolution, FPS, and format validation.* |
| **2. Target Detection & Selection** | ![Detection Interface Placeholder](docs/images/screenshot_detection.png)<br>*Bounding boxes displayed over detected faces and license plates with selection controls.* |
| **3. Concealment Configuration** | ![Protection Settings Placeholder](docs/images/screenshot_protection.png)<br>*Selection of Gaussian Blur, Pixelate, or Solid Mask with intensity sliders.* |
| **4. Comparison & Export** | ![Comparison Player Placeholder](docs/images/screenshot_comparison.png)<br>*Interactive dual player comparing original vs. protected video with one-click export.* |

---

## 13. Implementation Status, Limitations & Future Work

### Current Implementation Status
- [x] **Implemented:** Real-time and batch YOLO detection for human faces (`yolo26s-face.pt`).
- [x] **Implemented:** Real-time and batch YOLO detection for vehicle license plates (`license-plate-finetune-v1s.pt`).
- [x] **Implemented:** Multi-category detection (`faces`, `number_plates`, `both`).
- [x] **Implemented:** Lightweight Lucas-Kanade optical flow tracking with forward-backward validation.
- [x] **Implemented:** Hungarian linear assignment matching for frame-to-frame identity persistence.
- [x] **Implemented:** Scene cut detection ($\Delta I > 60.0$) preventing track bleeding across cuts.
- [x] **Implemented:** H.264 video rendering with original audio preservation via FFmpeg pipe.
- [x] **Implemented:** 6-stage guided React 19 web frontend with interactive comparison player.
- [x] **Implemented:** Deep Scan resolution scaling (640px to 960px) for small or distant targets.
- [x] **Implemented:** Resilient dual-database architecture (PostgreSQL with auto SQLite fallback).
- [ ] **In Progress:** Dynamic live webcam and RTSP video stream real-time privacy masking.
- [ ] **Planned:** GPU-accelerated TensorRT export for high-throughput edge deployment.
- [ ] **Planned:** Multi-user authentication, JWT authorization, and access control policies.

### Known Limitations
- Extreme low-light conditions or heavy motion blur may reduce single-frame detector confidence (mitigated by the 960px Deep Scan feature).
- Processing very long 4K videos on CPU-only machines can take longer than real-time; CUDA-compatible GPU hardware is recommended for production performance.

### Future Work
- Extension to additional sensitive visual categories (credit card numbers, personal documents, domestic animal identifiers).
- Audio voice pitch scrambling/distortion to protect spoken voice identity alongside visual privacy.
- Docker and Kubernetes deployment manifests for scalable cloud container orchestration.

---

## 14. Project Team & Academic Acknowledgements

### Final Year Project Team
- **Umer Farooq** — Roll No: `23P0039`
- **Imran Ullah** — Roll No: `[Insert Roll Number]`
- **[Azmat Ullah Khan](https://github.com/azmatullahkhandev)** — Roll No: `23P0616`. Developed the AI pipeline for face and license plate detection, tracking, and video redaction.

### Academic Project Details
- **Project Title:** VisualGuard AI: An AI-Based Visual Privacy Protection System
- **Degree Program:** Bachelor of Science in Software Engineering / Computer Science
- **Department:** Department of Computer Science / Software Engineering
- **Institution:** `[Insert University / Institution Name]`
- **Project Supervisor:** `[Insert Supervisor Name and Title]`
- **Co-Supervisor / Industry Mentor:** `[Insert Co-Supervisor Name, if applicable]`
- **Academic Year:** 2025 – 2026

### Acknowledgements
We express our gratitude to our project supervisor and the department faculty for their invaluable guidance, technical reviews, and encouragement throughout the design, development, and evaluation of VisualGuard AI. We also acknowledge the open-source computer vision and machine learning communities behind Ultralytics YOLO, OpenCV, FastAPI, and React for providing the robust foundation upon which this system is built.

---

*VisualGuard AI — Preserving visual privacy through intelligent computer vision.*
