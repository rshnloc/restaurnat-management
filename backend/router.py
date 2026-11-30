from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import sqlite3
from database import get_db
from schemas import (
    TableCreate, TableUpdate, TableStatusUpdate,
    StaffCreate, StaffUpdate, StaffShiftCreate,
    SupplierCreate, SupplierUpdate,
    InventoryItemCreate, InventoryItemUpdate, InventoryAdjust,
    PurchaseOrderCreate, PurchaseOrderStatusUpdate,
    MenuCategoryCreate, MenuItemCreate, MenuItemUpdate,
    CustomerCreate, CustomerUpdate,
    ReservationCreate, ReservationUpdate, ReservationStatusUpdate,
    OrderCreate, OrderStatusUpdate, OrderItemStatusUpdate,
    PaymentCreate, FeedbackCreate, WasteLogCreate
)
from datetime import datetime

router = APIRouter()

# ========================================================
# 1. DASHBOARD & COMPREHENSIVE ANALYTICS
# ========================================================

@router.get("/dashboard/overview")
def get_dashboard_overview():
    with get_db() as conn:
        cursor = conn.cursor()

        # Tables breakdown
        cursor.execute("SELECT COUNT(*) as total FROM dining_tables")
        total_tables = cursor.fetchone()["total"]

        cursor.execute("SELECT status, COUNT(*) as count FROM dining_tables GROUP BY status")
        tables_by_status = {row["status"]: row["count"] for row in cursor.fetchall()}

        # Live Kitchen & Order Stats
        cursor.execute("SELECT COUNT(*) as active_orders FROM orders WHERE status IN ('PENDING', 'PREPARING', 'READY', 'SERVED')")
        active_orders = cursor.fetchone()["active_orders"]

        cursor.execute("SELECT COUNT(*) as pending_items FROM order_items WHERE item_status IN ('PENDING', 'COOKING')")
        pending_kitchen_items = cursor.fetchone()["pending_items"]

        # Sales & Financials
        cursor.execute("SELECT COALESCE(SUM(total_amount), 0) as gross_sales, COALESCE(SUM(tax_amount), 0) as total_tax, COALESCE(SUM(discount_amount), 0) as total_discount FROM orders WHERE status != 'CANCELLED'")
        sales_row = cursor.fetchone()
        gross_sales = round(sales_row["gross_sales"], 2)
        total_tax = round(sales_row["total_tax"], 2)
        total_discount = round(sales_row["total_discount"], 2)

        cursor.execute("SELECT COALESCE(SUM(tip_amount), 0) as tips FROM payments WHERE status = 'SETTLED'")
        total_tips = round(cursor.fetchone()["tips"], 2)

        # Inventory Alerts
        cursor.execute("SELECT COUNT(*) as low_stock FROM inventory_items WHERE current_stock <= min_threshold")
        low_stock_count = cursor.fetchone()["low_stock"]

        # Reservations
        cursor.execute("SELECT COUNT(*) as confirmed FROM reservations WHERE status = 'CONFIRMED'")
        confirmed_reservations = cursor.fetchone()["confirmed"]

        # Active Staff On Duty
        cursor.execute("SELECT COUNT(*) as active_staff FROM staff WHERE status = 'ACTIVE'")
        active_staff = cursor.fetchone()["active_staff"]

        # Customer Ratings
        cursor.execute("SELECT AVG(food_rating) as avg_food, AVG(service_rating) as avg_service, AVG(ambiance_rating) as avg_ambiance, COUNT(*) as review_count FROM feedback")
        feedback_row = cursor.fetchone()
        avg_rating = round((((feedback_row["avg_food"] or 5.0) + (feedback_row["avg_service"] or 5.0) + (feedback_row["avg_ambiance"] or 5.0)) / 3.0), 1)

        return {
            "total_tables": total_tables,
            "tables_by_status": tables_by_status,
            "occupied_tables": tables_by_status.get("OCCUPIED", 0),
            "available_tables": tables_by_status.get("AVAILABLE", 0),
            "reserved_tables": tables_by_status.get("RESERVED", 0),
            "active_orders": active_orders,
            "pending_kitchen_items": pending_kitchen_items,
            "gross_sales": gross_sales,
            "total_tax": total_tax,
            "total_discount": total_discount,
            "total_tips": total_tips,
            "low_stock_count": low_stock_count,
            "confirmed_reservations": confirmed_reservations,
            "active_staff": active_staff,
            "average_rating": avg_rating,
            "total_reviews": feedback_row["review_count"]
        }

