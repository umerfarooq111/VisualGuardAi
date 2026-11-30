# VisualGuard AI — Frontend

**VisualGuard AI: An AI-Based Visual Privacy Protection System**  
Final Year Project (FYP) Frontend built with React.js, Vite, and Tailwind CSS.

---

## 🚀 Getting Started

### 1. Prerequisites
* **Node.js** (v18 or higher recommended, tested on v24.13.1)
* **npm** (v9 or higher)
* **FastAPI Backend** running at `http://127.0.0.1:8000`

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure the API base URL points to your running FastAPI backend:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### 3. Installation
```bash
cd frontend
npm install
```

### 4. Running the Development Server
```bash
npm run dev
```
The application will be accessible at: `http://localhost:5173/`

### 5. Production Build
```bash
npm run build
npm run preview
```

---

## 📁 Architecture & Folder Structure

```
frontend/
├── src/
│   ├── assets/              # Static branding and icons
│   ├── components/          # Modular UI components
│   │   ├── common/          # Buttons, Badges, Modals, Spinners
│   │   ├── layout/          # Navbar, Footer, Status Banner
│   │   ├── upload/          # Drag-and-Drop, File Validation Feedback
│   │   ├── media/           # Media Library, Metadata Inspector
│   │   ├── detection/       # Category Selectors, Bounding Box Overlays
│   │   ├── protection/      # Blur, Pixelate, Solid Mask & Intensity Sliders
│   │   ├── processing/      # Task Status, Polling Indicators
│   │   └── preview/         # Protected Media Player, Comparison Slider, Export Button
│   ├── context/             # Global Media & Processing State
│   ├── hooks/               # Custom React Hooks
│   ├── services/            # Axios API Client & Services
│   │   ├── apiClient.js     # Configured Axios instance with interceptors
│   │   └── systemService.js # Health check & system diagnostics
│   └── utils/               # Formatting, constants, file validation
├── BACKEND_API_INTEGRATION_CHECKLIST.md # Backend teammate contract
├── .env.example             # Template environment variables
├── package.json             # Pure JavaScript dependencies
└── vite.config.js           # Vite + React + Tailwind CSS v4 config
```
