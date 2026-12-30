
from app.models.warehouse import Warehouse
from app.schemas.warehouse import WarehouseCreate, WarehouseOut
from app.routes.resource import make_resource_router

router = make_resource_router(
    "/warehouses",
    "Warehouses",
    Warehouse,
    WarehouseCreate,
    WarehouseOut,
    create_roles=("admin", "inventory_manager"),
    update_roles=("admin", "inventory_manager")
)