@router.get("/dashboard/sales-breakdown")
def get_sales_breakdown():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT m.category, SUM(oi.quantity) as total_quantity, SUM(oi.quantity * oi.item_price) as category_revenue
            FROM order_items oi
            JOIN menu_items m ON oi.menu_item_id = m.id
            JOIN orders o ON oi.order_id = o.id
            WHERE o.status != 'CANCELLED'
            GROUP BY m.category
            ORDER BY category_revenue DESC
        """)
        categories = [dict(r) for r in cursor.fetchall()]

        cursor.execute("""
            SELECT m.name, SUM(oi.quantity) as total_sold, SUM(oi.quantity * oi.item_price) as item_revenue
            FROM order_items oi
            JOIN menu_items m ON oi.menu_item_id = m.id
            JOIN orders o ON oi.order_id = o.id
            WHERE o.status != 'CANCELLED'
            GROUP BY m.id, m.name
            ORDER BY total_sold DESC
            LIMIT 5
        """)
        top_sellers = [dict(r) for r in cursor.fetchall()]

        return {
            "by_category": categories,
            "top_selling_items": top_sellers
        }

# ========================================================
# 2. TABLES & FLOOR SEATING
# ========================================================

@router.get("/tables")
def get_tables(location: Optional[str] = None):
    with get_db() as conn:
        cursor = conn.cursor()
        if location:
            cursor.execute("SELECT * FROM dining_tables WHERE location = ? ORDER BY table_number ASC", (location,))
        else:
            cursor.execute("SELECT * FROM dining_tables ORDER BY location, table_number ASC")
        return [dict(row) for row in cursor.fetchall()]

@router.post("/tables")
def create_table(payload: TableCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        try:
            qr = payload.qr_code or f"QR-{payload.table_number.upper().replace(' ', '')}"
            cursor.execute("""
                INSERT INTO dining_tables (table_number, capacity, status, location, qr_code, min_spend)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (payload.table_number, payload.capacity, payload.status, payload.location, qr, payload.min_spend))
            conn.commit()
            return {"id": cursor.lastrowid, **payload.dict(), "qr_code": qr}
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=400, detail="Table number already exists.")

@router.patch("/tables/{table_id}/status")
def update_table_status(table_id: int, payload: TableStatusUpdate):
    valid_statuses = ['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING', 'OUT_OF_SERVICE']
    if payload.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of {valid_statuses}")
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("UPDATE dining_tables SET status = ? WHERE id = ?", (payload.status, table_id))
        conn.commit()
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Table not found.")
        return {"id": table_id, "status": payload.status}

@router.delete("/tables/{table_id}")
def delete_table(table_id: int):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM dining_tables WHERE id = ?", (table_id,))
        conn.commit()
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Table not found.")
        return {"status": "success", "deleted_id": table_id}

# ========================================================
# 3. STAFF & HR
# ========================================================

@router.get("/staff")
def get_staff_members(role: Optional[str] = None):
    with get_db() as conn:
        cursor = conn.cursor()
        if role:
            cursor.execute("SELECT * FROM staff WHERE role = ? ORDER BY full_name ASC", (role,))
        else:
            cursor.execute("SELECT * FROM staff ORDER BY role, full_name ASC")
        return [dict(r) for r in cursor.fetchall()]

