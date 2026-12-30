# SupplyChainIQ — System Architecture

This diagram illustrates the major components of SupplyChainIQ and how the frontend, backend, database, and machine-learning modules communicate.

```mermaid
flowchart TD

    USER["User"]

    subgraph FRONTEND["Frontend Layer"]
        REACT["React 19 + TypeScript"]
        PAGES["Application Pages"]
        AXIOS["Axios API Client"]
        CHARTS["Recharts Dashboard"]

        REACT --> PAGES
        PAGES --> AXIOS
        PAGES --> CHARTS
    end

    subgraph BACKEND["Backend Layer - FastAPI"]
        API["FastAPI REST API"]
        AUTH["Authentication and RBAC"]
        PRODUCTS["Product and Supplier Management"]
        INVENTORY["Inventory and Warehouse Management"]
        ORDERS["Order Management"]
        ANALYTICS["Analytics Services"]
        FORECAST_API["Forecasting API"]

        API --> AUTH
        API --> PRODUCTS
        API --> INVENTORY
        API --> ORDERS
        API --> ANALYTICS
        API --> FORECAST_API
    end

    subgraph DATABASE["Database Layer"]
        ORM["SQLAlchemy ORM"]
        DB[("PostgreSQL Database")]
        TABLES["Users, Products, Suppliers, Customers<br/>Warehouses, Inventory, Orders, OrderItems"]

        ORM --> DB
        DB --- TABLES
    end

    subgraph MACHINE_LEARNING["Machine Learning Layer"]
        CSV["Historical Sales CSV<br/>Synthetic Sample Data"]
        PREP["Data Preparation using Pandas"]
        TRAIN["Linear Regression Training"]
        MODEL["Saved Models using Joblib"]
        PREDICT["Demand Prediction"]

        CSV --> PREP
        PREP --> TRAIN
        TRAIN --> MODEL
        MODEL --> PREDICT
    end

    USER --> REACT
    AXIOS <-->|HTTP Requests and JSON Responses| API

    AUTH --> ORM
    PRODUCTS --> ORM
    INVENTORY --> ORM
    ORDERS --> ORM
    ANALYTICS --> ORM
    FORECAST_API --> ORM

    FORECAST_API --> PREDICT
    PREDICT --> RECOMMEND["Reorder Recommendation"]
    INVENTORY --> RECOMMEND
    RECOMMEND --> API
```

## Component Responsibilities

| Component | Responsibility |
|---|---|
| React | Displays the user interface |
| Axios | Communicates with backend APIs |
| FastAPI | Handles requests and business logic |
| JWT and RBAC | Authentication and permission control |
| SQLAlchemy | Database interaction |
| PostgreSQL | Persistent data storage |
| Pandas | Historical sales data preparation |
| Scikit-learn | Linear Regression model training |
| Joblib | Model storage and loading |
| Recharts | Dashboard visualizations |

## Data Flow

1. A user interacts with the React frontend.
2. Axios sends an HTTP request to FastAPI.
3. FastAPI authenticates the user and checks permissions.
4. SQLAlchemy accesses PostgreSQL when database operations are required.
5. The forecasting service loads the trained machine-learning model when a demand prediction is requested.
6. The recommendation service combines the forecast with inventory and supplier information.
7. FastAPI returns the result to React, where it is displayed to the user.

**Note:** The sales dataset currently contains synthetic demonstration data. The diagram represents the implemented application architecture, not a production deployment.