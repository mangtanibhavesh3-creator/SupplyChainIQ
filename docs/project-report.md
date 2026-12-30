# SupplyChainIQ
## AI-Powered Supply Chain Intelligence Platform

**Academic Project Report**

**Degree:** Master of Science in Information Technology (MSc IT)

**Project Title:** SupplyChainIQ — AI-Powered Supply Chain Intelligence Platform

**Student Name:** [Your Full Name]

**Enrollment Number:** [Your Enrollment Number]

**Department:** [Department Name]

**Institution:** [College / University Name]

**Academic Year:** [Academic Year]

---

# Abstract

Supply chain management involves coordinating products, suppliers, warehouses, inventory, and customer orders. Organizations must maintain appropriate stock levels while avoiding unnecessary inventory costs and product shortages. Managing these activities manually can make it difficult to identify potential shortages and make timely purchasing decisions.

SupplyChainIQ is an AI-powered supply chain intelligence platform designed to simplify these activities through a centralized web application. The system provides modules for user authentication, product management, supplier management, customer management, warehouse management, inventory tracking, and order processing.

The platform uses a React and TypeScript frontend, a Python FastAPI backend, and a PostgreSQL relational database. SQLAlchemy is used for database interaction, while JWT-based authentication and role-based access control help protect application resources.

An additional machine learning component uses historical sales data and Linear Regression to estimate future product demand. The forecasting results are used by the recommendation logic to identify products that may require replenishment. The system also provides analytics endpoints and dashboard visualizations to help users understand inventory and sales information.

The project demonstrates how web development, relational database management, and machine learning can be combined to address a practical supply chain management problem. The forecasting dataset used in this academic prototype is synthetic and is intended for demonstration and educational evaluation.

**Keywords:** Supply Chain Management, Inventory Management, Demand Forecasting, Machine Learning, Linear Regression, FastAPI, React, PostgreSQL.

---

# Chapter 1 — Introduction

## 1.1 Background

Supply chain management is the process of coordinating the flow of goods, information, and resources from suppliers to customers. It includes activities such as procurement, inventory management, warehouse operations, order processing, and demand planning.

Inventory management is an important part of this process. Organizations need sufficient stock to fulfil customer orders while avoiding excessive inventory.

Traditional inventory management approaches may rely on spreadsheets, manual calculations, or disconnected software systems. These approaches can make it difficult to maintain accurate stock information and anticipate future demand.

Recent developments in web technologies and machine learning provide opportunities to improve these processes. Centralized applications can manage operational information, while predictive models can help estimate future product demand.

SupplyChainIQ applies these concepts in an integrated supply chain management platform.

## 1.2 Problem Statement

Businesses managing multiple products, suppliers, warehouses, and customer orders need a reliable way to monitor their supply chain operations.

Manual processes and disconnected systems can create several difficulties:

- Maintaining consistent product and supplier information.
- Monitoring stock across multiple warehouses.
- Identifying products that may require replenishment.
- Tracking customer orders and their status.
- Estimating future product demand.
- Understanding inventory and sales trends.

The project addresses these challenges by developing a centralized platform that combines operational management, analytics, and machine learning-based demand forecasting.

## 1.3 Objectives

The primary objectives of SupplyChainIQ are:

1. Develop a centralized web-based supply chain management application.
2. Implement secure user authentication and role-based access control.
3. Provide product, supplier, customer, and warehouse management.
4. Track inventory quantities across warehouses.
5. Manage customer orders and their status transitions.
6. Develop a machine learning model for product demand forecasting.
7. Generate inventory replenishment recommendations.
8. Provide analytics to summarize supply chain information.
9. Maintain structured data using a PostgreSQL relational database.

## 1.4 Scope of the Project

The project focuses on a fictional electronics distribution business that manages products such as:

- Laptops
- Keyboards
- Computer mice
- Monitors
- Headphones
- Printers

The application provides the following functionality:

- User registration and login.
- Product and supplier records.
- Customer and warehouse records.
- Inventory quantity management.
- Order creation and processing.
- Demand forecasting.
- Stock replenishment recommendations.
- Dashboard analytics.

The current implementation is an academic prototype. It uses synthetic sales data for demonstrating machine learning functionality and is not intended to replace a production-grade enterprise resource planning system.

## 1.5 Proposed System

SupplyChainIQ provides a centralized web interface connected to a REST API backend and a PostgreSQL database.

Users can manage supply chain records through the frontend. The backend validates requests, applies business rules, and communicates with the database.

The machine learning component estimates future product demand using historical sales information. The recommendation logic combines predicted demand, current stock, supplier lead time, and reorder level to calculate suggested replenishment quantities.

The analytics module provides summarized information that can be displayed through dashboard charts and statistics.

---