@router.post("/staff")
def create_staff(payload: StaffCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        try:
            cursor.execute("""
                INSERT INTO staff (staff_code, full_name, email, phone, role, hourly_rate, status, hired_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (payload.staff_code, payload.full_name, payload.email, payload.phone, payload.role, payload.hourly_rate, payload.status, payload.hired_date))
            conn.commit()
            return {"id": cursor.lastrowid, **payload.dict()}
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=400, detail="Staff code or email already exists.")

@router.patch("/staff/{staff_id}")
def update_staff(staff_id: int, payload: StaffUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        updates = []
        params = []
        for key, value in payload.dict(exclude_unset=True).items():
            if value is not None:
                updates.append(f"{key} = ?")
                params.append(value)
        if not updates:
            return {"status": "no change"}
        params.append(staff_id)
        cursor.execute(f"UPDATE staff SET {', '.join(updates)} WHERE id = ?", params)
        conn.commit()
        return {"id": staff_id, "status": "updated"}

@router.get("/staff/shifts")
def get_staff_shifts(staff_id: Optional[int] = None):
    with get_db() as conn:
        cursor = conn.cursor()
        query = """
            SELECT sh.*, s.full_name, s.role, s.hourly_rate
            FROM staff_shifts sh
            JOIN staff s ON sh.staff_id = s.id
        """
        if staff_id:
            query += " WHERE sh.staff_id = ? ORDER BY sh.shift_date DESC"
            cursor.execute(query, (staff_id,))
        else:
            query += " ORDER BY sh.shift_date DESC, sh.clock_in DESC LIMIT 50"
            cursor.execute(query)
        return [dict(r) for r in cursor.fetchall()]

@router.post("/staff/shifts")
def create_staff_shift(payload: StaffShiftCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO staff_shifts (staff_id, shift_date, clock_in, clock_out, break_minutes, tips_collected, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (payload.staff_id, payload.shift_date, payload.clock_in, payload.clock_out, payload.break_minutes, payload.tips_collected, payload.status))
        conn.commit()
        return {"id": cursor.lastrowid, **payload.dict()}

# ========================================================
# 4. SUPPLIERS & VENDORS
# ========================================================

@router.get("/suppliers")
def get_suppliers(category: Optional[str] = None):
    with get_db() as conn:
        cursor = conn.cursor()
        if category:
            cursor.execute("SELECT * FROM suppliers WHERE category = ? ORDER BY name ASC", (category,))
        else:
            cursor.execute("SELECT * FROM suppliers ORDER BY name ASC")
        return [dict(r) for r in cursor.fetchall()]

@router.post("/suppliers")
def create_supplier(payload: SupplierCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO suppliers (name, contact_person, email, phone, address, category, payment_terms, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (payload.name, payload.contact_person, payload.email, payload.phone, payload.address, payload.category, payload.payment_terms, payload.status))
        conn.commit()
        return {"id": cursor.lastrowid, **payload.dict()}

@router.patch("/suppliers/{supplier_id}")
def update_supplier(supplier_id: int, payload: SupplierUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        updates = []
        params = []
        for key, value in payload.dict(exclude_unset=True).items():
            if value is not None:
                updates.append(f"{key} = ?")
                params.append(value)
        if not updates:
            return {"status": "no change"}
        params.append(supplier_id)
        cursor.execute(f"UPDATE suppliers SET {', '.join(updates)} WHERE id = ?", params)
        conn.commit()
        return {"id": supplier_id, "status": "updated"}

# ========================================================
# 5. INVENTORY & STOCK TRACKING
# ========================================================

@router.get("/inventory")
def get_inventory(low_stock_only: bool = False):
    with get_db() as conn:
        cursor = conn.cursor()
        query = """
            SELECT i.*, s.name as supplier_name, s.phone as supplier_phone
            FROM inventory_items i
            LEFT JOIN suppliers s ON i.supplier_id = s.id
        """
        if low_stock_only:
            query += " WHERE i.current_stock <= i.min_threshold ORDER BY i.current_stock ASC"
            cursor.execute(query)
        else:
            query += " ORDER BY i.category, i.name ASC"
            cursor.execute(query)
        return [dict(r) for r in cursor.fetchall()]

@router.post("/inventory")
def create_inventory_item(payload: InventoryItemCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        now_str = payload.last_restocked or datetime.now().strftime("%Y-%m-%d")
        try:
            cursor.execute("""
                INSERT INTO inventory_items (sku, name, category, unit, current_stock, min_threshold, ideal_stock, unit_cost, supplier_id, last_restocked)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (payload.sku, payload.name, payload.category, payload.unit, payload.current_stock, payload.min_threshold, payload.ideal_stock, payload.unit_cost, payload.supplier_id, now_str))
            conn.commit()
            return {"id": cursor.lastrowid, **payload.dict()}
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=400, detail="SKU already exists.")

