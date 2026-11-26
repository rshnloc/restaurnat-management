"""
Restaurant Management API
Full-featured backend with SQLite, handling:
- Menu Items (Categories, Pricing, Availability)
- Dining Tables & Floor Management (Capacity, Status)
- Reservations (Customer details, Time, Guest count)
- Orders & Billing (Items, Quantities, Status, Totals)
- Analytics / Dashboard Stats

NO external live credentials, API keys, or confidential client data.
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
import sqlite3
import os
from datetime import datetime

DATABASE_FILE = "restaurant.db"

app = FastAPI(
    title="Restaurant Management API",
    description="Backend API for managing menus, tables, reservations, and orders without external credentials.",
    version="1.0.0"
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Tables
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS dining_tables (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                table_number TEXT UNIQUE NOT NULL,
                capacity INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'AVAILABLE', -- AVAILABLE, OCCUPIED, RESERVED
                location TEXT NOT NULL DEFAULT 'Main Dining' -- Main Dining, Patio, Bar, Private Room
            )
        """)
        
        # Menu Items
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS menu_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                category TEXT NOT NULL, -- Appetizers, Mains, Desserts, Beverages
                price REAL NOT NULL,
                is_available BOOLEAN NOT NULL DEFAULT 1,
                prep_time_minutes INTEGER DEFAULT 15
            )
        """)
        
        # Reservations
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS reservations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_name TEXT NOT NULL,
                customer_email TEXT NOT NULL,
                customer_phone TEXT NOT NULL,
                guest_count INTEGER NOT NULL,
                reservation_time TEXT NOT NULL,
                table_id INTEGER,
                status TEXT NOT NULL DEFAULT 'CONFIRMED', -- CONFIRMED, SEATED, CANCELLED, COMPLETED
                special_requests TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY(table_id) REFERENCES dining_tables(id)
            )
        """)
        
        # Orders
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_number TEXT UNIQUE NOT NULL,
                table_id INTEGER,
                order_type TEXT NOT NULL DEFAULT 'DINE_IN', -- DINE_IN, TAKEAWAY
                status TEXT NOT NULL DEFAULT 'PENDING', -- PENDING, PREPARING, READY, SERVED, COMPLETED, CANCELLED
                total_amount REAL NOT NULL DEFAULT 0.0,
                customer_name TEXT DEFAULT 'Guest',
                created_at TEXT NOT NULL,
                FOREIGN KEY(table_id) REFERENCES dining_tables(id)
            )
        """)
        
        # Order Items
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL,
                menu_item_id INTEGER NOT NULL,
                quantity INTEGER NOT NULL,
                item_price REAL NOT NULL,
                FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY(menu_item_id) REFERENCES menu_items(id)
            )
        """)

        # Seed initial sample data if empty
        cursor.execute("SELECT COUNT(*) as cnt FROM menu_items")
        if cursor.fetchone()["cnt"] == 0:
            sample_menu = [
                ("Truffle Mushroom Bruschetta", "Toasted artisanal sourdough with sautéed wild mushrooms & truffle oil", "Appetizers", 12.50, 1, 10),
                ("Crispy Calamari", "Golden flash-fried calamari with house garlic aioli & lemon wedge", "Appetizers", 14.00, 1, 12),
                ("Prime Ribeye Steak 10oz", "Pan-seared rosemary garlic butter ribeye with roasted baby potatoes", "Mains", 32.00, 1, 20),
                ("Handmade Tagliatelle Bolognese", "Slow-cooked heritage beef ragù with parmesan and freshly made pasta", "Mains", 22.00, 1, 15),
                ("Pan-Seared Atlantic Salmon", "Herb-crusted salmon with asparagus puree and citrus emulsion", "Mains", 26.50, 1, 18),
                ("Classic Margherita Pizza", "San Marzano tomato sauce, fresh mozzarella, and sweet basil", "Mains", 16.00, 1, 14),
                ("Velvety Tiramisu", "Espresso-soaked savoiardi layered with mascarpone cream & cocoa", "Desserts", 9.50, 1, 5),
                ("Madagascar Vanilla Panna Cotta", "Silky cream served with seasonal berry compote", "Desserts", 8.50, 1, 5),
                ("Artisanal Mint Lemonade", "Freshly squeezed lemon, organic mint, and cane syrup", "Beverages", 5.00, 1, 3),
                ("Sparkling Berry Mocktail", "Muddled berries, lime, and sparkling elderflower tonic", "Beverages", 7.00, 1, 4)
            ]
            cursor.executemany("""
                INSERT INTO menu_items (name, description, category, price, is_available, prep_time_minutes)
                VALUES (?, ?, ?, ?, ?, ?)
            """, sample_menu)

        cursor.execute("SELECT COUNT(*) as cnt FROM dining_tables")
        if cursor.fetchone()["cnt"] == 0:
            sample_tables = [
                ("T-01", 2, "AVAILABLE", "Main Dining"),
                ("T-02", 4, "OCCUPIED", "Main Dining"),
                ("T-03", 4, "AVAILABLE", "Main Dining"),
                ("T-04", 6, "RESERVED", "Main Dining"),
                ("P-01", 2, "AVAILABLE", "Patio"),
                ("P-02", 4, "AVAILABLE", "Patio"),
                ("B-01", 2, "OCCUPIED", "Bar"),
                ("VIP-01", 8, "AVAILABLE", "Private Room")
            ]
            cursor.executemany("""
                INSERT INTO dining_tables (table_number, capacity, status, location)
                VALUES (?, ?, ?, ?)
            """, sample_tables)

        cursor.execute("SELECT COUNT(*) as cnt FROM reservations")
        if cursor.fetchone()["cnt"] == 0:
            now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
            sample_res = [
                ("Demo Guest Alex", "alex.demo@example.com", "+1-555-0101", 4, "2026-11-26 19:30", 4, "CONFIRMED", "Window seat requested", now_str),
                ("Demo Guest Taylor", "taylor.test@example.com", "+1-555-0102", 2, "2026-11-26 20:00", 1, "CONFIRMED", "Anniversary celebration", now_str)
            ]
            cursor.executemany("""
                INSERT INTO reservations (customer_name, customer_email, customer_phone, guest_count, reservation_time, table_id, status, special_requests, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, sample_res)

        cursor.execute("SELECT COUNT(*) as cnt FROM orders")
        if cursor.fetchone()["cnt"] == 0:
            now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
            cursor.execute("""
                INSERT INTO orders (order_number, table_id, order_type, status, total_amount, customer_name, created_at)
                VALUES ('ORD-1001', 2, 'DINE_IN', 'PREPARING', 54.00, 'Table 2 Guests', ?)
            """, (now_str,))
            order_id = cursor.lastrowid
            cursor.execute("INSERT INTO order_items (order_id, menu_item_id, quantity, item_price) VALUES (?, 3, 1, 32.00)", (order_id,))
            cursor.execute("INSERT INTO order_items (order_id, menu_item_id, quantity, item_price) VALUES (?, 4, 1, 22.00)", (order_id,))

        conn.commit()

init_db()

# --- Pydantic Models ---
class MenuItemCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    category: str
    price: float
    is_available: bool = True
    prep_time_minutes: int = 15

class TableCreate(BaseModel):
    table_number: str
    capacity: int
    status: str = "AVAILABLE"
    location: str = "Main Dining"

class TableStatusUpdate(BaseModel):
    status: str

class ReservationCreate(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: str
    guest_count: int
    reservation_time: str
    table_id: Optional[int] = None
    special_requests: Optional[str] = ""

class ReservationStatusUpdate(BaseModel):
    status: str

class OrderItemInput(BaseModel):
    menu_item_id: int
    quantity: int

class OrderCreate(BaseModel):
    table_id: Optional[int] = None
    order_type: str = "DINE_IN"
    customer_name: Optional[str] = "Demo Guest"
    items: List[OrderItemInput]

class OrderStatusUpdate(BaseModel):
    status: str

# --- Endpoints ---

@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": "Restaurant Management System", "timestamp": datetime.now().isoformat()}

# Dashboard / Analytics
@app.get("/api/dashboard/stats")
def get_dashboard_stats():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) as total FROM dining_tables")
        total_tables = cursor.fetchone()["total"]
        
        cursor.execute("SELECT COUNT(*) as occupied FROM dining_tables WHERE status='OCCUPIED'")
        occupied_tables = cursor.fetchone()["occupied"]
        
        cursor.execute("SELECT COUNT(*) as pending_orders FROM orders WHERE status IN ('PENDING', 'PREPARING')")
        active_orders = cursor.fetchone()["pending_orders"]
        
        cursor.execute("SELECT COALESCE(SUM(total_amount), 0) as today_sales FROM orders WHERE status != 'CANCELLED'")
        total_revenue = cursor.fetchone()["today_sales"]
        
        cursor.execute("SELECT COUNT(*) as count FROM reservations WHERE status='CONFIRMED'")
        upcoming_reservations = cursor.fetchone()["count"]

        return {
            "total_tables": total_tables,
            "occupied_tables": occupied_tables,
            "active_orders": active_orders,
            "total_revenue": round(total_revenue, 2),
            "upcoming_reservations": upcoming_reservations
        }

# Menu Endpoints
@app.get("/api/menu")
def get_menu(category: Optional[str] = None):
    with get_db() as conn:
        cursor = conn.cursor()
        if category:
            cursor.execute("SELECT * FROM menu_items WHERE category = ? ORDER BY id ASC", (category,))
        else:
            cursor.execute("SELECT * FROM menu_items ORDER BY category, id ASC")
        return [dict(row) for row in cursor.fetchall()]

@app.post("/api/menu")
def create_menu_item(item: MenuItemCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO menu_items (name, description, category, price, is_available, prep_time_minutes)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (item.name, item.description, item.category, item.price, item.is_available, item.prep_time_minutes))
        conn.commit()
        item_id = cursor.lastrowid
        cursor.execute("SELECT * FROM menu_items WHERE id = ?", (item_id,))
        return dict(cursor.fetchone())

@app.put("/api/menu/{item_id}/toggle-availability")
def toggle_menu_availability(item_id: int):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT is_available FROM menu_items WHERE id = ?", (item_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Menu item not found")
        new_status = 0 if row["is_available"] else 1
        cursor.execute("UPDATE menu_items SET is_available = ? WHERE id = ?", (new_status, item_id))
        conn.commit()
        return {"id": item_id, "is_available": bool(new_status)}

@app.delete("/api/menu/{item_id}")
def delete_menu_item(item_id: int):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM menu_items WHERE id = ?", (item_id,))
        conn.commit()
        return {"status": "success", "deleted_id": item_id}

# Tables Endpoints
@app.get("/api/tables")
def get_tables():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM dining_tables ORDER BY table_number ASC")
        return [dict(row) for row in cursor.fetchall()]

@app.post("/api/tables")
def create_table(tbl: TableCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        try:
            cursor.execute("""
                INSERT INTO dining_tables (table_number, capacity, status, location)
                VALUES (?, ?, ?, ?)
            """, (tbl.table_number, tbl.capacity, tbl.status, tbl.location))
            conn.commit()
            return {"id": cursor.lastrowid, **tbl.dict()}
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=400, detail="Table number already exists")

@app.patch("/api/tables/{table_id}/status")
def update_table_status(table_id: int, payload: TableStatusUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("UPDATE dining_tables SET status = ? WHERE id = ?", (payload.status, table_id))
        conn.commit()
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Table not found")
        return {"id": table_id, "status": payload.status}

# Reservations Endpoints
@app.get("/api/reservations")
def get_reservations():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT r.*, t.table_number 
            FROM reservations r
            LEFT JOIN dining_tables t ON r.table_id = t.id
            ORDER BY r.reservation_time ASC
        """)
        return [dict(row) for row in cursor.fetchall()]

