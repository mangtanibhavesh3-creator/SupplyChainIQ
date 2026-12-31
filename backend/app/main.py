import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text, inspect
from app.routes import forecasting
from app.database.connection import engine, Base
from app import models
from app.routes import (
    products, suppliers, customers,
    warehouses, inventory, orders, auth, analytics
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="SupplyChainIQ API",
    description="AI-Powered Supply Chain Intelligence Platform",
    version="1.0.0",
    lifespan=lifespan
)

frontend_url = os.getenv("FRONTEND_URL", "").rstrip("/")


allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://supply-chain-iq-three.vercel.app",
]

frontend_url = os.getenv("FRONTEND_URL", "").rstrip("/")

if frontend_url and frontend_url not in allowed_origins:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(products.router)
app.include_router(suppliers.router)
app.include_router(customers.router)
app.include_router(warehouses.router)
app.include_router(inventory.router)
app.include_router(orders.router)
app.include_router(auth.router)
app.include_router(forecasting.router)
app.include_router(analytics.router)
@app.get("/")
def home():
    return {
        "message": "Welcome to SupplyChainIQ API",
        "status": "Running"
    }


@app.get("/health/db")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {
            "database": "Connected",
            "status": "Healthy"
        }
    except Exception:
        return {
            "database": "Disconnected",
            "status": "Unhealthy"
        }


@app.get("/health/tables")
def check_tables():
    tables = inspect(engine).get_table_names()
    return {
        "status": "Success",
        "tables": tables,
        "total_tables": len(tables)
    }