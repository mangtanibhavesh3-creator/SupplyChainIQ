
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    AlertCircle,
    CheckCircle2,
    ClipboardList,
    Package,
    Plus,
    Search,
    ShoppingCart,
    Truck,
    XCircle,
} from "lucide-react";
import api from "../services/api";

type Customer = {
    id: number;
    name: string;
    email?: string | null;
};

type Product = {
    id: number;
    sku: string;
    name: string;
    category: string;
    unit_price: number | string;
    is_active: boolean;
};

type OrderItem = {
    id: number;
    product_id: number;
    quantity: number;
    unit_price: number | string;
};

type Order = {
    id: number;
    customer_id: number;
    order_date: string;
    status: string;
    total_amount: number | string;
    items: OrderItem[];
};

type DraftItem = {
    product_id: string;
    quantity: string;
};

const emptyItem: DraftItem = {
    product_id: "",
    quantity: "1",
};

const currency = (value: number | string) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(value || 0));

const formatDate = (value: string) =>
    new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });

function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    const [customerId, setCustomerId] = useState("");
    const [draftItems, setDraftItems] = useState<DraftItem[]>([{ ...emptyItem }]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [actionId, setActionId] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadOrdersData = async () => {
        setLoading(true);
        setError("");

        try {
            const [ordersResponse, customersResponse, productsResponse] =
                await Promise.all([
                    api.get("/orders/"),
                    api.get("/customers/"),
                    api.get("/products/"),
                ]);

            setOrders(ordersResponse.data);
            setCustomers(customersResponse.data);
            setProducts(productsResponse.data);
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Could not load orders. Check the backend connection and your login."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrdersData();
    }, []);

    const customerMap = useMemo(
        () => new Map(customers.map((customer) => [customer.id, customer])),
        [customers]
    );

    const productMap = useMemo(
        () => new Map(products.map((product) => [product.id, product])),
        [products]
    );

    const pendingCount = orders.filter((order) => order.status === "Pending").length;
    const confirmedCount = orders.filter((order) => order.status === "Confirmed").length;
    const shippedCount = orders.filter((order) => order.status === "Shipped").length;
    const deliveredCount = orders.filter((order) => order.status === "Delivered").length;

    const totalRevenue = orders
        .filter((order) =>
            ["Confirmed", "Shipped", "Delivered"].includes(order.status)
        )
        .reduce((sum, order) => sum + Number(order.total_amount), 0);

    const filteredOrders = orders.filter((order) => {
        const customer = customerMap.get(order.customer_id);
        const query = search.toLowerCase();

        const matchesSearch =
            String(order.id).includes(query) ||
            (customer?.name || "").toLowerCase().includes(query);

        const matchesStatus =
            statusFilter === "All" || order.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const draftTotal = draftItems.reduce((sum, item) => {
        const product = productMap.get(Number(item.product_id));
        const quantity = Number(item.quantity);

        if (!product || !Number.isInteger(quantity) || quantity <= 0) {
            return sum;
        }

        return sum + Number(product.unit_price) * quantity;
    }, 0);

    const updateDraftItem = (
        index: number,
        field: keyof DraftItem,
        value: string
    ) => {
        setDraftItems((current) =>
            current.map((item, itemIndex) =>
                itemIndex === index ? { ...item, [field]: value } : item
            )
        );
    };

    const addDraftItem = () => {
        setDraftItems((current) => [...current, { ...emptyItem }]);
    };

    const removeDraftItem = (index: number) => {
        setDraftItems((current) =>
            current.length === 1
                ? current
                : current.filter((_, itemIndex) => itemIndex !== index)
        );
    };

    const handleCreateOrder = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!customerId) {
            setError("Please select a customer.");
            return;
        }

        if (draftItems.some((item) => !item.product_id)) {
            setError("Please select a product for every order row.");
            return;
        }

        const productIds = draftItems.map((item) => Number(item.product_id));

        if (new Set(productIds).size !== productIds.length) {
            setError("Each product can appear only once in an order.");
            return;
        }

        const invalidQuantity = draftItems.some((item) => {
            const quantity = Number(item.quantity);
            return !Number.isInteger(quantity) || quantity <= 0;
        });

        if (invalidQuantity) {
            setError("Every product quantity must be a positive whole number.");
            return;
        }

        setSaving(true);

        try {
            const response = await api.post("/orders/", {
                customer_id: Number(customerId),
                items: draftItems.map((item) => ({
                    product_id: Number(item.product_id),
                    quantity: Number(item.quantity),
                })),
            });

            setOrders((current) => [response.data, ...current]);
            setCustomerId("");
            setDraftItems([{ ...emptyItem }]);
            setSuccess(`Order #${response.data.id} created successfully as Pending.`);
            await loadOrdersData();
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Could not create the order. Please check the selected customer and products."
            );
        } finally {
            setSaving(false);
        }
    };

    const performOrderAction = async (
        orderId: number,
        action: "confirm" | "ship" | "deliver" | "cancel"
    ) => {
        const actionLabels = {
            confirm: "confirm",
            ship: "ship",
            deliver: "mark as delivered",
            cancel: "cancel",
        };

        const confirmed = window.confirm(
            `Are you sure you want to ${actionLabels[action]} order #${orderId}?`
        );

        if (!confirmed) return;

        setActionId(orderId);
        setError("");
        setSuccess("");

        try {
            const response = await api.post(`/orders/${orderId}/${action}`);
            setOrders((current) =>
                current.map((order) =>
                    order.id === orderId ? response.data : order
                )
            );

            setSuccess(`Order #${orderId} updated to ${response.data.status}.`);

            await loadOrdersData();
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                `Could not ${actionLabels[action]} this order. Check your permissions and order status.`
            );
        } finally {
            setActionId(null);
        }
    };

    const getStatusClass = (status: string) => {
        switch (status) {
            case "Pending":
                return "order-status-pending";
            case "Confirmed":
                return "order-status-confirmed";
            case "Shipped":
                return "order-status-shipped";
            case "Delivered":
                return "order-status-delivered";
            case "Cancelled":
                return "order-status-cancelled";
            default:
                return "";
        }
    };

    return (
        <div className="orders-page">
            <div className="orders-heading">
                <div>
                    <span className="orders-eyebrow">SUPPLY CHAIN MANAGEMENT</span>
                    <h2>Orders Management</h2>
                    <p>Create customer orders and manage their fulfilment lifecycle.</p>
                </div>

                <button
                    type="button"
                    className="orders-refresh-button"
                    onClick={loadOrdersData}
                    disabled={loading}
                >
                    <ClipboardList size={17} />
                    Refresh orders
                </button>
            </div>

            {error && (
                <div className="orders-message orders-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="orders-message orders-success">
                    <CheckCircle2 size={18} />
                    <span>{success}</span>
                </div>
            )}

            <div className="orders-stat-grid">
                <div className="orders-stat-card stat-blue">
                    <ClipboardList size={21} />
                    <span>Total orders</span>
                    <strong>{orders.length}</strong>
                    <small>All recorded orders</small>
                </div>

                <div className="orders-stat-card stat-peach">
                    <ShoppingCart size={21} />
                    <span>Pending</span>
                    <strong>{pendingCount}</strong>
                    <small>Awaiting confirmation</small>
                </div>

                <div className="orders-stat-card stat-lavender">
                    <Package size={21} />
                    <span>Confirmed / shipped</span>
                    <strong>{confirmedCount + shippedCount}</strong>
                    <small>Being processed</small>
                </div>

                <div className="orders-stat-card stat-sage">
                    <CheckCircle2 size={21} />
                    <span>Delivered</span>
                    <strong>{deliveredCount}</strong>
                    <small>Successfully completed</small>
                </div>
            </div>

            <section className="orders-revenue-card">
                <div>
                    <span>Processed order value</span>
                    <strong>{currency(totalRevenue)}</strong>
                    <small>Confirmed, shipped and delivered orders</small>
                </div>
                <Truck size={32} />
            </section>

            <section className="orders-panel">
                <div className="orders-panel-heading">
                    <div>
                        <h3><Plus size={19} /> Create a customer order</h3>
                        <p>Select a customer and add one or more products.</p>
                    </div>
                </div>

                <form onSubmit={handleCreateOrder}>
                    <div className="orders-form-top">
                        <label>
                            Customer
                            <select
                                value={customerId}
                                onChange={(event) => setCustomerId(event.target.value)}
                                required
                            >
                                <option value="">Select customer</option>
                                {customers.map((customer) => (
                                    <option key={customer.id} value={customer.id}>
                                        {customer.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <div className="orders-draft-heading">
                        <strong>Order items</strong>
                        <button type="button" onClick={addDraftItem}>
                            <Plus size={15} /> Add product
                        </button>
                    </div>

                    <div className="orders-draft-list">
                        {draftItems.map((item, index) => (
                            <div className="orders-draft-row" key={index}>
                                <label>
                                    Product
                                    <select
                                        value={item.product_id}
                                        onChange={(event) =>
                                            updateDraftItem(index, "product_id", event.target.value)
                                        }
                                        required
                                    >
                                        <option value="">Select product</option>
                                        {products
                                            .filter((product) => product.is_active)
                                            .map((product) => (
                                                <option key={product.id} value={product.id}>
                                                    {product.name} ({product.sku})
                                                </option>
                                            ))}
                                    </select>
                                </label>

                                <label>
                                    Quantity
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={item.quantity}
                                        onChange={(event) =>
                                            updateDraftItem(index, "quantity", event.target.value)
                                        }
                                        required
                                    />
                                </label>

                                <div className="orders-draft-price">
                                    <span>Unit price</span>
                                    <strong>
                                        {item.product_id
                                            ? currency(
                                                productMap.get(Number(item.product_id))?.unit_price || 0
                                            )
                                            : "—"}
                                    </strong>
                                </div>

                                <div className="orders-draft-price">
                                    <span>Line total</span>
                                    <strong>
                                        {item.product_id
                                            ? currency(
                                                Number(
                                                    productMap.get(Number(item.product_id))?.unit_price || 0
                                                ) * Number(item.quantity || 0)
                                            )
                                            : "—"}
                                    </strong>
                                </div>

                                <button
                                    type="button"
                                    className="orders-remove-item"
                                    onClick={() => removeDraftItem(index)}
                                    disabled={draftItems.length === 1}
                                    aria-label="Remove product row"
                                >
                                    <XCircle size={18} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="orders-form-footer">
                        <div className="orders-estimated-total">
                            <span>Estimated order total</span>
                            <strong>{currency(draftTotal)}</strong>
                            <small>Final amount is calculated by the backend.</small>
                        </div>

                        <button type="submit" disabled={saving}>
                            <Plus size={17} />
                            {saving ? "Creating order..." : "Create pending order"}
                        </button>
                    </div>
                </form>
            </section>

            <section className="orders-panel">
                <div className="orders-panel-heading orders-list-heading">
                    <div>
                        <h3><ClipboardList size={19} /> Order history</h3>
                        <p>Review orders and manage their status.</p>
                    </div>

                    <div className="orders-filters">
                        <div className="orders-search">
                            <Search size={16} />
                            <input
                                type="search"
                                placeholder="Search order or customer..."
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            aria-label="Filter orders by status"
                        >
                            <option value="All">All statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="orders-empty">Loading orders...</div>
                ) : filteredOrders.length === 0 ? (
                    <div className="orders-empty">
                        <ShoppingCart size={30} />
                        <strong>No orders found</strong>
                        <span>Create an order above or change your search filters.</span>
                    </div>
                ) : (
                    <div className="orders-table-wrapper">
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map((order) => {
                                    const customer = customerMap.get(order.customer_id);
                                    const busy = actionId === order.id;

                                    return (
                                        <>
                                            <tr key={order.id}>
                                                <td><strong>#{order.id}</strong></td>
                                                <td>
                                                    <strong>{customer?.name || `Customer #${order.customer_id}`}</strong>
                                                    <small>{customer?.email || "Customer"}</small>
                                                </td>
                                                <td>{formatDate(order.order_date)}</td>
                                                <td>{order.items.length}</td>
                                                <td><strong>{currency(order.total_amount)}</strong></td>
                                                <td>
                                                    <span className={`order-status ${getStatusClass(order.status)}`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="orders-action-buttons">
                                                        <button
                                                            type="button"
                                                            className="orders-details-button"
                                                            onClick={() =>
                                                                setExpandedOrder(
                                                                    expandedOrder === order.id ? null : order.id
                                                                )
                                                            }
                                                        >
                                                            {expandedOrder === order.id ? "Hide" : "Details"}
                                                        </button>

                                                        {order.status === "Pending" && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    className="orders-confirm-button"
                                                                    disabled={busy}
                                                                    onClick={() =>
                                                                        performOrderAction(order.id, "confirm")
                                                                    }
                                                                >
                                                                    Confirm
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="orders-cancel-button"
                                                                    disabled={busy}
                                                                    onClick={() =>
                                                                        performOrderAction(order.id, "cancel")
                                                                    }
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </>
                                                        )}

                                                        {order.status === "Confirmed" && (
                                                            <button
                                                                type="button"
                                                                className="orders-confirm-button"
                                                                disabled={busy}
                                                                onClick={() =>
                                                                    performOrderAction(order.id, "ship")
                                                                }
                                                            >
                                                                Ship
                                                            </button>
                                                        )}

                                                        {order.status === "Shipped" && (
                                                            <button
                                                                type="button"
                                                                className="orders-confirm-button"
                                                                disabled={busy}
                                                                onClick={() =>
                                                                    performOrderAction(order.id, "deliver")
                                                                }
                                                            >
                                                                Deliver
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>

                                            {expandedOrder === order.id && (
                                                <tr key={`details-${order.id}`}>
                                                    <td colSpan={7}>
                                                        <div className="orders-detail-box">
                                                            <strong>Order #{order.id} details</strong>
                                                            {order.items.map((item) => {
                                                                const product = productMap.get(item.product_id);
                                                                return (
                                                                    <div className="orders-detail-item" key={item.id}>
                                                                        <span>
                                                                            {product?.name || `Product #${item.product_id}`}
                                                                            {" "}× {item.quantity}
                                                                        </span>
                                                                        <strong>
                                                                            {currency(Number(item.unit_price) * item.quantity)}
                                                                        </strong>
                                                                    </div>
                                                                );
                                                            })}
                                                            <div className="orders-detail-total">
                                                                <span>Total</span>
                                                                <strong>{currency(order.total_amount)}</strong>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <p className="orders-permission-note">
                Actions are protected by your backend role permissions. If your account
                is not authorised for an action, the API will reject it and display an
                error message.
            </p>
        </div>
    );
}

export default OrdersPage;