@router.patch("/inventory/{item_id}/adjust")
def adjust_inventory_stock(item_id: int, payload: InventoryAdjust):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT current_stock FROM inventory_items WHERE id = ?", (item_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Item not found.")
        new_stock = max(0.0, row["current_stock"] + payload.quantity_delta)
        cursor.execute("UPDATE inventory_items SET current_stock = ?, last_restocked = ? WHERE id = ?", (new_stock, datetime.now().strftime("%Y-%m-%d"), item_id))
        conn.commit()
        return {"id": item_id, "new_stock": new_stock, "delta": payload.quantity_delta, "reason": payload.reason}

@router.delete("/inventory/{item_id}")
def delete_inventory_item(item_id: int):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM inventory_items WHERE id = ?", (item_id,))
        conn.commit()
        return {"status": "deleted", "id": item_id}

# ========================================================
# 6. PURCHASE ORDERS
# ========================================================

@router.get("/purchase-orders")
def get_purchase_orders():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT po.*, s.name as supplier_name
            FROM purchase_orders po
            JOIN suppliers s ON po.supplier_id = s.id
            ORDER BY po.id DESC
        """)
        orders = [dict(r) for r in cursor.fetchall()]
        for po in orders:
            cursor.execute("""
                SELECT poi.*, i.name as item_name, i.unit
                FROM purchase_order_items poi
                JOIN inventory_items i ON poi.inventory_item_id = i.id
                WHERE poi.po_id = ?
            """, (po["id"],))
            po["items"] = [dict(item) for item in cursor.fetchall()]
        return orders

@router.post("/purchase-orders")
def create_purchase_order(payload: PurchaseOrderCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        total_cost = sum(it.quantity_ordered * it.unit_cost for it in payload.items)
        cursor.execute("""
            INSERT INTO purchase_orders (po_number, supplier_id, order_date, expected_date, status, total_cost, notes)
            VALUES (?, ?, ?, ?, 'PENDING', ?, ?)
        """, (payload.po_number, payload.supplier_id, payload.order_date, payload.expected_date, total_cost, payload.notes))
        conn.commit()
        po_id = cursor.lastrowid
        for item in payload.items:
            cursor.execute("""
                INSERT INTO purchase_order_items (po_id, inventory_item_id, quantity_ordered, unit_cost)
                VALUES (?, ?, ?, ?)
            """, (po_id, item.inventory_item_id, item.quantity_ordered, item.unit_cost))
        conn.commit()
        return {"id": po_id, "po_number": payload.po_number, "total_cost": total_cost, "status": "PENDING"}

@router.patch("/purchase-orders/{po_id}/status")
def update_purchase_order_status(po_id: int, payload: PurchaseOrderStatusUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT status FROM purchase_orders WHERE id = ?", (po_id,))
        po = cursor.fetchone()
        if not po:
            raise HTTPException(status_code=404, detail="Purchase order not found.")

        # If marking RECEIVED, increment inventory stocks
        if payload.status == "RECEIVED" and po["status"] != "RECEIVED":
            cursor.execute("SELECT * FROM purchase_order_items WHERE po_id = ?", (po_id,))
            items = cursor.fetchall()
            for it in items:
                cursor.execute("""
                    UPDATE inventory_items 
                    SET current_stock = current_stock + ?, last_restocked = ?
                    WHERE id = ?
                """, (it["quantity_ordered"], datetime.now().strftime("%Y-%m-%d"), it["inventory_item_id"]))
            cursor.execute("UPDATE purchase_orders SET status = ?, delivery_date = ? WHERE id = ?", (payload.status, datetime.now().strftime("%Y-%m-%d"), po_id))
        else:
            cursor.execute("UPDATE purchase_orders SET status = ? WHERE id = ?", (payload.status, po_id))

        conn.commit()
        return {"id": po_id, "status": payload.status}

# ========================================================
# 7. MENU & CATEGORIES
# ========================================================

@router.get("/menu/categories")
def get_menu_categories():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM menu_categories WHERE is_active = 1 ORDER BY display_order ASC")
        return [dict(r) for r in cursor.fetchall()]

@router.post("/menu/categories")
def create_menu_category(payload: MenuCategoryCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        try:
            cursor.execute("""
                INSERT INTO menu_categories (name, display_order, is_active, icon)
                VALUES (?, ?, ?, ?)
            """, (payload.name, payload.display_order, int(payload.is_active), payload.icon))
            conn.commit()
            return {"id": cursor.lastrowid, **payload.dict()}
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=400, detail="Category already exists.")

@router.get("/menu")
def get_menu(category: Optional[str] = None):
    with get_db() as conn:
        cursor = conn.cursor()
        if category and category != "All":
            cursor.execute("SELECT * FROM menu_items WHERE category = ? ORDER BY id ASC", (category,))
        else:
            cursor.execute("SELECT * FROM menu_items ORDER BY category, id ASC")
        return [dict(r) for r in cursor.fetchall()]

@router.post("/menu")
def create_menu_item(payload: MenuItemCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO menu_items (name, description, category, price, cost_price, is_available, prep_time_minutes, calories, allergens, is_vegan, is_vegetarian, is_gluten_free)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (payload.name, payload.description, payload.category, payload.price, payload.cost_price, int(payload.is_available), payload.prep_time_minutes, payload.calories, payload.allergens, int(payload.is_vegan), int(payload.is_vegetarian), int(payload.is_gluten_free)))
        conn.commit()
        return {"id": cursor.lastrowid, **payload.dict()}

@router.put("/menu/{item_id}/toggle-availability")
def toggle_menu_availability(item_id: int):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT is_available FROM menu_items WHERE id = ?", (item_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Item not found.")
        new_val = 0 if row["is_available"] else 1
        cursor.execute("UPDATE menu_items SET is_available = ? WHERE id = ?", (new_val, item_id))
        conn.commit()
        return {"id": item_id, "is_available": bool(new_val)}

@router.delete("/menu/{item_id}")
def delete_menu_item(item_id: int):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM menu_items WHERE id = ?", (item_id,))
        conn.commit()
        return {"status": "deleted", "id": item_id}

# ========================================================
# 8. CUSTOMERS & CRM
# ========================================================

@router.get("/customers")
def get_customers(tier: Optional[str] = None):
    with get_db() as conn:
        cursor = conn.cursor()
        if tier:
            cursor.execute("SELECT * FROM customers WHERE tier = ? ORDER BY loyalty_points DESC", (tier,))
        else:
            cursor.execute("SELECT * FROM customers ORDER BY loyalty_points DESC")
        return [dict(r) for r in cursor.fetchall()]

@router.post("/customers")
def create_customer(payload: CustomerCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        now_str = datetime.now().strftime("%Y-%m-%d")
        try:
            cursor.execute("""
                INSERT INTO customers (customer_code, full_name, email, phone, loyalty_points, tier, notes, registered_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (payload.customer_code, payload.full_name, payload.email, payload.phone, payload.loyalty_points, payload.tier, payload.notes, now_str))
            conn.commit()
            return {"id": cursor.lastrowid, **payload.dict()}
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=400, detail="Customer code or email already exists.")

