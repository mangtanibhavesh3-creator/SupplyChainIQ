
from app.models.customer import Customer
from app.schemas.customer import CustomerCreate, CustomerOut
from app.routes.resource import make_resource_router

router = make_resource_router(
    "/customers",
    "Customers",
    Customer,
    CustomerCreate,
    CustomerOut,
    create_roles=("admin", "sales_manager"),
    update_roles=("admin", "sales_manager")
)
