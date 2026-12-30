
from app.models.supplier import Supplier
from app.schemas.supplier import SupplierCreate, SupplierOut
from app.routes.resource import make_resource_router

router = make_resource_router(
    "/suppliers",
    "Suppliers",
    Supplier,
    SupplierCreate,
    SupplierOut,
    create_roles=("admin", "inventory_manager"),
    update_roles=("admin", "inventory_manager")
)