@router.patch("/customers/{customer_id}")
def update_customer(customer_id: int, payload: CustomerUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        updates = []
        params = []
        for key, value in payload.dict(exclude_unset=True).items():
            if value is not None:
                updates.append(f"{key} = ?")
                params.append(value)
        if not updates:
            return {"status": "no change"}
        params.append(customer_id)
        cursor.execute(f"UPDATE customers SET {', '.join(updates)} WHERE id = ?", params)
        conn.commit()
        return {"id": customer_id, "status": "updated"}

# ========================================================
# 9. RESERVATIONS
# ========================================================

@router.get("/reservations")
def get_reservations():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT r.*, t.table_number, t.location as table_location
            FROM reservations r
            LEFT JOIN dining_tables t ON r.table_id = t.id
            ORDER BY r.reservation_time ASC
        """)
        return [dict(r) for r in cursor.fetchall()]

@router.post("/reservations")
def create_reservation(payload: ReservationCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
        cursor.execute("""
            INSERT INTO reservations (customer_id, customer_name, customer_email, customer_phone, guest_count, reservation_time, table_id, status, special_requests, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?, ?)
        """, (payload.customer_id, payload.customer_name, payload.customer_email, payload.customer_phone, payload.guest_count, payload.reservation_time, payload.table_id, payload.special_requests, now_str))
        conn.commit()
        res_id = cursor.lastrowid
        if payload.table_id:
            cursor.execute("UPDATE dining_tables SET status = 'RESERVED' WHERE id = ?", (payload.table_id,))
            conn.commit()
        return {"id": res_id, **payload.dict(), "status": "CONFIRMED"}

@router.patch("/reservations/{res_id}/status")
def update_reservation_status(res_id: int, payload: ReservationStatusUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT table_id, status FROM reservations WHERE id = ?", (res_id,))
        res = cursor.fetchone()
        if not res:
            raise HTTPException(status_code=404, detail="Reservation not found.")

        cursor.execute("UPDATE reservations SET status = ? WHERE id = ?", (payload.status, res_id))

        # Adjust table state based on reservation progression
        if payload.status == "SEATED" and res["table_id"]:
            cursor.execute("UPDATE dining_tables SET status = 'OCCUPIED' WHERE id = ?", (res["table_id"],))
        elif payload.status in ("COMPLETED", "CANCELLED", "NO_SHOW") and res["table_id"]:
            cursor.execute("UPDATE dining_tables SET status = 'AVAILABLE' WHERE id = ?", (res["table_id"],))

        conn.commit()
        return {"id": res_id, "status": payload.status}

# ========================================================
# 10. ORDERS & KITCHEN DISPLAY (KDS)
# ========================================================

@router.get("/orders")
def get_orders(status: Optional[str] = None):
    with get_db() as conn:
        cursor = conn.cursor()
        query = """
            SELECT o.*, t.table_number, s.full_name as server_name
            FROM orders o
            LEFT JOIN dining_tables t ON o.table_id = t.id
            LEFT JOIN staff s ON o.server_id = s.id
        """
        if status and status != "ALL":
            query += " WHERE o.status = ? ORDER BY o.id DESC"
            cursor.execute(query, (status,))
        else:
            query += " ORDER BY o.id DESC"
            cursor.execute(query)
        orders = [dict(r) for r in cursor.fetchall()]

        for order in orders:
            cursor.execute("""
                SELECT oi.*, m.name as item_name, m.prep_time_minutes
                FROM order_items oi
                JOIN menu_items m ON oi.menu_item_id = m.id
                WHERE oi.order_id = ?
            """, (order["id"],))
            order["items"] = [dict(it) for it in cursor.fetchall()]
        return orders

@router.post("/orders")
def create_order(payload: OrderCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        now_dt = datetime.now()
        order_num = f"ORD-{now_dt.strftime('%Y%m%d')}-{int(now_dt.timestamp()) % 10000:04d}"
        now_str = now_dt.strftime("%Y-%m-%d %H:%M")

        # Resolve items and compute totals
        subtotal = 0.0
        resolved_items = []
        for item in payload.items:
            cursor.execute("SELECT price, name FROM menu_items WHERE id = ?", (item.menu_item_id,))
            menu_row = cursor.fetchone()
            if not menu_row:
                raise HTTPException(status_code=400, detail=f"Menu item {item.menu_item_id} not found.")
            price = menu_row["price"]
            subtotal += price * item.quantity
            resolved_items.append((item.menu_item_id, item.quantity, price, item.notes))

        tax_rate = 0.08
        tax_amount = round(subtotal * tax_rate, 2)
        total_amount = round(subtotal + tax_amount, 2)

        cursor.execute("""
            INSERT INTO orders (order_number, table_id, server_id, customer_id, order_type, status, subtotal, tax_rate, tax_amount, total_amount, customer_name, created_at)
            VALUES (?, ?, ?, ?, ?, 'PENDING', ?, ?, ?, ?, ?, ?)
        """, (order_num, payload.table_id, payload.server_id, payload.customer_id, payload.order_type, subtotal, tax_rate, tax_amount, total_amount, payload.customer_name, now_str))
        conn.commit()
        order_id = cursor.lastrowid

        for m_id, qty, price, notes in resolved_items:
            cursor.execute("""
                INSERT INTO order_items (order_id, menu_item_id, quantity, item_price, notes, item_status)
                VALUES (?, ?, ?, ?, ?, 'PENDING')
            """, (order_id, m_id, qty, price, notes))

        if payload.table_id:
            cursor.execute("UPDATE dining_tables SET status = 'OCCUPIED' WHERE id = ?", (payload.table_id,))

        conn.commit()
        return {"id": order_id, "order_number": order_num, "total_amount": total_amount, "status": "PENDING"}

@router.patch("/orders/{order_id}/status")
def update_order_status(order_id: int, payload: OrderStatusUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT table_id FROM orders WHERE id = ?", (order_id,))
        order = cursor.fetchone()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found.")

        completed_at = datetime.now().strftime("%Y-%m-%d %H:%M") if payload.status == "COMPLETED" else None
        cursor.execute("UPDATE orders SET status = ?, completed_at = ? WHERE id = ?", (payload.status, completed_at, order_id))

        if payload.status in ("COMPLETED", "CANCELLED") and order["table_id"]:
            cursor.execute("UPDATE dining_tables SET status = 'AVAILABLE' WHERE id = ?", (order["table_id"],))

        conn.commit()
        return {"id": order_id, "status": payload.status}

@router.patch("/order-items/{item_id}/status")
def update_order_item_status(item_id: int, payload: OrderItemStatusUpdate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("UPDATE order_items SET item_status = ? WHERE id = ?", (payload.item_status, item_id))
        conn.commit()
        return {"id": item_id, "item_status": payload.item_status}

# ========================================================
# 11. PAYMENTS & BILLING
# ========================================================

@router.get("/payments")
def get_payments():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT p.*, o.order_number, o.customer_name
            FROM payments p
            JOIN orders o ON p.order_id = o.id
            ORDER BY p.id DESC
        """)
        return [dict(r) for r in cursor.fetchall()]

