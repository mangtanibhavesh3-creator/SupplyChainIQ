
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    AlertTriangle,
    BrainCircuit,
    Boxes,
    CheckCircle2,
    Package,
    Plus,
    RefreshCw,
    Search,
    Save,
    TrendingUp,
    Warehouse,
} from "lucide-react";
import api from "../services/api";

type Product = {
    id: number;
    sku: string;
    name: string;
    category: string;
    reorder_level: number;
};

type WarehouseRecord = {
    id: number;
    name: string;
    location: string;
};

type InventoryRecord = {
    id: number;
    product_id: number;
    warehouse_id: number;
    quantity: number;
    updated_at: string;
};

type InventoryAlert = {
    product_id: number;
    sku: string;
    product_name: string;
    category: string;
    total_quantity: number;
    reorder_level: number;
    shortage_quantity: number;
    status: "low_stock" | "out_of_stock" | string;
};

type ReorderRecommendation = {
    product_id: number;
    sku: string;
    product_name: string;
    category: string;
    current_stock: number;
    sales_last_30_days: number;
    average_daily_demand: number;
    supplier_lead_time_days: number;
    reorder_level: number;
    reorder_point: number;
    recommended_order_quantity: number;
    status: string;
};

type AIRecommendation = {
    product_id: number;
    sku: string;
    product_name: string;
    current_stock: number;
    sales_last_30_days: number;
    predicted_monthly_demand: number;
    supplier_lead_time_days: number;
    reorder_level: number;
    reorder_point: number;
    recommended_order_quantity: number;
    status: string;
};

type InventoryForm = {
    product_id: string;
    warehouse_id: string;
    quantity: string;
};

const emptyForm: InventoryForm = {
    product_id: "",
    warehouse_id: "",
    quantity: "0",
};

