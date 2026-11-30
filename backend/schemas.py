from pydantic import BaseModel, Field
from typing import List, Optional

# --- Table Schemas ---
class TableCreate(BaseModel):
    table_number: str
    capacity: int = Field(gt=0, le=30)
    status: str = "AVAILABLE"
    location: str = "Main Dining"
    qr_code: Optional[str] = None
    min_spend: float = 0.0

class TableUpdate(BaseModel):
    table_number: Optional[str] = None
    capacity: Optional[int] = None
    status: Optional[str] = None
    location: Optional[str] = None
    qr_code: Optional[str] = None
    assigned_waiter_id: Optional[int] = None
    min_spend: Optional[float] = None

class TableStatusUpdate(BaseModel):
    status: str

# --- Staff Schemas ---
class StaffCreate(BaseModel):
    staff_code: str
    full_name: str
    email: str
    phone: str
    role: str = "SERVER"
    hourly_rate: float = 18.0
    status: str = "ACTIVE"
    hired_date: str

class StaffUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    hourly_rate: Optional[float] = None
    status: Optional[str] = None

class StaffShiftCreate(BaseModel):
    staff_id: int
    shift_date: str
    clock_in: str
    clock_out: Optional[str] = None
    break_minutes: int = 0
    tips_collected: float = 0.0
    status: str = "COMPLETED"

# --- Supplier Schemas ---
class SupplierCreate(BaseModel):
    name: str
    contact_person: str
    email: str
    phone: str
    address: Optional[str] = ""
    category: str = "Produce"
    payment_terms: str = "NET30"
    status: str = "ACTIVE"

class SupplierUpdate(BaseModel):
    name: Optional[str] = None
    contact_person: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    category: Optional[str] = None
    payment_terms: Optional[str] = None
    status: Optional[str] = None

# --- Inventory Schemas ---
class InventoryItemCreate(BaseModel):
    sku: str
    name: str
    category: str
    unit: str
    current_stock: float = 0.0
    min_threshold: float = 5.0
    ideal_stock: float = 20.0
    unit_cost: float = 0.0
    supplier_id: Optional[int] = None
    last_restocked: Optional[str] = None

class InventoryItemUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    unit: Optional[str] = None
    current_stock: Optional[float] = None
    min_threshold: Optional[float] = None
    ideal_stock: Optional[float] = None
    unit_cost: Optional[float] = None
    supplier_id: Optional[int] = None

class InventoryAdjust(BaseModel):
    quantity_delta: float
    reason: str

# --- Purchase Orders ---
class PurchaseOrderItemCreate(BaseModel):
    inventory_item_id: int
    quantity_ordered: float
    unit_cost: float

class PurchaseOrderCreate(BaseModel):
    po_number: str
    supplier_id: int
    order_date: str
    expected_date: Optional[str] = None
    notes: Optional[str] = ""
    items: List[PurchaseOrderItemCreate]

class PurchaseOrderStatusUpdate(BaseModel):
    status: str

# --- Menu Schemas ---
class MenuCategoryCreate(BaseModel):
    name: str
    display_order: int = 0
    is_active: bool = True
    icon: Optional[str] = "Utensils"

class MenuItemCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    category: str
    price: float = Field(gt=0)
    cost_price: float = 0.0
    is_available: bool = True
    prep_time_minutes: int = 15
    calories: Optional[int] = None
    allergens: Optional[str] = ""
    is_vegan: bool = False
    is_vegetarian: bool = False
    is_gluten_free: bool = False

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    cost_price: Optional[float] = None
    is_available: Optional[bool] = None
    prep_time_minutes: Optional[int] = None
    calories: Optional[int] = None
    allergens: Optional[str] = None
    is_vegan: Optional[bool] = None
    is_vegetarian: Optional[bool] = None
    is_gluten_free: Optional[bool] = None

# --- Customer CRM Schemas ---
class CustomerCreate(BaseModel):
    customer_code: str
    full_name: str
    email: str
    phone: str
    tier: str = "BRONZE"
    loyalty_points: int = 0
    notes: Optional[str] = ""

class CustomerUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    tier: Optional[str] = None
    loyalty_points: Optional[int] = None
    notes: Optional[str] = None

# --- Reservation Schemas ---
class ReservationCreate(BaseModel):
    customer_id: Optional[int] = None
    customer_name: str
    customer_email: str
    customer_phone: str
    guest_count: int = Field(gt=0, le=50)
    reservation_time: str
    table_id: Optional[int] = None
    special_requests: Optional[str] = ""

class ReservationUpdate(BaseModel):
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    customer_phone: Optional[str] = None
    guest_count: Optional[int] = None
    reservation_time: Optional[str] = None
    table_id: Optional[int] = None
    status: Optional[str] = None
    special_requests: Optional[str] = None

class ReservationStatusUpdate(BaseModel):
    status: str

# --- Order & Kitchen Schemas ---
class OrderItemInput(BaseModel):
    menu_item_id: int
    quantity: int = Field(gt=0)
    notes: Optional[str] = ""

class OrderCreate(BaseModel):
    table_id: Optional[int] = None
    server_id: Optional[int] = None
    customer_id: Optional[int] = None
    order_type: str = "DINE_IN"
    customer_name: Optional[str] = "Demo Guest"
    items: List[OrderItemInput]

class OrderStatusUpdate(BaseModel):
    status: str

class OrderItemStatusUpdate(BaseModel):
    item_status: str

# --- Payment & Settlement Schemas ---
class PaymentCreate(BaseModel):
    order_id: int
    amount: float
    payment_method: str = "CARD"
    tip_amount: float = 0.0

# --- Feedback Schemas ---
class FeedbackCreate(BaseModel):
    order_id: Optional[int] = None
    customer_name: str
    food_rating: int = Field(ge=1, le=5)
    service_rating: int = Field(ge=1, le=5)
    ambiance_rating: int = Field(ge=1, le=5)
    comments: Optional[str] = ""

# --- Kitchen Waste Schemas ---
class WasteLogCreate(BaseModel):
    inventory_item_id: int
    quantity_wasted: float
    reason: str
    reported_by: str
