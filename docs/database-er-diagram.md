# SupplyChainIQ — Database ER Diagram

## Overview

SupplyChainIQ uses PostgreSQL to store and manage application data. The database contains eight main entities and their relationships.

## Entity–Relationship Diagram

```mermaid
erDiagram
    USER {
        int id PK
        string full_name
        string email
        string password_hash
        string role
    }

    SUPPLIER {
        int id PK
        string name
        string contact_person
        string email
        int lead_time_days
    }

    PRODUCT {
        int id PK
        int supplier_id FK
        string sku
        string name
        string category
        decimal unit_price
        int reorder_level
    }

    WAREHOUSE {
        int id PK
        string name
        string location
        int capacity
    }

    INVENTORY {
        int id PK
        int product_id FK
        int warehouse_id FK
        int quantity
    }

    CUSTOMER {
        int id PK
        string name
        string email
        string phone
    }

    ORDER {
        int id PK
        int customer_id FK
        string status
        decimal total_amount
        datetime created_at
    }

    ORDER_ITEM {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal unit_price
    }

    SUPPLIER ||--o{ PRODUCT : supplies
    PRODUCT ||--o{ INVENTORY : stored_as
    WAREHOUSE ||--o{ INVENTORY : contains
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : included_in
```

## Entity Descriptions

| Entity | Purpose |
|---|---|
| User | Stores user accounts and access roles. |
| Supplier | Stores supplier contact information and lead time. |
| Product | Stores product details, SKU, price, and reorder level. |
| Warehouse | Stores warehouse information and capacity. |
| Inventory | Tracks product quantities in warehouses. |
| Customer | Stores customer information. |
| Order | Stores customer orders and their status. |
| Order Item | Stores products and quantities within each order. |

## Relationships

1. One supplier can supply multiple products.
2. One product can have inventory records in multiple warehouses.
3. One warehouse can contain multiple inventory records.
4. One customer can place multiple orders.
5. One order contains one or more order items.
6. One product can appear in multiple order items.

## Primary Keys and Foreign Keys

A Primary Key (PK) uniquely identifies a record in a table.

A Foreign Key (FK) references a record in another table and establishes a relationship between entities.

For example, `supplier_id` in Product references the Supplier table. Similarly, `product_id` and `warehouse_id` in Inventory reference Product and Warehouse.

## Importance of the Inventory Entity

Inventory acts as a junction table between Product and Warehouse. It allows the application to track the quantity of each product separately at each warehouse.

**Note:** This is a logical ER diagram. Verify field names and relationship constraints against the actual SQLAlchemy models before using it as the final physical database schema.