@router.post("/payments")
def record_payment(payload: PaymentCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT total_amount, customer_id FROM orders WHERE id = ?", (payload.order_id,))
        order = cursor.fetchone()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found.")

        receipt_num = f"REC-{int(datetime.now().timestamp()) % 100000:05d}"
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M")

        cursor.execute("""
            INSERT INTO payments (receipt_number, order_id, amount, payment_method, tip_amount, status, transaction_time)
            VALUES (?, ?, ?, ?, ?, 'SETTLED', ?)
        """, (receipt_num, payload.order_id, payload.amount, payload.payment_method, payload.tip_amount, now_str))

        cursor.execute("UPDATE orders SET payment_status = 'PAID', status = 'COMPLETED', completed_at = ? WHERE id = ?", (now_str, payload.order_id))

        # Award loyalty points if customer exists (1 point per dollar spent)
        if order["customer_id"]:
            earned_points = int(order["total_amount"])
            cursor.execute("UPDATE customers SET loyalty_points = loyalty_points + ?, total_spent = total_spent + ? WHERE id = ?", (earned_points, order["total_amount"], order["customer_id"]))

        conn.commit()
        return {"receipt_number": receipt_num, "order_id": payload.order_id, "status": "SETTLED"}

# ========================================================
# 12. FEEDBACK & REVIEWS
# ========================================================

@router.get("/feedback")
def get_feedback():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM feedback ORDER BY id DESC")
        return [dict(r) for r in cursor.fetchall()]

@router.post("/feedback")
def submit_feedback(payload: FeedbackCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
        cursor.execute("""
            INSERT INTO feedback (order_id, customer_name, food_rating, service_rating, ambiance_rating, comments, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (payload.order_id, payload.customer_name, payload.food_rating, payload.service_rating, payload.ambiance_rating, payload.comments, now_str))
        conn.commit()
        return {"id": cursor.lastrowid, **payload.dict()}

# ========================================================
# 13. KITCHEN WASTE LOG
# ========================================================

@router.get("/waste-logs")
def get_waste_logs():
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            SELECT w.*, i.name as item_name, i.unit, i.unit_cost, (w.quantity_wasted * i.unit_cost) as financial_loss
            FROM waste_logs w
            JOIN inventory_items i ON w.inventory_item_id = i.id
            ORDER BY w.id DESC
        """)
        return [dict(r) for r in cursor.fetchall()]

@router.post("/waste-logs")
def create_waste_log(payload: WasteLogCreate):
    with get_db() as conn:
        cursor = conn.cursor()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M")
        cursor.execute("""
            INSERT INTO waste_logs (inventory_item_id, quantity_wasted, reason, reported_by, logged_at)
            VALUES (?, ?, ?, ?, ?)
        """, (payload.inventory_item_id, payload.quantity_wasted, payload.reason, payload.reported_by, now_str))
        
        # Deduct from inventory
        cursor.execute("UPDATE inventory_items SET current_stock = MAX(0.0, current_stock - ?) WHERE id = ?", (payload.quantity_wasted, payload.inventory_item_id))
        conn.commit()
        return {"id": cursor.lastrowid, **payload.dict()}