# Chapter 2 — Existing and Proposed Systems

## 2.1 Existing System

Traditional inventory and supply chain processes may use spreadsheets, manual records, or separate applications for different operations.

Common limitations include:

- Repeated manual data entry.
- Difficulty maintaining synchronized records.
- Limited visibility into stock across warehouses.
- Delayed identification of stock shortages.
- Limited predictive demand-planning capabilities.
- Time-consuming preparation of reports.

These limitations can make inventory planning and operational monitoring more difficult.

## 2.2 Proposed System

The proposed SupplyChainIQ platform integrates supply chain operations into one web application.

Its major capabilities include:

- Centralized management of products, suppliers, customers, and warehouses.
- Inventory tracking across warehouse locations.
- Structured order processing.
- Authentication and role-based access.
- Machine learning-based demand prediction.
- Automated calculation of stock replenishment recommendations.
- Analytics and dashboard visualizations.

## 2.3 Advantages of the Proposed System

1. Centralized information management.
2. Reduced dependence on disconnected records.
3. Improved visibility into inventory quantities.
4. Structured order processing.
5. Predictive demand estimation.
6. Data-supported replenishment planning.
7. Easier access to operational analytics.

---

# Chapter 3 — Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend user interface |
| TypeScript | Type-safe frontend development |
| Vite | Frontend development and build tool |
| CSS | Application styling |
| Axios | HTTP communication with backend APIs |
| Recharts | Analytics and dashboard charts |
| Python | Backend and machine learning programming |
| FastAPI | REST API development |
| SQLAlchemy | Database ORM |
| PostgreSQL | Relational database |
| Pydantic | Request and response validation |
| Scikit-learn | Machine learning |
| Pandas | Sales data preparation |
| Joblib | Saving and loading trained models |
| Git and GitHub | Version control and source code hosting |

## 3.1 Frontend

The frontend is developed using React and TypeScript. It provides the user interface for accessing the different modules of SupplyChainIQ.

Axios is used to communicate with the backend APIs. Recharts is used to display analytical information through visual charts.

## 3.2 Backend

The backend is developed using Python and FastAPI.

It exposes REST API endpoints for authentication, product management, supplier management, customers, warehouses, inventory, orders, analytics, and forecasting.

Pydantic schemas validate incoming request data and structure API responses.

## 3.3 Database

PostgreSQL is used to store application information in relational tables.

SQLAlchemy provides the ORM layer, allowing Python application code to interact with database records.

## 3.4 Machine Learning

The forecasting module uses Pandas for data preparation and Scikit-learn's Linear Regression algorithm for demand prediction.

Joblib is used to save and load trained model files.

---

# Chapter 4 — System Architecture

The system consists of four major layers:

1. **Frontend Layer:** React and TypeScript application.
2. **Backend Layer:** FastAPI REST services and business logic.
3. **Database Layer:** PostgreSQL database accessed through SQLAlchemy.
4. **Machine Learning Layer:** Historical sales data, model training, and demand prediction.

The detailed architecture diagram is available in `architecture.md`.

The database entity relationships are documented in `database-er-diagram.md`.

---

# Chapter 5 — Database Design

The application uses a relational database with the following main entities:

| Entity | Description |
|---|---|
| User | Stores user accounts and roles. |
| Product | Stores product details. |
| Supplier | Stores supplier information. |
| Customer | Stores customer information. |
| Warehouse | Stores warehouse information. |
| Inventory | Tracks product quantities at warehouses. |
| Order | Stores customer orders and statuses. |
| Order Item | Stores individual products within an order. |

Primary keys uniquely identify records, while foreign keys establish relationships between related entities.

The Inventory entity connects products and warehouses. It allows the application to maintain separate stock quantities for each product at each warehouse.

The detailed logical ER diagram is provided in `database-er-diagram.md`.

---

# Chapter 6 — Implementation Overview

The application is divided into functional modules.

## 6.1 Authentication and User Management

The authentication module supports user registration and login.

JWT tokens are used to authenticate requests to protected API endpoints. Role-based access control restricts selected operations according to user permissions.

## 6.2 Product Management

The product module maintains product information such as SKU, name, category, price, supplier association, and reorder level.

## 6.3 Supplier Management

The supplier module stores supplier contact information and delivery lead time. Supplier lead time is also used by the replenishment recommendation logic.

## 6.4 Customer Management

The customer module maintains customer records used in order processing.

## 6.5 Warehouse Management

The warehouse module stores warehouse information, including name, location, and capacity.

## 6.6 Inventory Management

The inventory module tracks product quantities at individual warehouses.

It also provides stock alert and recommendation functionality to help identify inventory that may need replenishment.

## 6.7 Order Management

The order module manages customer orders and their status.

The implemented workflow includes:

