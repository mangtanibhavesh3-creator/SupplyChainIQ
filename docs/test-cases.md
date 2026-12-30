# SupplyChainIQ — Software Test Cases and Results

## 1. Introduction

This document describes the functional test cases designed for SupplyChainIQ, an AI-powered supply chain intelligence platform.

Testing verifies that the application's major modules behave as expected, including authentication, product management, supplier management, inventory, order processing, demand forecasting, and analytics.

## 2. Testing Approach

The project uses manual functional testing through the following methods:

- API testing using FastAPI Swagger UI (`/docs`).
- Frontend testing through the React application.
- Database verification using PostgreSQL.
- Validation of successful and unsuccessful requests.
- Verification of order status transitions and inventory updates.

**Note:** Only mark a test as Passed after executing it and confirming the actual result.

## 3. Functional Test Cases

| Test ID | Module | Test Scenario | Expected Result |
|---|---|---|---|
| TC-01 | Authentication | Register a new user with valid details | User account is created successfully. |
| TC-02 | Authentication | Log in with valid credentials | JWT access token is returned. |
| TC-03 | Authentication | Log in with an incorrect password | Login is rejected. |
| TC-04 | Authentication | Access a protected endpoint without a token | Request is rejected. |
| TC-05 | Products | Create a product with valid details | Product is created successfully. |
| TC-06 | Products | Retrieve the product list | Existing products are displayed. |
| TC-07 | Suppliers | Create a supplier | Supplier record is created. |
| TC-08 | Customers | Create a customer | Customer record is created. |
| TC-09 | Warehouses | Create a warehouse | Warehouse record is created. |
| TC-10 | Inventory | Add stock for a product in a warehouse | Inventory quantity is saved. |
| TC-11 | Inventory | Request inventory alerts | Low-stock products are identified. |
| TC-12 | Inventory | Request AI reorder recommendations | Forecast-based reorder information is returned. |
| TC-13 | Orders | Create an order | Order is created with Pending status. |
| TC-14 | Orders | Confirm an order with sufficient stock | Order is confirmed and stock is deducted. |
| TC-15 | Orders | Attempt to confirm an order with insufficient stock | Confirmation is rejected. |
| TC-16 | Orders | Ship a confirmed order | Order status changes to Shipped. |
| TC-17 | Orders | Deliver a shipped order | Order status changes to Delivered. |
| TC-18 | Forecasting | Request demand prediction with valid inputs | Predicted demand is returned. |
| TC-19 | Analytics | Request dashboard overview | Summary metrics are returned. |
| TC-20 | Analytics | Request sales analytics | Sales data is returned. |
| TC-21 | Inventory | Retrieve inventory records | Inventory records are returned. |
| TC-22 | Orders | Retrieve existing orders | Order records are returned. |

## 4. Test Execution Results

The following table is a template for recording actual execution results.

| Test ID | Actual Result | Status |
|---|---|---|
| TC-01 to TC-04 | Record after execution | Not Tested |
| TC-05 to TC-06 | Record after execution | Not Tested |
| TC-07 to TC-09 | Record after execution | Not Tested |
| TC-10 to TC-12 | Record after execution | Not Tested |
| TC-13 to TC-17 | Record after execution | Not Tested |
| TC-18 | Record after execution | Not Tested |
| TC-19 to TC-20 | Record after execution | Not Tested |

Status definitions:

- **Passed:** Actual result matches expected result.
- **Failed:** Actual result differs from expected result.
- **Not Tested:** Test has not yet been executed.

## 5. Important Validation Scenarios

### Authentication
- Verify that valid login credentials return an access token.
- Verify that protected routes require authentication.
- Verify that user roles control access to restricted operations.

### Inventory
- Verify that inventory quantities cannot become negative.
- Verify that stock alerts identify products requiring attention.
- Verify that duplicate product and warehouse inventory combinations are handled correctly.

### Order Management
- Verify that an order starts with Pending status.
- Verify that stock is deducted only after successful confirmation.
- Verify that invalid status transitions are rejected.
- Verify that insufficient stock prevents order confirmation.

### Machine Learning
- Verify that the forecasting model loads successfully.
- Verify that valid product and sales inputs produce a prediction.
- Verify that AI reorder recommendations use predicted demand and supplier lead time.

## 6. Limitations

- The sales dataset contains synthetic sample data for academic demonstration.
- Manual testing does not replace automated unit, integration, and load testing.
- Forecasting accuracy depends on the quality and quantity of historical sales data.
- Production deployment would require additional security, performance, and reliability testing.

## 7. Conclusion

Functional testing provides a structured way to evaluate the major features of SupplyChainIQ. The documented test cases cover the application's core workflows and provide a basis for recording actual test execution results and identifying defects.