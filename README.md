# BistroOps - Restaurant Management System

A full-stack restaurant management application built with **Python (FastAPI + SQLite)** and **TypeScript (React + Vite)**.

> **Zero Credentials Required**: No Docker, no external cloud dependencies, no API keys, and no real personal or confidential client data. All mock and sample records use test names, demo addresses, and placeholder contacts.

---

## 🚀 Key Features

1. **Operations Dashboard**:
   - Real-time KPI summaries: Total tables, currently occupied tables, active orders in kitchen, and total daily revenue.
   - Quick glances at live kitchen tickets and upcoming reservations.

2. **Floor & Dining Table Management**:
   - Interactive table layout status (`AVAILABLE`, `OCCUPIED`, `RESERVED`).
   - Create tables with specific capacities and locations (*Main Dining, Patio, Bar, Private Room*).
   - One-click seating, status toggling, and table freeing upon order completion.

3. **Menu Catalog**:
   - Manage categories: Appetizers, Mains, Desserts, Beverages.
   - Add new dishes with pricing, descriptions, and preparation times.
   - Mark items *Sold Out* / *Available* or delete items.

4. **Reservations Booking**:
   - Customer booking schedule with party sizes, timestamps, and special requests.
   - Link reservations to specific dining tables.
   - Status pipeline: *Confirmed* -> *Seated* -> *Completed* / *Cancelled*.

5. **Kitchen & Orders (KDS / POS)**:
   - Create dine-in or takeaway orders.
   - Multi-item selector with automatic pricing and subtotal calculations.
   - Live order workflow: `PENDING` ➔ `PREPARING` ➔ `READY` ➔ `SERVED` ➔ `COMPLETED (Billed)`.

---

## 🛠 Project Structure

```
restaurnat-management/
├── backend/
│   ├── main.py            # FastAPI REST API + SQLite database schema and seed data
│   ├── restaurant.db      # SQLite database (auto-generated)
│   └── venv/              # Python virtual environment
├── frontend/
│   ├── src/
│   │   ├── App.tsx        # Main application component & tabs
│   │   ├── api.ts         # Type-safe API client
│   │   ├── types.ts       # TypeScript interfaces
│   │   ├── index.css      # Custom dark modern styling
│   │   └── main.tsx
│   ├── package.json
│   └── tsconfig.json
├── start.sh               # One-click start script for both services
└── README.md
```

---

## 🏃 Running the Application

### Option A: Using the Start Script
```bash
chmod +x start.sh
./start.sh
```

### Option B: Running Manually

#### 1. Backend (FastAPI)
```bash
cd backend
./venv/bin/uvicorn main:app --reload --port 8000
```
- API Base: `http://localhost:8000`
- Swagger Interactive Docs: `http://localhost:8000/docs`

#### 2. Frontend (React + TypeScript)
```bash
cd frontend
npm run dev
```
- App UI: `http://localhost:5173`
