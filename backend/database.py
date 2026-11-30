import sqlite3
import os
from datetime import datetime

DATABASE_FILE = os.path.join(os.path.dirname(__file__), "restaurant.db")

def get_db():
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    with get_db() as conn:
        cursor = conn.cursor()

        # 1. Dining Tables & Zones
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS dining_tables (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                table_number TEXT UNIQUE NOT NULL,
                capacity INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'AVAILABLE', -- AVAILABLE, OCCUPIED, RESERVED, CLEANING, OUT_OF_SERVICE
                location TEXT NOT NULL DEFAULT 'Main Dining', -- Main Dining, Patio, Rooftop, Bar, Private Room
                qr_code TEXT,
                assigned_waiter_id INTEGER,
                min_spend REAL DEFAULT 0.0
            )
        """)

        # 2. Staff & Human Resources
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS staff (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                staff_code TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'SERVER', -- MANAGER, HEAD_CHEF, LINE_COOK, SERVER, BARTENDER, HOST
                hourly_rate REAL NOT NULL DEFAULT 18.0,
                status TEXT NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, ON_LEAVE, TERMINATED
                hired_date TEXT NOT NULL
            )
        """)

        # 3. Staff Shifts & Clock-in/Clock-out
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS staff_shifts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                staff_id INTEGER NOT NULL,
                shift_date TEXT NOT NULL,
                clock_in TEXT,
                clock_out TEXT,
                break_minutes INTEGER DEFAULT 0,
                tips_collected REAL DEFAULT 0.0,
                status TEXT NOT NULL DEFAULT 'COMPLETED', -- SCHEDULED, CLOCKED_IN, COMPLETED
                FOREIGN KEY(staff_id) REFERENCES staff(id) ON DELETE CASCADE
            )
        """)

        # 4. Suppliers & Vendor Management
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS suppliers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                contact_person TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                address TEXT,
                category TEXT NOT NULL, -- Meat & Poultry, Produce, Seafood, Dairy, Bakery, Beverages, Dry Goods
                payment_terms TEXT DEFAULT 'NET30',
                status TEXT NOT NULL DEFAULT 'ACTIVE'
            )
        """)

        # 5. Inventory Items & Stock Tracking
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS inventory_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sku TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                unit TEXT NOT NULL, -- kg, liters, units, boxes, grams
                current_stock REAL NOT NULL DEFAULT 0.0,
                min_threshold REAL NOT NULL DEFAULT 5.0,
                ideal_stock REAL NOT NULL DEFAULT 20.0,
                unit_cost REAL NOT NULL DEFAULT 0.0,
                supplier_id INTEGER,
                last_restocked TEXT,
                FOREIGN KEY(supplier_id) REFERENCES suppliers(id)
            )
        """)

        # 6. Purchase Orders
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS purchase_orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                po_number TEXT UNIQUE NOT NULL,
                supplier_id INTEGER NOT NULL,
                order_date TEXT NOT NULL,
                expected_date TEXT,
                delivery_date TEXT,
                status TEXT NOT NULL DEFAULT 'PENDING', -- PENDING, ORDERED, RECEIVED, CANCELLED
                total_cost REAL NOT NULL DEFAULT 0.0,
                notes TEXT,
                FOREIGN KEY(supplier_id) REFERENCES suppliers(id)
            )
        """)

        # 7. Purchase Order Line Items
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS purchase_order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                po_id INTEGER NOT NULL,
                inventory_item_id INTEGER NOT NULL,
                quantity_ordered REAL NOT NULL,
                quantity_received REAL DEFAULT 0.0,
                unit_cost REAL NOT NULL,
                FOREIGN KEY(po_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
                FOREIGN KEY(inventory_item_id) REFERENCES inventory_items(id)
            )
        """)

        # 8. Menu Categories
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS menu_categories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                display_order INTEGER DEFAULT 0,
                is_active BOOLEAN DEFAULT 1,
                icon TEXT DEFAULT 'Utensils'
            )
        """)

        # 9. Menu Items
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS menu_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                category TEXT NOT NULL,
                price REAL NOT NULL,
                cost_price REAL DEFAULT 0.0,
                is_available BOOLEAN NOT NULL DEFAULT 1,
                prep_time_minutes INTEGER DEFAULT 15,
                calories INTEGER,
                allergens TEXT, -- e.g. Gluten, Dairy, Nuts
                is_vegan BOOLEAN DEFAULT 0,
                is_vegetarian BOOLEAN DEFAULT 0,
                is_gluten_free BOOLEAN DEFAULT 0
            )
        """)

        # 10. Recipe Ingredients (Bill of Materials)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS menu_item_ingredients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                menu_item_id INTEGER NOT NULL,
                inventory_item_id INTEGER NOT NULL,
                quantity_required REAL NOT NULL,
                FOREIGN KEY(menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
                FOREIGN KEY(inventory_item_id) REFERENCES inventory_items(id)
            )
        """)

        # 11. Customer CRM & Loyalty Members
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS customers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_code TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                loyalty_points INTEGER DEFAULT 0,
                tier TEXT NOT NULL DEFAULT 'BRONZE', -- BRONZE, SILVER, GOLD, PLATINUM
                total_spent REAL DEFAULT 0.0,
                notes TEXT,
                registered_at TEXT NOT NULL
            )
        """)

        # 12. Dining Reservations
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS reservations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_id INTEGER,
                customer_name TEXT NOT NULL,
                customer_email TEXT NOT NULL,
                customer_phone TEXT NOT NULL,
                guest_count INTEGER NOT NULL,
                reservation_time TEXT NOT NULL,
                table_id INTEGER,
                status TEXT NOT NULL DEFAULT 'CONFIRMED', -- CONFIRMED, SEATED, COMPLETED, CANCELLED, NO_SHOW
                special_requests TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY(customer_id) REFERENCES customers(id),
                FOREIGN KEY(table_id) REFERENCES dining_tables(id)
            )
        """)

        # 13. Orders (Kitchen / POS)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_number TEXT UNIQUE NOT NULL,
                table_id INTEGER,
                server_id INTEGER,
                customer_id INTEGER,
                order_type TEXT NOT NULL DEFAULT 'DINE_IN', -- DINE_IN, TAKEAWAY, DELIVERY
                status TEXT NOT NULL DEFAULT 'PENDING', -- PENDING, PREPARING, READY, SERVED, BILLED, COMPLETED, CANCELLED
                subtotal REAL NOT NULL DEFAULT 0.0,
                tax_rate REAL NOT NULL DEFAULT 0.08,
                tax_amount REAL NOT NULL DEFAULT 0.0,
                discount_amount REAL NOT NULL DEFAULT 0.0,
                total_amount REAL NOT NULL DEFAULT 0.0,
                payment_status TEXT NOT NULL DEFAULT 'UNPAID', -- UNPAID, PARTIAL, PAID, REFUNDED
                customer_name TEXT DEFAULT 'Guest',
                created_at TEXT NOT NULL,
                completed_at TEXT,
                FOREIGN KEY(table_id) REFERENCES dining_tables(id),
                FOREIGN KEY(server_id) REFERENCES staff(id),
                FOREIGN KEY(customer_id) REFERENCES customers(id)
            )
        """)

        # 14. Order Line Items
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL,
                menu_item_id INTEGER NOT NULL,
                quantity INTEGER NOT NULL,
                item_price REAL NOT NULL,
                notes TEXT,
                item_status TEXT NOT NULL DEFAULT 'PENDING', -- PENDING, COOKING, READY, SERVED
                FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY(menu_item_id) REFERENCES menu_items(id)
            )
        """)

        # 15. Payments & Billing Transactions
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                receipt_number TEXT UNIQUE NOT NULL,
                order_id INTEGER NOT NULL,
                amount REAL NOT NULL,
                payment_method TEXT NOT NULL DEFAULT 'CARD', -- CASH, CARD, DIGITAL_WALLET, GIFT_CARD
                tip_amount REAL DEFAULT 0.0,
                status TEXT NOT NULL DEFAULT 'SETTLED', -- SETTLED, VOIDED, REFUNDED
                transaction_time TEXT NOT NULL,
                FOREIGN KEY(order_id) REFERENCES orders(id)
            )
        """)

        # 16. Customer Feedback & Reviews
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER,
                customer_name TEXT NOT NULL,
                food_rating INTEGER NOT NULL, -- 1 to 5
                service_rating INTEGER NOT NULL, -- 1 to 5
                ambiance_rating INTEGER NOT NULL, -- 1 to 5
                comments TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY(order_id) REFERENCES orders(id)
            )
        """)

        # 17. Kitchen Wastage Log
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS waste_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                inventory_item_id INTEGER NOT NULL,
                quantity_wasted REAL NOT NULL,
                reason TEXT NOT NULL, -- EXPIRED, SPOILED, PREPARATION_ERROR, RETURNED_BY_GUEST
                reported_by TEXT NOT NULL,
                logged_at TEXT NOT NULL,
                FOREIGN KEY(inventory_item_id) REFERENCES inventory_items(id)
            )
        """)

        conn.commit()

        # Run database seeds if empty
        seed_data(conn)

def seed_data(conn):
    cursor = conn.cursor()

    # Seed Tables
    cursor.execute("SELECT COUNT(*) as cnt FROM dining_tables")
    if cursor.fetchone()["cnt"] == 0:
        sample_tables = [
            ("T-01", 2, "AVAILABLE", "Main Dining", "QR-T01", 0.0),
            ("T-02", 4, "OCCUPIED", "Main Dining", "QR-T02", 0.0),
            ("T-03", 4, "AVAILABLE", "Main Dining", "QR-T03", 0.0),
            ("T-04", 6, "RESERVED", "Main Dining", "QR-T04", 50.0),
            ("T-05", 2, "CLEANING", "Main Dining", "QR-T05", 0.0),
            ("P-01", 2, "AVAILABLE", "Patio", "QR-P01", 0.0),
            ("P-02", 4, "AVAILABLE", "Patio", "QR-P02", 0.0),
            ("P-03", 6, "AVAILABLE", "Patio", "QR-P03", 40.0),
            ("B-01", 1, "OCCUPIED", "Bar", "QR-B01", 0.0),
            ("B-02", 1, "OCCUPIED", "Bar", "QR-B02", 0.0),
            ("B-03", 2, "AVAILABLE", "Bar", "QR-B03", 0.0),
            ("R-01", 4, "AVAILABLE", "Rooftop", "QR-R01", 60.0),
            ("R-02", 4, "RESERVED", "Rooftop", "QR-R02", 60.0),
            ("VIP-01", 8, "AVAILABLE", "Private Room", "QR-VIP01", 150.0),
            ("VIP-02", 12, "AVAILABLE", "Private Room", "QR-VIP02", 250.0),
        ]
        cursor.executemany("""
            INSERT INTO dining_tables (table_number, capacity, status, location, qr_code, min_spend)
            VALUES (?, ?, ?, ?, ?, ?)
        """, sample_tables)

    # Seed Staff
    cursor.execute("SELECT COUNT(*) as cnt FROM staff")
    if cursor.fetchone()["cnt"] == 0:
        sample_staff = [
            ("EMP-101", "Marcus Vance", "marcus.v@demo-restaurant.com", "+1-555-0201", "MANAGER", 35.0, "ACTIVE", "2024-01-15"),
            ("EMP-102", "Chef Elena Rostova", "elena.r@demo-restaurant.com", "+1-555-0202", "HEAD_CHEF", 38.0, "ACTIVE", "2024-02-01"),
            ("EMP-103", "David Kim", "david.k@demo-restaurant.com", "+1-555-0203", "LINE_COOK", 22.0, "ACTIVE", "2024-04-10"),
            ("EMP-104", "Sophia Rossi", "sophia.r@demo-restaurant.com", "+1-555-0204", "SERVER", 19.5, "ACTIVE", "2024-05-12"),
            ("EMP-105", "Liam Gallagher", "liam.g@demo-restaurant.com", "+1-555-0205", "SERVER", 19.0, "ACTIVE", "2024-06-01"),
            ("EMP-106", "Chloe Dupont", "chloe.d@demo-restaurant.com", "+1-555-0206", "BARTENDER", 24.0, "ACTIVE", "2024-03-20"),
            ("EMP-107", "Noah Martinez", "noah.m@demo-restaurant.com", "+1-555-0207", "HOST", 18.0, "ACTIVE", "2024-07-05"),
        ]
        cursor.executemany("""
            INSERT INTO staff (staff_code, full_name, email, phone, role, hourly_rate, status, hired_date)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_staff)

    # Seed Suppliers
    cursor.execute("SELECT COUNT(*) as cnt FROM suppliers")
    if cursor.fetchone()["cnt"] == 0:
        sample_suppliers = [
            ("Artisan Meats & Poultry Co.", "Sarah Jenkins", "orders@artisanmeats-demo.com", "+1-555-0301", "104 Industrial Pkwy", "Meat & Poultry", "NET30", "ACTIVE"),
            ("GreenValley Organic Farms", "Tom Bradley", "tom@greenvalley-demo.com", "+1-555-0302", "88 Orchard Way", "Produce", "NET15", "ACTIVE"),
            ("OceanBlue Fresh Seafood", "Capt. Jack Fisher", "sales@oceanblue-demo.com", "+1-555-0303", "12 Pier Point", "Seafood", "NET15", "ACTIVE"),
            ("Golden Grain Bakery", "Marie Petit", "marie@goldengrain-demo.com", "+1-555-0304", "54 Bakers Alley", "Bakery", "NET30", "ACTIVE"),
            ("Summit Cellars & Distillers", "Luke Sterling", "luke@summitcellars-demo.com", "+1-555-0305", "200 Vineyard Blvd", "Beverages", "NET60", "ACTIVE"),
            ("Alpine Dairy Cooperative", "Heidi Weber", "orders@alpinedairy-demo.com", "+1-555-0306", "77 Meadow Lane", "Dairy", "NET30", "ACTIVE"),
        ]
        cursor.executemany("""
            INSERT INTO suppliers (name, contact_person, email, phone, address, category, payment_terms, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_suppliers)

    # Seed Inventory Items
    cursor.execute("SELECT COUNT(*) as cnt FROM inventory_items")
    if cursor.fetchone()["cnt"] == 0:
        sample_inventory = [
            ("SKU-BEEF-01", "Prime Ribeye Beef (Whole Cut)", "Meat & Poultry", "kg", 18.5, 8.0, 30.0, 24.50, 1, "2026-11-24"),
            ("SKU-SALM-01", "Atlantic Salmon Fillets", "Seafood", "kg", 12.0, 5.0, 20.0, 19.80, 3, "2026-11-25"),
            ("SKU-CALA-01", "Fresh Calamari Tubes", "Seafood", "kg", 8.2, 4.0, 15.0, 11.20, 3, "2026-11-23"),
            ("SKU-SOUR-01", "Artisanal Sourdough Batards", "Bakery", "units", 24.0, 10.0, 40.0, 3.20, 4, "2026-11-26"),
            ("SKU-PAST-01", "Durum Semolina Pasta Flour", "Bakery", "kg", 45.0, 15.0, 60.0, 1.80, 4, "2026-11-20"),
            ("SKU-TOMA-01", "San Marzano Plum Tomatoes", "Produce", "kg", 35.0, 10.0, 50.0, 2.90, 2, "2026-11-25"),
            ("SKU-MUSH-01", "Wild Forest Mushrooms", "Produce", "kg", 6.5, 3.0, 12.0, 9.40, 2, "2026-11-24"),
            ("SKU-TRUF-01", "Black Truffle Oil 500ml", "Produce", "units", 4.0, 2.0, 8.0, 28.00, 2, "2026-11-15"),
            ("SKU-PARM-01", "Parmigiano Reggiano 24Mo", "Dairy", "kg", 9.0, 4.0, 15.0, 22.00, 6, "2026-11-21"),
            ("SKU-MASC-01", "Italian Mascarpone Cream", "Dairy", "kg", 7.0, 3.0, 12.0, 8.50, 6, "2026-11-24"),
            ("SKU-MINT-01", "Organic Fresh Spearmint", "Produce", "kg", 3.0, 1.0, 5.0, 6.00, 2, "2026-11-25"),
            ("SKU-LEMO-01", "Organic Eureka Lemons", "Produce", "kg", 18.0, 6.0, 25.0, 2.20, 2, "2026-11-25"),
            ("SKU-TONI-01", "Sparkling Elderflower Tonic", "Beverages", "units", 48.0, 24.0, 96.0, 1.50, 5, "2026-11-18"),
        ]
        cursor.executemany("""
            INSERT INTO inventory_items (sku, name, category, unit, current_stock, min_threshold, ideal_stock, unit_cost, supplier_id, last_restocked)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_inventory)

    # Seed Menu Categories
    cursor.execute("SELECT COUNT(*) as cnt FROM menu_categories")
    if cursor.fetchone()["cnt"] == 0:
        categories = [
            ("Appetizers", 1, 1, "Salad"),
            ("Mains", 2, 1, "Beef"),
            ("Pizzas & Pastas", 3, 1, "Pizza"),
            ("Desserts", 4, 1, "Cake"),
            ("Beverages & Mocktails", 5, 1, "Wine"),
            ("Chef Specials", 6, 1, "Sparkles")
        ]
        cursor.executemany("""
            INSERT INTO menu_categories (name, display_order, is_active, icon)
            VALUES (?, ?, ?, ?)
        """, categories)

    # Seed Menu Items
    cursor.execute("SELECT COUNT(*) as cnt FROM menu_items")
    if cursor.fetchone()["cnt"] == 0:
        sample_menu = [
            ("Truffle Mushroom Bruschetta", "Toasted artisanal sourdough with sautéed wild forest mushrooms & truffle oil", "Appetizers", 13.50, 4.20, 1, 10, 320, "Gluten", 0, 1, 0),
            ("Crispy Calamari Fritti", "Golden flash-fried calamari tubes with house garlic aioli and lemon wedge", "Appetizers", 15.00, 4.80, 1, 12, 450, "Seafood, Eggs", 0, 0, 0),
            ("Burrata Caprese Royale", "Creamy Puglia burrata, heirloom tomatoes, pesto caviar, aged balsamic", "Appetizers", 16.50, 5.50, 1, 8, 380, "Dairy, Nuts", 0, 1, 1),
            ("Prime Ribeye Steak 10oz", "Pan-seared rosemary garlic butter ribeye with roasted baby potatoes", "Mains", 34.00, 12.50, 1, 20, 850, "Dairy", 0, 0, 1),
            ("Pan-Seared Atlantic Salmon", "Herb-crusted salmon with asparagus puree, baby carrots, citrus emulsion", "Mains", 27.50, 9.20, 1, 18, 620, "Seafood, Dairy", 0, 0, 1),
            ("Braised Lamb Shank", "12-hour slow-cooked lamb in chianti reduction with creamy saffron polenta", "Mains", 31.00, 11.00, 1, 22, 790, "Dairy", 0, 0, 1),
            ("Wild Forest Mushroom Risotto", "Carnaroli rice, sautéed chanterelles, porcini broth, 24-month parmesan", "Mains", 24.00, 6.50, 1, 18, 540, "Dairy", 0, 1, 1),
            ("Handmade Tagliatelle Bolognese", "Slow-cooked heritage beef ragù with parmesan and freshly made pasta", "Pizzas & Pastas", 22.50, 6.80, 1, 15, 680, "Gluten, Dairy, Eggs", 0, 0, 0),
            ("Classic Margherita Pizza", "San Marzano tomato sauce, fresh buffalo mozzarella, and sweet basil leaves", "Pizzas & Pastas", 17.00, 4.20, 1, 14, 720, "Gluten, Dairy", 0, 1, 0),
            ("Tartufo Prosciutto Pizza", "Fior di latte, black truffle paste, prosciutto di Parma, wild baby arugula", "Pizzas & Pastas", 21.00, 6.50, 1, 16, 810, "Gluten, Dairy", 0, 0, 0),
            ("Velvety Tiramisu", "Espresso-soaked savoiardi biscuits layered with mascarpone cream & cocoa dust", "Desserts", 10.00, 2.80, 1, 5, 410, "Gluten, Dairy, Eggs", 0, 1, 0),
            ("Madagascar Vanilla Panna Cotta", "Silky cooked cream served with fresh seasonal berry compote", "Desserts", 9.00, 2.50, 1, 5, 340, "Dairy", 0, 1, 1),
            ("Dark Chocolate Lava Cake", "Warm molten center Belgian chocolate sponge with Tahitian vanilla bean gelato", "Desserts", 11.50, 3.20, 1, 12, 580, "Gluten, Dairy, Eggs", 0, 1, 0),
            ("Artisanal Mint Lemonade", "Freshly squeezed Eureka lemons, crushed garden mint, organic agave", "Beverages & Mocktails", 5.50, 1.10, 1, 4, 110, "None", 1, 1, 1),
            ("Sparkling Elderflower Berry", "Muddled berries, Meyer lemon juice, sparkling elderflower botanical tonic", "Beverages & Mocktails", 7.50, 1.80, 1, 4, 140, "None", 1, 1, 1),
            ("Signature Cold Brew Nitro", "Single-origin Ethiopian cold brew coffee infused with nitrogen foam", "Beverages & Mocktails", 6.00, 1.20, 1, 3, 5, "None", 1, 1, 1),
        ]
        cursor.executemany("""
            INSERT INTO menu_items (name, description, category, price, cost_price, is_available, prep_time_minutes, calories, allergens, is_vegan, is_vegetarian, is_gluten_free)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_menu)

    # Seed Customers
    cursor.execute("SELECT COUNT(*) as cnt FROM customers")
    if cursor.fetchone()["cnt"] == 0:
        sample_customers = [
            ("CUST-1001", "Alexander Demo", "alex.demo@example.com", "+1-555-0101", 340, "GOLD", 485.50, "Prefers corner tables, allergic to peanuts", "2025-08-14"),
            ("CUST-1002", "Taylor Test", "taylor.test@example.com", "+1-555-0102", 120, "SILVER", 192.00, "Regular business lunch guest", "2025-09-22"),
            ("CUST-1003", "Morgan Sample", "morgan.sample@example.com", "+1-555-0103", 580, "PLATINUM", 890.00, "Sommelier club member, anniversary on Nov 28", "2025-05-10"),
            ("CUST-1004", "Jordan Mock", "jordan.mock@example.com", "+1-555-0104", 50, "BRONZE", 78.50, "Enjoys patio seating", "2026-02-18"),
            ("CUST-1005", "Casey Placeholder", "casey.demo@example.com", "+1-555-0105", 210, "SILVER", 310.00, "Gluten-sensitive diner", "2026-03-30")
        ]
        cursor.executemany("""
            INSERT INTO customers (customer_code, full_name, email, phone, loyalty_points, tier, total_spent, notes, registered_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_customers)

    # Seed Reservations
    cursor.execute("SELECT COUNT(*) as cnt FROM reservations")
    if cursor.fetchone()["cnt"] == 0:
        sample_reservations = [
            (1, "Alexander Demo", "alex.demo@example.com", "+1-555-0101", 4, "2026-12-01 19:30", 4, "CONFIRMED", "Window view requested for birthday", "2026-11-26 12:00"),
            (2, "Taylor Test", "taylor.test@example.com", "+1-555-0102", 2, "2026-12-01 20:00", 1, "CONFIRMED", "Quiet table for conversation", "2026-11-26 14:20"),
            (3, "Morgan Sample", "morgan.sample@example.com", "+1-555-0103", 4, "2026-12-01 20:30", 13, "CONFIRMED", "Rooftop priority seating", "2026-11-27 10:15"),
            (4, "Jordan Mock", "jordan.mock@example.com", "+1-555-0104", 6, "2026-12-02 18:30", 8, "CONFIRMED", "Patio heaters if available", "2026-11-28 16:40"),
            (5, "Casey Placeholder", "casey.demo@example.com", "+1-555-0105", 8, "2026-12-03 19:00", 14, "CONFIRMED", "Private room family gathering", "2026-11-29 09:10")
        ]
        cursor.executemany("""
            INSERT INTO reservations (customer_id, customer_name, customer_email, customer_phone, guest_count, reservation_time, table_id, status, special_requests, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_reservations)

    # Seed Live Orders
    cursor.execute("SELECT COUNT(*) as cnt FROM orders")
    if cursor.fetchone()["cnt"] == 0:
        cursor.execute("""
            INSERT INTO orders (order_number, table_id, server_id, customer_id, order_type, status, subtotal, tax_rate, tax_amount, discount_amount, total_amount, payment_status, customer_name, created_at)
            VALUES ('ORD-20261201-01', 2, 4, 1, 'DINE_IN', 'PREPARING', 70.00, 0.08, 5.60, 0.00, 75.60, 'UNPAID', 'Alexander Demo', '2026-12-01 19:35')
        """)
        ord1_id = cursor.lastrowid
        cursor.execute("INSERT INTO order_items (order_id, menu_item_id, quantity, item_price, notes, item_status) VALUES (?, 4, 1, 34.00, 'Medium rare', 'COOKING')", (ord1_id,))
        cursor.execute("INSERT INTO order_items (order_id, menu_item_id, quantity, item_price, notes, item_status) VALUES (?, 1, 1, 13.50, 'Extra olive oil', 'READY')", (ord1_id,))
        cursor.execute("INSERT INTO order_items (order_id, menu_item_id, quantity, item_price, notes, item_status) VALUES (?, 8, 1, 22.50, 'Parmesan on side', 'COOKING')", (ord1_id,))

        cursor.execute("""
            INSERT INTO orders (order_number, table_id, server_id, customer_id, order_type, status, subtotal, tax_rate, tax_amount, discount_amount, total_amount, payment_status, customer_name, created_at)
            VALUES ('ORD-20261201-02', 9, 6, 2, 'DINE_IN', 'READY', 22.50, 0.08, 1.80, 0.00, 24.30, 'UNPAID', 'Taylor Test', '2026-12-01 19:42')
        """)
        ord2_id = cursor.lastrowid
        cursor.execute("INSERT INTO order_items (order_id, menu_item_id, quantity, item_price, notes, item_status) VALUES (?, 2, 1, 15.00, 'Spicy aioli', 'READY')", (ord2_id,))
        cursor.execute("INSERT INTO order_items (order_id, menu_item_id, quantity, item_price, notes, item_status) VALUES (?, 15, 1, 7.50, 'Extra lemon', 'READY')", (ord2_id,))

        cursor.execute("""
            INSERT INTO orders (order_number, table_id, server_id, customer_id, order_type, status, subtotal, tax_rate, tax_amount, discount_amount, total_amount, payment_status, customer_name, created_at, completed_at)
            VALUES ('ORD-20261201-00', 3, 5, 3, 'DINE_IN', 'COMPLETED', 68.00, 0.08, 5.44, 5.00, 68.44, 'PAID', 'Morgan Sample', '2026-12-01 18:15', '2026-12-01 19:20')
        """)
        ord0_id = cursor.lastrowid
        cursor.execute("INSERT INTO order_items (order_id, menu_item_id, quantity, item_price, notes, item_status) VALUES (?, 5, 2, 27.50, 'Well crisped skin', 'SERVED')", (ord0_id,))
        cursor.execute("INSERT INTO order_items (order_id, menu_item_id, quantity, item_price, notes, item_status) VALUES (?, 11, 1, 10.00, 'Two spoons', 'SERVED')", (ord0_id,))
        cursor.execute("INSERT INTO payments (receipt_number, order_id, amount, payment_method, tip_amount, status, transaction_time) VALUES ('REC-8901', ?, 82.44, 'CARD', 14.00, 'SETTLED', '2026-12-01 19:22')", (ord0_id,))

    # Seed Feedback
    cursor.execute("SELECT COUNT(*) as cnt FROM feedback")
    if cursor.fetchone()["cnt"] == 0:
        cursor.execute("SELECT id FROM orders LIMIT 1")
        sample_ord_row = cursor.fetchone()
        ref_order_id = sample_ord_row["id"] if sample_ord_row else None
        sample_feedback = [
            (ref_order_id, "Morgan Sample", 5, 5, 5, "Outstanding roasted salmon and the mascarpone tiramisu was incredible! Great service from Liam.", "2026-12-01 19:25"),
            (None, "Anonymous Guest", 4, 5, 4, "Cocktail presentation and ambience were immaculate. Table seating was quick.", "2026-11-30 21:00")
        ]
        cursor.executemany("""
            INSERT INTO feedback (order_id, customer_name, food_rating, service_rating, ambiance_rating, comments, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, sample_feedback)

    # Seed Waste Log
    cursor.execute("SELECT COUNT(*) as cnt FROM waste_logs")
    if cursor.fetchone()["cnt"] == 0:
        sample_waste = [
            (2, 0.8, "PREPARATION_ERROR", "David Kim (Line Cook)", "2026-11-28 14:15"),
            (7, 0.5, "SPOILED", "Elena Rostova (Head Chef)", "2026-11-29 09:30")
        ]
        cursor.executemany("""
            INSERT INTO waste_logs (inventory_item_id, quantity_wasted, reason, reported_by, logged_at)
            VALUES (?, ?, ?, ?, ?)
        """, sample_waste)

    conn.commit()
