# SupplyChainIQ
### AI-Powered Supply Chain Intelligence Platform

SupplyChainIQ is a full-stack supply chain management and intelligence platform designed to help businesses manage products, suppliers, customers, warehouses, inventory, and orders.

It combines traditional inventory and order management with machine-learning-based demand forecasting and intelligent stock replenishment recommendations.

The project is developed as an academic and portfolio application using React, TypeScript, FastAPI, PostgreSQL, SQLAlchemy, and Scikit-learn.

**GitHub Repository:** [SupplyChainIQ](https://github.com/mangtanibhavesh3-creator/SupplyChainIQ)

---

## 1. Project Objectives

The main objectives of SupplyChainIQ are:

- Centralize supply chain operations in one application.
- Manage products, suppliers, customers, and warehouses.
- Monitor inventory quantities and stock levels.
- Manage customer orders and their lifecycle.
- Identify products that require replenishment.
- Forecast future product demand using machine learning.
- Provide analytics and visual reports to support business decisions.
- Implement secure authentication and role-based access control.

---

## 2. Key Features

### Authentication and User Management

- User registration and login.
- JWT-based authentication.
- Password hashing.
- Authenticated API access.
- Role-based permissions.

Supported roles:

| Role | Responsibility |
|---|---|
| Admin | Full administrative access |
| Inventory Manager | Inventory and stock operations |
| Sales Manager | Sales and order-related operations |
| Viewer | Read-only access where permitted |

### Product Management

- Add and view products.
- Maintain SKU and product categories.
- Store product descriptions and prices.
- Configure reorder levels.
- Associate products with suppliers.

### Supplier Management

- Maintain supplier details.
- Store contact information.
- Track supplier lead times.
- Associate suppliers with products.

### Customer Management

- Register and view customers.
- Maintain customer contact details.
- Store customer addresses.

### Warehouse Management

- Create and view warehouses.
- Maintain warehouse locations.
- Record warehouse capacity.

### Inventory Management

- Track product quantities by warehouse.
- Update stock quantities.
- Identify products below their reorder levels.
- Generate standard and AI-assisted reorder recommendations.

### Order Management

- Create customer orders containing multiple products.
- Calculate order totals.
- Confirm, ship, deliver, and cancel orders according to the order lifecycle and user permissions.
- Deduct inventory when an order is confirmed.

### Analytics Dashboard

- Total products.
- Total orders.
- Total revenue.
- Total stock units.
- Total suppliers.
- Monthly sales trends.
- Top-selling products.
- Inventory overview.
- Supplier information.

### AI Demand Forecasting

- Uses historical product sales data.
- Trains individual Linear Regression models for products.
- Uses previous-month sales and month index as input features.
- Predicts future monthly demand.
- Calculates stock replenishment recommendations using predicted demand, current stock, supplier lead time, and reorder level.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite |
| Styling | CSS |
| Icons | Lucide React |
| Charts | Recharts |
| API Communication | Axios |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Authentication | JWT |
| Password Security | Argon2 |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas |
| Model Storage | Joblib |
| Version Control | Git and GitHub |

---

## 4. Project Architecture

SupplyChainIQ follows a frontend-backend architecture.

```text
SupplyChainIQ/
│
├── backend/
│   ├── app/
│   │   ├── database/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   │
│   ├── promote_admin.py
│   ├── requirements.txt
│   └── .env (created locally)
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.tsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── ml/
│   ├── data/
│   │   └── sales_history.csv
│   ├── models/
│   │   └── demand_models.pkl
│   ├── forecasting.py
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

### Architecture Explanation

1. The React frontend provides the user interface.
2. Axios sends HTTP requests to the FastAPI backend.
3. FastAPI validates requests and applies authentication and permission checks.
4. SQLAlchemy communicates with PostgreSQL.
5. The machine-learning module loads trained models and predicts product demand.
6. The backend returns structured responses to the frontend.
7. Recharts displays analytical information through interactive charts.

---

## 5. Database Design

SupplyChainIQ uses PostgreSQL as its relational database.

Main database entities:

- User
- Product
- Supplier
- Customer
- Warehouse
- Inventory
- Order
- OrderItem

Important relationships:

- A supplier can supply multiple products.
- A product can have inventory records across multiple warehouses.
- A warehouse can contain multiple inventory records.
- A customer can place multiple orders.
- An order can contain multiple order items.
- Each order item references a product.

The application creates its database tables through SQLAlchemy metadata when FastAPI starts.

---

## 6. Installation and Setup

### Prerequisites

Install the following software:

- Python 3.13
- Node.js and npm
- PostgreSQL
- Git
- Visual Studio Code (recommended)

The following instructions use macOS Terminal commands.

### Step 1: Clone the Repository

```bash
git clone https://github.com/mangtanibhavesh3-creator/SupplyChainIQ.git

cd SupplyChainIQ
```

### Step 2: Configure PostgreSQL

Make sure your PostgreSQL server is running.

Create a PostgreSQL database named:

```text
supplychainiq
```

Use a PostgreSQL account with permission to access this database.

### Step 3: Configure Backend Environment Variables

Create a `.env` file inside the `backend` directory.

Add your own local database configuration:

```env
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=supplychainiq
```

Use the environment variables required by your local backend configuration.

Never upload `.env` or actual database credentials to GitHub.

### Step 4: Install Backend Dependencies

From the project root:

```bash
cd backend

python3 -m venv venv

source venv/bin/activate

pip install --upgrade pip

pip install -r requirements.txt

pip install -r ../ml/requirements.txt
```

### Step 5: Start the Backend

With the virtual environment activated, run:

```bash
uvicorn app.main:app --reload
```

Backend address:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### Step 6: Set Up the Initial Administrator

Register a user through the application's registration interface.

To promote the registered user to administrator, run the provided script from the backend directory:

```bash
python promote_admin.py
```

Follow the prompts in the terminal. Do not share passwords or credentials.

### Step 7: Install Frontend Dependencies

Open another Terminal window and run:

```bash
cd ~/Desktop/SupplyChainIQ/frontend

npm install
```

If you cloned the repository into a different location, use that location instead.

### Step 8: Start the Frontend

```bash
npm run dev
```

Frontend address:

```text
http://localhost:5173
```

Keep the backend and frontend running in separate Terminal windows while using the application.

---

## 7. API Modules

The FastAPI application registers the following API routers:

| Module | Base Path | Purpose |
|---|---|---|
| Authentication | `/auth` | Registration, login and user authentication |
| Products | `/products` | Product operations |
| Suppliers | `/suppliers` | Supplier operations |
| Customers | `/customers` | Customer operations |
| Warehouses | `/warehouses` | Warehouse operations |
| Inventory | `/inventory` | Stock management and recommendations |
| Orders | `/orders` | Order lifecycle management |
| Forecasting | `/forecasting` | Demand prediction |
| Analytics | `/analytics` | Business analytics |

Additional endpoints:

| Endpoint | Purpose |
|---|---|
| `GET /` | API welcome and status |
| `GET /health/db` | Database connectivity check |
| `GET /health/tables` | Database table inspection |

For complete endpoint details, request schemas, response examples, and authentication requirements, open the Swagger documentation at `/docs`.

---

## 8. Machine Learning and Demand Forecasting

SupplyChainIQ uses Linear Regression to estimate future product demand.

### Input Features

The model uses two features:

1. `month_index` — represents the position of a month in the historical dataset.
2. `previous_month_sales` — represents the previous month's sales quantity.

### Model Training Process

1. Load historical sales data from CSV.
2. Prepare records separately for each product.
3. Sort sales records by month.
4. Generate month index values.
5. Generate previous-month sales values.
6. Split prepared records into training and testing portions.
7. Train a Linear Regression model.
8. Evaluate predictions using Mean Absolute Error.
9. Train the final model using the prepared dataset.
10. Save individual product models using Joblib.

### Prediction Process

The trained model receives the product ID, previous-month sales, and forecast month.

It returns the predicted monthly demand.

### Reorder Recommendation

The platform calculates a reorder point using:

```text
Daily Forecasted Demand =
Predicted Monthly Demand / 30

Reorder Point =
Ceiling(Daily Forecasted Demand × Supplier Lead Time)
+ Reorder Level

Recommended Order Quantity =
Maximum of (Reorder Point - Current Stock, 0)
```

The recommendation helps identify products that may need replenishment.

### Dataset Limitation

The current project uses synthetic/sample historical sales data for demonstration and model development.

Therefore, forecasts are experimental estimates and should not be interpreted as validated real-world business predictions.

The model should be retrained and evaluated using representative real sales data before production use.

---

## 9. Testing and Validation

### Backend API Testing

Start the backend and open:

```text
http://127.0.0.1:8000/docs
```

Test the following operations:

- User registration and login.
- Product creation and listing.
- Supplier creation and listing.
- Customer creation and listing.
- Warehouse creation and listing.
- Inventory creation and quantity updates.
- Order creation and lifecycle transitions.
- Inventory alerts.
- AI reorder recommendations.
- Analytics endpoints.
- Database health checks.

### Frontend Build Validation

From the frontend directory:

```bash
npm run build
```

This runs TypeScript checks and generates the production frontend build.

### Frontend Development Testing

```bash
npm run dev
```

Test the main navigation pages, forms, data loading, and API integration.

---

## 10. Security

The project implements:

- JWT-based authentication.
- Password hashing using Argon2.
- Role-based API permissions.
- Pydantic request validation.
- Database-backed application records.
- Environment variables for database credentials.

For production deployment, additional security measures such as HTTPS, secure secret management, rate limiting, audit logging, and stronger operational monitoring should be implemented.

---

## 11. Future Enhancements

Potential improvements include:

- Integration with real sales and purchasing datasets.
- More advanced forecasting models.
- Forecast accuracy monitoring.
- Supplier delivery performance tracking.
- Automated purchase order generation.
- Email and notification alerts.
- Exportable PDF and Excel reports.
- Docker-based deployment.
- Cloud hosting and production monitoring.
- Automated backend and frontend tests.

---

## 12. Academic Project Information

**Project Name:** SupplyChainIQ

**Project Type:** Full-Stack Web Application with Machine Learning

**Domain:** Supply Chain Management and Business Intelligence

**Primary Objective:** To demonstrate how software engineering, database management, analytics, and machine learning can be combined to support inventory and supply chain decisions.

**Project Status:** Implemented academic prototype, available on GitHub, with further enhancements planned.

---

## 13. Author and Repository

**GitHub Repository:**  
https://github.com/mangtanibhavesh3-creator/SupplyChainIQ

**Project:** SupplyChainIQ — AI-Powered Supply Chain Intelligence Platform