function getNextMonth() {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function InventoryPage() {
    const [inventory, setInventory] = useState<InventoryRecord[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [warehouses, setWarehouses] = useState<WarehouseRecord[]>([]);
    const [alerts, setAlerts] = useState<InventoryAlert[]>([]);
    const [recommendations, setRecommendations] = useState<ReorderRecommendation[]>([]);
    const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>([]);

    const [form, setForm] = useState<InventoryForm>(emptyForm);
    const [search, setSearch] = useState("");
    const [forecastMonth, setForecastMonth] = useState(getNextMonth());

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loadingAI, setLoadingAI] = useState(false);
    const [editingQuantities, setEditingQuantities] = useState<Record<number, string>>({});
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadInventoryData = async () => {
        setLoading(true);
        setError("");

        try {
            const [
                inventoryResponse,
                productsResponse,
                warehousesResponse,
                alertsResponse,
                recommendationsResponse,
            ] = await Promise.all([
                api.get("/inventory/"),
                api.get("/products/"),
                api.get("/warehouses/"),
                api.get("/inventory/alerts"),
                api.get("/inventory/recommendations"),
            ]);

            setInventory(inventoryResponse.data);
            setProducts(productsResponse.data);
            setWarehouses(warehousesResponse.data);
            setAlerts(alertsResponse.data);
            setRecommendations(recommendationsResponse.data);

            const quantityDrafts: Record<number, string> = {};
            inventoryResponse.data.forEach((item: InventoryRecord) => {
                quantityDrafts[item.id] = String(item.quantity);
            });
            setEditingQuantities(quantityDrafts);
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Could not load inventory data. Check that the backend is running and you are logged in."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInventoryData();
    }, []);

    const productMap = useMemo(
        () => new Map(products.map((product) => [product.id, product])),
        [products]
    );

    const warehouseMap = useMemo(
        () => new Map(warehouses.map((warehouse) => [warehouse.id, warehouse])),
        [warehouses]
    );

    const totalStock = inventory.reduce((sum, item) => sum + item.quantity, 0);

    const lowStockCount = alerts.filter(
        (alert) => alert.status === "low_stock"
    ).length;

    const outOfStockCount = alerts.filter(
        (alert) => alert.status === "out_of_stock"
    ).length;

    const filteredInventory = inventory.filter((item) => {
        const product = productMap.get(item.product_id);
        const warehouse = warehouseMap.get(item.warehouse_id);

        const searchText = [
            product?.name,
            product?.sku,
            product?.category,
            warehouse?.name,
            warehouse?.location,
        ]
            .join(" ")
            .toLowerCase();

        return searchText.includes(search.toLowerCase());
    });

    const handleCreateInventory = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!form.product_id || !form.warehouse_id) {
            setError("Please select both a product and a warehouse.");
            return;
        }

        const quantity = Number(form.quantity);

        if (!Number.isInteger(quantity) || quantity < 0) {
            setError("Quantity must be a whole number greater than or equal to zero.");
            return;
        }

        setSaving(true);

        try {
            await api.post("/inventory/", {
                product_id: Number(form.product_id),
                warehouse_id: Number(form.warehouse_id),
                quantity,
            });

            setForm(emptyForm);
            setSuccess("Inventory record created successfully.");
            await loadInventoryData();
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Could not create inventory record. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateQuantity = async (item: InventoryRecord) => {
        setError("");
        setSuccess("");

        const quantity = Number(editingQuantities[item.id]);

        if (!Number.isInteger(quantity) || quantity < 0) {
            setError("Please enter a valid whole-number quantity.");
            return;
        }

        try {
            await api.patch(`/inventory/${item.id}`, { quantity });
            setSuccess("Stock quantity updated successfully.");
            await loadInventoryData();
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Could not update this stock record."
            );
        }
    };

    const loadAIRecommendations = async () => {
        if (!/^\d{4}-\d{2}$/.test(forecastMonth)) {
            setError("Please select a valid forecast month.");
            return;
        }

        setLoadingAI(true);
        setError("");
        setSuccess("");

        try {
            const response = await api.get("/inventory/recommendations/ai", {
                params: { forecast_month: forecastMonth },
            });

            setAiRecommendations(response.data);
            setSuccess(`AI forecast loaded for ${forecastMonth}.`);
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Could not load AI recommendations. Check that the forecasting model is available."
            );
        } finally {
            setLoadingAI(false);
        }
    };

    return (
        <div className="inventory-page">
            <div className="inventory-heading">
                <div>
                    <span className="inventory-eyebrow">SUPPLY CHAIN MANAGEMENT</span>
                    <h2>Inventory Management</h2>
                    <p>Monitor stock levels, manage warehouse quantities, and plan reorders.</p>
                </div>

                <button
                    className="inventory-refresh-button"
                    onClick={loadInventoryData}
                    disabled={loading}
                    type="button"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="inventory-message inventory-error">
                    <AlertTriangle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="inventory-message inventory-success">
                    <CheckCircle2 size={18} />
                    <span>{success}</span>
                </div>
            )}

            <div className="inventory-stat-grid">
                <div className="inventory-stat-card stat-blue">
                    <div className="inventory-stat-icon"><Boxes size={21} /></div>
                    <span>Total stock units</span>
                    <strong>{totalStock.toLocaleString()}</strong>
                    <small>Across all warehouses</small>
                </div>

                <div className="inventory-stat-card stat-peach">
                    <div className="inventory-stat-icon"><AlertTriangle size={21} /></div>
                    <span>Low-stock products</span>
                    <strong>{lowStockCount}</strong>
                    <small>At or below reorder level</small>
                </div>

                <div className="inventory-stat-card stat-lavender">
                    <div className="inventory-stat-icon"><Package size={21} /></div>
                    <span>Out-of-stock products</span>
                    <strong>{outOfStockCount}</strong>
                    <small>Currently have zero stock</small>
                </div>

                <div className="inventory-stat-card stat-sage">
                    <div className="inventory-stat-icon"><Warehouse size={21} /></div>
                    <span>Warehouse locations</span>
                    <strong>{warehouses.length}</strong>
                    <small>Registered warehouses</small>
                </div>
            </div>

            <section className="inventory-panel">
                <div className="inventory-panel-heading">
                    <div>
                        <h3><Plus size={19} /> Add inventory stock</h3>
                        <p>Create a stock record for a product at a warehouse.</p>
                    </div>
                </div>

                <form className="inventory-form" onSubmit={handleCreateInventory}>
                    <label>
                        Product
                        <select
                            value={form.product_id}
                            onChange={(event) =>
                                setForm({ ...form, product_id: event.target.value })
                            }
                            required
                        >
                            <option value="">Select product</option>
                            {products.map((product) => (
                                <option key={product.id} value={product.id}>
                                    {product.name} ({product.sku})
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Warehouse
                        <select
                            value={form.warehouse_id}
                            onChange={(event) =>
                                setForm({ ...form, warehouse_id: event.target.value })
                            }
                            required
                        >
                            <option value="">Select warehouse</option>
                            {warehouses.map((warehouse) => (
                                <option key={warehouse.id} value={warehouse.id}>
                                    {warehouse.name} — {warehouse.location}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Initial quantity
                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={form.quantity}
                            onChange={(event) =>
                                setForm({ ...form, quantity: event.target.value })
                            }
                            required
                        />
                    </label>

                    <button type="submit" disabled={saving}>
                        <Plus size={17} />
                        {saving ? "Adding..." : "Add stock"}
                    </button>
                </form>

                <small className="inventory-form-note">
                    A product can have only one stock record per warehouse. If a record
                    already exists, update its quantity in the table below.
                </small>
            </section>

            <section className="inventory-panel">
                <div className="inventory-panel-heading inventory-table-heading">
                    <div>
                        <h3><Boxes size={19} /> Stock by warehouse</h3>
                        <p>Review and update individual product stock records.</p>
                    </div>

                    <div className="inventory-search">
                        <Search size={17} />
                        <input
                            type="search"
                            placeholder="Search product or warehouse..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="inventory-loading">Loading inventory...</div>
                ) : filteredInventory.length === 0 ? (
                    <div className="inventory-empty">
                        <Boxes size={30} />
                        <strong>No inventory records found</strong>
                        <span>Add stock above or try another search.</span>
                    </div>
                ) : (
                    <div className="inventory-table-wrapper">
                        <table className="inventory-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Warehouse</th>
                                    <th>Current stock</th>
                                    <th>Updated quantity</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredInventory.map((item) => {
                                    const product = productMap.get(item.product_id);
                                    const warehouse = warehouseMap.get(item.warehouse_id);

                                    return (
                                        <tr key={item.id}>
                                            <td>
                                                <strong>{product?.name || `Product #${item.product_id}`}</strong>
                                                <small>{product?.category || "Uncategorised"}</small>
                                            </td>
                                            <td>{product?.sku || "—"}</td>
                                            <td>
                                                <strong>{warehouse?.name || `Warehouse #${item.warehouse_id}`}</strong>
                                                <small>{warehouse?.location || ""}</small>
                                            </td>
                                            <td>
                                                <span className="inventory-quantity">
                                                    {item.quantity}
                                                </span>
                                            </td>
                                            <td>
                                                <input
                                                    className="inventory-quantity-input"
                                                    type="number"
                                                    min="0"
                                                    step="1"
                                                    value={editingQuantities[item.id] ?? String(item.quantity)}
                                                    onChange={(event) =>
                                                        setEditingQuantities({
                                                            ...editingQuantities,
                                                            [item.id]: event.target.value,
                                                        })
                                                    }
                                                    aria-label={`New quantity for ${product?.name || "product"}`}
                                                />
                                            </td>
                                            <td>
                                                <button
                                                    className="inventory-save-button"
                                                    type="button"
                                                    onClick={() => handleUpdateQuantity(item)}
                                                    disabled={
                                                        Number(editingQuantities[item.id]) === item.quantity
                                                    }
                                                >
                                                    <Save size={15} />
                                                    Save
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="inventory-panel">
                <div className="inventory-panel-heading">
                    <div>
                        <h3><AlertTriangle size={19} /> Stock alerts</h3>
                        <p>Products whose total stock has reached or fallen below their reorder level.</p>
                    </div>
                </div>

                {alerts.length === 0 ? (
                    <div className="inventory-empty compact">
                        <CheckCircle2 size={25} />
                        <strong>All products are above their reorder levels.</strong>
                    </div>
                ) : (
                    <div className="inventory-alert-list">
                        {alerts.map((alert) => (
                            <div className="inventory-alert-row" key={alert.product_id}>
                                <div className="inventory-alert-icon">
                                    <AlertTriangle size={19} />
                                </div>
                                <div className="inventory-alert-info">
                                    <strong>{alert.product_name}</strong>
                                    <span>{alert.sku} · {alert.category}</span>
                                </div>
                                <div className="inventory-alert-numbers">
                                    <strong>{alert.total_quantity} units</strong>
                                    <span>Reorder level: {alert.reorder_level}</span>
                                </div>
                                <span
                                    className={`inventory-status ${alert.status === "out_of_stock" ? "status-out" : "status-low"
                                        }`}
                                >
                                    {alert.status === "out_of_stock" ? "Out of stock" : "Low stock"}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="inventory-panel">
                <div className="inventory-panel-heading">
                    <div>
                        <h3><TrendingUp size={19} /> Reorder recommendations</h3>
                        <p>Suggested quantities based on the last 30 days of recorded sales and supplier lead times.</p>
                    </div>
                </div>

                {recommendations.length === 0 ? (
                    <div className="inventory-empty compact">
                        <CheckCircle2 size={25} />
                        <strong>No reorder recommendations at this time.</strong>
                    </div>
                ) : (
                    <div className="inventory-table-wrapper">
                        <table className="inventory-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Current stock</th>
                                    <th>Sales (30 days)</th>
                                    <th>Supplier lead time</th>
                                    <th>Reorder point</th>
                                    <th>Suggested quantity</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recommendations.map((item) => (
                                    <tr key={item.product_id}>
                                        <td>
                                            <strong>{item.product_name}</strong>
                                            <small>{item.sku}</small>
                                        </td>
                                        <td>{item.current_stock}</td>
                                        <td>{item.sales_last_30_days}</td>
                                        <td>{item.supplier_lead_time_days} days</td>
                                        <td>{item.reorder_point}</td>
                                        <td>
                                            <strong className="inventory-reorder-number">
                                                {item.recommended_order_quantity}
                                            </strong>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="inventory-panel inventory-ai-panel">
                <div className="inventory-panel-heading">
                    <div>
                        <h3><BrainCircuit size={20} /> AI demand forecasting</h3>
                        <p>Use the trained forecasting model to estimate monthly demand and calculate suggested reorder quantities.</p>
                    </div>
                </div>

                <div className="inventory-ai-controls">
                    <label>
                        Forecast month
                        <input
                            type="month"
                            value={forecastMonth}
                            onChange={(event) => setForecastMonth(event.target.value)}
                        />
                    </label>

                    <button
                        type="button"
                        onClick={loadAIRecommendations}
                        disabled={loadingAI}
                    >
                        <BrainCircuit size={17} />
                        {loadingAI ? "Generating forecast..." : "Generate AI forecast"}
                    </button>
                </div>

                {aiRecommendations.length > 0 && (
                    <div className="inventory-table-wrapper">
                        <table className="inventory-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Current stock</th>
                                    <th>Previous sales</th>
                                    <th>Predicted demand</th>
                                    <th>Reorder point</th>
                                    <th>Suggested order</th>
                                </tr>
                            </thead>
                            <tbody>
                                {aiRecommendations.map((item) => (
                                    <tr key={item.product_id}>
                                        <td>
                                            <strong>{item.product_name}</strong>
                                            <small>{item.sku}</small>
                                        </td>
                                        <td>{item.current_stock}</td>
                                        <td>{item.sales_last_30_days}</td>
                                        <td>{item.predicted_monthly_demand}</td>
                                        <td>{item.reorder_point}</td>
                                        <td>
                                            <strong className="inventory-reorder-number">
                                                {item.recommended_order_quantity}
                                            </strong>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <p className="inventory-ai-note">
                    Forecast results depend on the sales data and trained model available
                    for each product. Products without a compatible trained model may not
                    appear in the results.
                </p>
            </section>
        </div>
    );
}

export default InventoryPage;
