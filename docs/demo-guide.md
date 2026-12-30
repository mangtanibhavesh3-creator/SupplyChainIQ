# SupplyChainIQ — Project Demonstration Guide

## 1. Introduction

This document provides a structured demonstration sequence for SupplyChainIQ, an AI-powered supply chain intelligence platform.

The demonstration covers the frontend, backend APIs, database integration, inventory management, order processing, analytics, and machine learning-based demand forecasting.

## 2. Project Overview

SupplyChainIQ is designed for a fictional electronics distribution company.

It manages:
- Products
- Suppliers
- Customers
- Warehouses
- Inventory
- Customer orders
- Demand forecasts
- Reorder recommendations

## 3. Starting the Application

### Backend

Open Terminal and execute:

```bash
cd ~/Desktop/SupplyChainIQ/backend
source venv/bin/activate
uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### Frontend

Open another Terminal window and execute:

```bash
cd ~/Desktop/SupplyChainIQ/frontend
npm run dev
```

Frontend URL:

http://localhost:5173

## 4. Demonstration Sequence

### Step 1 — Login

Open the SupplyChainIQ application and log in using the registered administrator account.

Demonstrate:
- Login form.
- Authentication.
- Successful navigation to the dashboard.
- Access to protected application pages.

**Concept to explain:** JWT authentication allows the backend to verify authenticated requests.

### Step 2 — Dashboard

Show the main dashboard.

Explain:
- Summary cards.
- Inventory information.
- Sales information.
- Stock alerts.
- Dashboard visualizations.

**Concept to explain:** The dashboard retrieves summarized information from backend analytics endpoints.

### Step 3 — Product Management

Open the Products page.

Demonstrate:
- Existing product records.
- Product names and SKUs.
- Product categories.
- Prices.
- Supplier associations.

**Concept to explain:** Product information is stored in PostgreSQL and accessed through FastAPI endpoints.

### Step 4 — Supplier Management

Open the Suppliers page.

Demonstrate:
- Supplier details.
- Contact information.
- Delivery lead time.

**Concept to explain:** Supplier lead time is an important input for inventory replenishment planning.

### Step 5 — Customer Management

Open the Customers page.

Demonstrate the available customer records and their information.

**Concept to explain:** Customer records are associated with customer orders.

### Step 6 — Warehouse Management

Open the Warehouses page.

Demonstrate:
- Warehouse names.
- Locations.
- Capacity information.

**Concept to explain:** The system supports inventory tracking across multiple warehouses.

### Step 7 — Inventory Management

Open the Inventory page.

Demonstrate:
- Product and warehouse associations.
- Available stock quantities.
- Inventory alerts.
- Reorder recommendations.

**Concept to explain:** The Inventory table connects products and warehouses and maintains stock quantities.

### Step 8 — Order Management

Open the Orders page.

Demonstrate:
- Existing orders.
- Customer associations.
- Order statuses.
- Available order operations.

Explain the implemented order lifecycle:

Pending → Confirmed → Shipped → Delivered

Pending orders may also be cancelled.

**Concept to explain:** Business rules validate order status transitions. Stock is deducted when an order is successfully confirmed.

### Step 9 — Analytics

Open the Analytics page.

Demonstrate the available charts and summaries.

Explain:
- Sales trends.
- Top products.
- Inventory information.
- Supplier information.

**Concept to explain:** Recharts converts backend analytical data into visual dashboard components.

### Step 10 — AI Forecasting

Open the AI Forecasting page.

Demonstrate:
- Demand forecasting.
- Product demand predictions.
- AI reorder recommendations.
- Forecast month selection.

Explain the machine learning process:

1. Historical sales data is loaded from a CSV file.
2. Pandas prepares the dataset.
3. Scikit-learn trains a Linear Regression model.
4. Joblib saves the trained model.
5. The forecasting API loads the model and generates predictions.
6. Reorder logic combines predicted demand, current stock, supplier lead time, and reorder level.

**Important:** The project currently uses synthetic sales data for academic demonstration.

## 5. Technical Architecture Explanation

The application consists of four main layers:

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, TypeScript | User interface |
| Backend | Python, FastAPI | APIs and business logic |
| Database | PostgreSQL, SQLAlchemy | Persistent data storage |
| Machine Learning | Pandas, Scikit-learn, Joblib | Demand prediction |

## 6. Suggested Viva Explanation

**Question: What is SupplyChainIQ?**

SupplyChainIQ is an AI-powered supply chain management platform that integrates inventory management, supplier management, order processing, analytics, and machine learning-based demand forecasting.

**Question: Why did you choose FastAPI?**

FastAPI provides a modern Python framework for building REST APIs. It supports request validation, automatic API documentation, and integration with Python machine learning libraries.

**Question: Why PostgreSQL?**

PostgreSQL is a relational database that supports structured records, primary keys, foreign keys, and relationships between supply chain entities.

**Question: Which machine learning algorithm is used?**

The project uses Linear Regression to estimate future product demand using historical sales features.

**Question: How does the reorder recommendation work?**

The system calculates a reorder point using predicted daily demand, supplier lead time, and the product's reorder level. It then compares that threshold with current stock to calculate a suggested replenishment quantity.

**Question: Is the forecasting data real?**

No. The current academic prototype uses synthetic sales data to demonstrate the forecasting workflow. Real business data would be required for production forecasting.

## 7. Demonstration Checklist

- [ ] Backend starts successfully.
- [ ] Frontend starts successfully.
- [ ] Administrator login works.
- [ ] Dashboard loads.
- [ ] Products page loads.
- [ ] Suppliers page loads.
- [ ] Customers page loads.
- [ ] Warehouses page loads.
- [ ] Inventory page loads.
- [ ] Orders page loads.
- [ ] Analytics page loads.
- [ ] AI forecasting page loads.
- [ ] Demand prediction works.
- [ ] Reorder recommendations work.

## 8. Conclusion

The demonstration presents the major capabilities of SupplyChainIQ and explains how frontend development, backend API services, relational database management, and machine learning work together in a centralized supply chain management application.