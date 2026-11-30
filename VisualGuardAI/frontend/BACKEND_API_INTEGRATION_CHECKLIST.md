# VisualGuard AI — Backend API Integration Checklist

**Document Purpose:**  
This document serves as the official integration contract between the **VisualGuard AI React Frontend** and the **FastAPI Backend**. It outlines the endpoints currently implemented and operational, as well as the pending backend endpoints required to fulfill the complete Final Year Project (FYP) scope (covering both images and videos).

---

## 1. Currently Implemented & Verified Backend Endpoints

These endpoints are currently implemented in `backend/app/routes/` and are directly connected in the frontend service layer:

### A. System & Diagnostics
* **`GET /`**
  * **Summary:** Application metadata.
  * **Response:** `{ app_name: string, version: string, status: "online", environment: string, docs_url: string }`
* **`GET /health`**
  * **Summary:** Server health and live PostgreSQL database connection status.
  * **Response:** `{ status: "healthy" | "degraded", app_name: string, version: string, database: { connected: boolean, details: string } }`

### B. Video Media Management (`/api/videos`)
* **`POST /api/videos/upload`**
  * **Summary:** Upload an original video file.
  * **Form Data:** `file` (`UploadFile`), `user_id` (integer query param, default: `1`).
  * **Accepted Formats:** `.mp4`, `.avi`, `.mov`, `.mkv`, `.webm`.
  * **Response (201 Created):**
    ```json
    {
      "media_id": 1,
      "user_id": 1,
      "file_name": "sample.mp4",
      "file_path": "backend/uploads/uuid.mp4",
      "status": "uploaded",
      "metadata": {
        "duration_seconds": 12.5,
        "fps": 30.0,
        "width": 1920,
        "height": 1080,
        "file_size": 10485760
      }
    }
    ```
* **`GET /api/videos/{media_id}`**
  * **Summary:** Retrieve media metadata by ID.
  * **Response (200 OK):** `MediaResponse` (`media_id`, `file_name`, `duration_seconds`, `fps`, etc.)
* **`GET /api/videos`**
  * **Summary:** Paginated list of uploaded videos.
  * **Query Params:** `skip` (default 0), `limit` (default 50).
  * **Response (200 OK):** `{ total: number, items: MediaResponse[] }`
* **`DELETE /api/videos/{media_id}`**
  * **Summary:** Remove media record from database and storage.

### C. Processing Task Management (`/api/processing`)
* **`POST /api/processing/tasks`**
  * **Summary:** Register a new processing task for a media record.
  * **Request Body (`application/json`):**
    ```json
    {
      "media_id": 1,
      "protection_type": "faces", // Allowed: "faces" | "number_plates" | "both"
      "blur_intensity": 25.0      // Float between 0.0 and 100.0 (optional)
    }
    ```
  * **Response (201 Created):**
    ```json
    {
      "task_id": 1,
      "media_id": 1,
      "status": "pending",
      "progress": 0.0,
      "protection_type": "faces",
      "blur_intensity": 25.0,
      "error_message": null,
      "created_at": "2026-11-14T10:00:00Z",
      "updated_at": "2026-11-14T10:00:00Z"
    }
    ```
* **`GET /api/processing/tasks`**
  * **Summary:** List all processing tasks (paginated).
* **`GET /api/processing/tasks/{task_id}`**
  * **Summary:** Check specific task status (`pending`, `processing`, `completed`, `failed`) and progress percentage.

---

## 2. Pending Backend Capabilities Required for Complete FYP Scope

To complete the full FYP user journey specified in the project documentation, the backend developer needs to provide the following capabilities. The schemas for these already exist in `backend/app/schemas/`:

### 1. Image Upload Support
* **Current Status:** `/api/videos/upload` strictly rejects image formats (`.jpg`, `.png`, `.webp`) with HTTP 400.
* **Requirement:** 
  * Either expand `/api/videos/upload` into a unified `/api/media/upload` route, or add `POST /api/images/upload`.
  * Extract image metadata (width, height, file size) using OpenCV without requiring video-specific fields (fps, duration).

### 2. Detection Results Retrieval Endpoints
* **Current Status:** Schemas `DetectedEntity` and `Detection` exist in `backend/app/schemas/`, but no route currently exposes them over HTTP.
* **Requirement:**
  * **`GET /api/media/{media_id}/detections`**
  * Should return the list of detected entities (faces and vehicle number plates) with their identifiers, tracking IDs (for video), and frame bounding boxes (`bbox_x`, `bbox_y`, `bbox_width`, `bbox_height`).

### 3. Entity Selection & Protection Parameter Submission
* **Current Status:** Backend schema `SelectedObjectCreate` (`object_id`, `concealing_type`, `intensity`) exists, but `POST /api/processing/tasks` currently only accepts `protection_type` and `blur_intensity`.
* **Requirement:**
  * Support the 3 user selection modes:
    * `all`: protect all detected entities.
    * `selected_only`: protect specific entity IDs (`selected_entity_ids: [1, 2]`).
    * `all_except_selected`: protect all entities except specified exceptions (`excluded_entity_ids: [3]`).
  * Support concealment techniques:
    * `blur` (with blur intensity)
    * `pixelate` (with pixelation block size)
    * `solid_mask` (blackout mask)

### 4. Background Processing Execution & Output Serving
* **Current Status:** `POST /api/processing/tasks` creates a row with `status='pending'`, but the background pipeline that executes detection, redaction, and updates progress to `100.0` is still under development.
* **Requirement:**
  * Run the redaction pipeline in the background and update `ProcessingTask.status = "completed"`.
  * Store the output file path in `PROCESSED_MEDIA` table.
  * Provide a download/stream endpoint: **`GET /api/processing/tasks/{task_id}/download`** or **`GET /api/processed-media/{processed_id}/stream`** so the frontend preview player and "Export Protected Media" button can stream and download the resulting file.

---

## 3. CORS Configuration Reminder

Ensure FastAPI has CORS properly configured in `backend/app/main.py` for the Vite development server:
```python
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
```
*(Currently `backend/app/main.py` allows `["*"]`, which is already compatible with development).*