@app.post("/api/reservations")
def create_reservation(res: ReservationCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
        cursor.execute("""
            INSERT INTO reservations (customer_name, customer_email, customer_phone, guest_count, reservation_time, table_id, status, special_requests, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 'CONFIRMED', ?, ?)
        """, (res.customer_name, res.customer_email, res.customer_phone, res.guest_count, res.reservation_time, res.table_id, res.special_requests, now_str))
        conn.commit()
        res_id = cursor.lastrowid
        
        # If assigned a table, mark it RESERVED
        if res.table_id:
            cursor.execute("UPDATE dining_tables SET status = 'RESERVED' WHERE id = ?", (res.table_id,))
            conn.commit()
            
        cursor.execute("SELECT * FROM reservations WHERE id = ?", (res_id,))
        return dict(cursor.fetchone())

@app.patch("/api/reservations/{reservation_id}/status")
def update_reservation_status(reservation_id: int, payload: ReservationStatusUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("UPDATE reservations SET status = ? WHERE id = ?", (payload.status, reservation_id))
        conn.commit()
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Reservation not found")
        return {"id": reservation_id, "status": payload.status}

# Orders Endpoints
@app.get("/api/orders")
def get_orders():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT o.*, t.table_number
            FROM orders o
            LEFT JOIN dining_tables t ON o.table_id = t.id
            ORDER BY o.id DESC
        """)
        orders = [dict(row) for row in cursor.fetchall()]
        
        # Fetch items for each order
        for order in orders:
            cursor.execute("""
                SELECT oi.*, m.name as item_name
                FROM order_items oi
                JOIN menu_items m ON oi.menu_item_id = m.id
                WHERE oi.order_id = ?
            """, (order["id"],))
            order["items"] = [dict(r) for r in cursor.fetchall()]
            
        return orders

@app.post("/api/orders")
def create_order(payload: OrderCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        order_number = f"ORD-{int(datetime.now().timestamp()) % 100000:05d}"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
        
        # Calculate total
        total_amount = 0.0
        resolved_items = []
        for item in payload.items:
            cursor.execute("SELECT price, name FROM menu_items WHERE id = ?", (item.menu_item_id,))
            menu_row = cursor.fetchone()
            if not menu_row:
                raise HTTPException(status_code=400, detail=f"Menu item {item.menu_item_id} not found")
            price = menu_row["price"]
            total_amount += price * item.quantity
            resolved_items.append((item.menu_item_id, item.quantity, price))
            
        cursor.execute("""
            INSERT INTO orders (order_number, table_id, order_type, status, total_amount, customer_name, created_at)
            VALUES (?, ?, ?, 'PENDING', ?, ?, ?)
        """, (order_number, payload.table_id, payload.order_type, total_amount, payload.customer_name, now_str))
        conn.commit()
        order_id = cursor.lastrowid
        
        for menu_item_id, qty, price in resolved_items:
            cursor.execute("""
                INSERT INTO order_items (order_id, menu_item_id, quantity, item_price)
                VALUES (?, ?, ?, ?)
            """, (order_id, menu_item_id, qty, price))
            
        if payload.table_id:
            cursor.execute("UPDATE dining_tables SET status = 'OCCUPIED' WHERE id = ?", (payload.table_id,))

        conn.commit()
        return {"id": order_id, "order_number": order_number, "total_amount": total_amount, "status": "PENDING"}

@app.patch("/api/orders/{order_id}/status")
def update_order_status(order_id: int, payload: OrderStatusUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("UPDATE orders SET status = ? WHERE id = ?", (payload.status, order_id))
        
        # If order completed or cancelled and table is associated, check whether to free table
        if payload.status in ('COMPLETED', 'CANCELLED'):
            cursor.execute("SELECT table_id FROM orders WHERE id = ?", (order_id,))
            row = cursor.fetchone()
            if row and row["table_id"]:
                cursor.execute("UPDATE dining_tables SET status = 'AVAILABLE' WHERE id = ?", (row["table_id"],))
                
        conn.commit()
        return {"id": order_id, "status": payload.status}
