# BistroOps - Enterprise Restaurant Management System

A production-ready, full-stack restaurant management platform built with **Python (FastAPI + SQLite)** and **TypeScript (React + Vite)**.

> **Zero Credentials Required**: No Docker needed, no external cloud dependencies, no API keys, and no live credentials. Operates completely offline with local SQLite. All seed profiles use mock demo names and fictional contact info.

---

## 🚀 Key Modules & Capabilities

1. **Operations & Revenue Dashboard**: Real-time sales, tax collected, tips, table occupancy, active orders, and category revenue analytics.
2. **Floor & Dining Tables Layout**: Real-time multi-zone table management (*Main Dining, Patio, Rooftop, Bar, Private Room*) with live statuses (`AVAILABLE`, `OCCUPIED`, `RESERVED`, `CLEANING`, `OUT_OF_SERVICE`) and QR codes.
3. **Live Kitchen Display System (KDS)**: Dine-in, Takeaway, and Delivery ticketing with per-dish cooking progression (`PENDING ➔ COOKING ➔ READY ➔ SERVED ➔ BILLED`).
4. **Menu Engineering & Recipes**: Dish catalog with margins, target food costs, prep times, calories, and allergen flags (Vegan, Veg, Gluten-Free).
5. **Reservations Booking System**: Customer booking schedule with party sizes, timestamps, special requests, and auto-table assignment.
6. **Inventory Stock Tracking & Alerts**: SKU tracking with low-stock warnings, unit valuations, and stock adjustments with audit logs.
7. **Staff HR & Shift Attendance**: Employee directory across roles (*Manager, Head Chef, Line Cook, Server, Bartender, Host*) and shift clock-in/out records.
8. **Customer CRM & VIP Loyalty Club**: Member tiering (*Bronze, Silver, Gold, Platinum VIP*), automated point rewards, and multi-factor guest feedback reviews.
9. **Logistics & Purchase Orders (PO)**: Vendor directory with payment terms (*NET15, NET30, NET60, COD*) and multi-item PO generation.
10. **Billing & Kitchen Spoilage Log**: Settled receipts ledger and food waste logs with financial loss calculations.

---

## 🛠 Project Structure

```
restaurnat-management/
├── backend/
│   ├── database.py         # SQLite schema (17 tables), relations & seed records
│   ├── main.py             # FastAPI entry point & CORS configuration
│   ├── router.py           # Enterprise REST API endpoints
│   ├── schemas.py          # Pydantic validation schemas
│   └── requirements.txt    # Backend Python package requirements
├── frontend/
│   ├── src/
│   │   ├── views/          # Modular views (Dashboard, Tables, KDS, Menu, Staff, etc.)
│   │   ├── App.tsx         # Main application navigation & checkout settlement
│   │   ├── api.ts          # Type-safe API client
│   │   ├── types.ts        # Comprehensive domain interfaces
│   │   └── index.css       # Responsive dark executive theme
│   ├── package.json
│   └── tsconfig.json
├── requirements.txt        # Root server requirements
├── start.sh                # One-click start script for both services
└── README.md
```

---

## 🏃 Getting Started & Running

### Prerequisites
- **Python**: 3.10 or higher
- **Node.js**: v18 or higher (with `npm`)

---

### Method 1: Using the All-in-One Start Script (Fastest)

```bash
chmod +x start.sh
./start.sh
```
This automatically boots:
- **Backend API**: `http://localhost:8000` (Swagger interactive docs at `http://localhost:8000/docs`)
- **Frontend App**: `http://localhost:5173`

---

### Method 2: Running Manually (Server / Local Development)

#### 1. Setup & Start Backend (FastAPI)
```bash
# Navigate to backend directory
cd backend

# Create and activate Python virtual environment
python3 -m venv venv
source venv/bin/activate    # On Windows: venv\Scripts\activate

# Install required packages
pip install -r requirements.txt

# Start the FastAPI server
uvicorn main:app --reload --port 8000
```
- API Base: `http://localhost:8000`
- Swagger Interactive Docs: `http://localhost:8000/docs`

#### 2. Setup & Start Frontend (React + TypeScript + Vite)
In a new terminal window:
```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start Vite development server
npm run dev
```
- Web Application: `http://localhost:5173`

---

### 📦 Building for Production

#### Build Frontend:
```bash
cd frontend
npm run build
```
Static assets will be compiled into `frontend/dist`.