- Pending
- Confirmed
- Shipped
- Delivered
- Cancelled

Business rules validate permitted status transitions. Stock is deducted when an order is successfully confirmed, subject to available inventory.

## 6.8 Analytics

The analytics module provides summary information about products, suppliers, customers, warehouses, inventory, and sales.

The frontend uses charts to present selected analytical information.

---

# Chapter 7 — Machine Learning and Demand Forecasting

The machine learning module estimates future product demand using historical sales information.

## 7.1 Dataset

The project uses a synthetic historical sales dataset stored in CSV format.

The dataset is used for educational demonstration and model development. It does not represent actual commercial sales records.

## 7.2 Data Preparation

Pandas is used to load and prepare the historical sales dataset.

The forecasting model uses features such as:

- Month index.
- Previous month's sales.

These features are supplied to the trained regression model.

## 7.3 Algorithm

SupplyChainIQ uses Linear Regression.

Linear Regression is a supervised machine learning algorithm that models the relationship between input variables and a numerical target value.

A simplified equation is:

\[
y = b_0 + b_1x_1 + b_2x_2
\]

Where:

- \(y\) represents predicted demand.
- \(b_0\) represents the intercept.
- \(b_1\) and \(b_2\) represent learned coefficients.
- \(x_1\) and \(x_2\) represent input features.

## 7.4 Model Training and Storage

The model is trained using prepared historical sales information.

Scikit-learn is used to train the regression model, and Joblib is used to save the trained model files for later use.

## 7.5 Demand Prediction

The forecasting API receives product information, previous month's sales, and the requested forecast month.

The forecasting service uses the trained model to calculate predicted demand and returns the result through the API.

## 7.6 Reorder Recommendation Logic

The recommendation module combines predicted demand with current stock information and supplier lead time.

The simplified calculation is:

Daily Forecast:

\[
\text{Daily Forecast} =
\frac{\text{Predicted Monthly Demand}}{30}
\]

Reorder Point:

\[
\text{Reorder Point} =
\lceil \text{Daily Forecast} \times
\text{Lead Time} \rceil
+\text{Reorder Level}
\]

Recommended Order Quantity:

\[
\text{Recommended Quantity} =
\max(\text{Reorder Point} - \text{Current Stock},0)
\]

This calculation provides a suggested replenishment quantity. It is a simplified academic model and does not account for every real-world supply chain factor.

---

# Chapter 8 — Testing

Functional testing is performed to verify the application's major modules.

Testing includes:

- Authentication and authorization.
- Product and supplier management.
- Customer and warehouse management.
- Inventory operations.
- Order processing.
- Demand forecasting.
- Analytics APIs.

The detailed test cases and execution records are maintained in `test-cases.md`.

Only tests that have actually been executed should be marked as Passed.

---

# Chapter 9 — Limitations and Future Enhancements

## 9.1 Current Limitations

1. The historical sales dataset is synthetic.
2. Linear Regression is a relatively simple forecasting algorithm.
3. Forecast accuracy depends on the quality and quantity of historical data.
4. The application is an academic prototype rather than a production deployment.
5. Advanced supply chain factors such as seasonal demand, promotions, transportation costs, and supplier disruptions are not fully modelled.

## 9.2 Future Enhancements

- Integrate real business sales data.
- Evaluate advanced forecasting algorithms.
- Add more comprehensive supplier performance analytics.
- Introduce automated purchase order generation.
- Add notification and alert services.
- Improve dashboard filtering and reporting.
- Implement automated testing and monitoring.
- Deploy the application to a cloud environment.

---

# Chapter 10 — Conclusion

SupplyChainIQ demonstrates the integration of modern web technologies, relational database management, and machine learning in a supply chain management application.

The platform provides centralized management of products, suppliers, customers, warehouses, inventory, and orders. It also demonstrates how machine learning can estimate future demand and support inventory replenishment decisions.

The project provides practical experience in frontend development, REST API design, database integration, authentication, machine learning, analytics, and version control.

Although the current prototype uses synthetic sales data and simplified forecasting logic, it establishes a foundation for future enhancements using real-world business data and more advanced predictive models.

---

# References

1. React Documentation — https://react.dev/
2. TypeScript Documentation — https://www.typescriptlang.org/docs/
3. FastAPI Documentation — https://fastapi.tiangolo.com/
4. PostgreSQL Documentation — https://www.postgresql.org/docs/
5. SQLAlchemy Documentation — https://docs.sqlalchemy.org/
6. Scikit-learn Documentation — https://scikit-learn.org/stable/
7. Pandas Documentation — https://pandas.pydata.org/docs/
8. Recharts Documentation — https://recharts.org/
9. Pydantic Documentation — https://docs.pydantic.dev/
10. Git Documentation — https://git-scm.com/doc/