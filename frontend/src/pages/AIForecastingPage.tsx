
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    AlertTriangle,
    BrainCircuit,
    CalendarDays,
    CheckCircle2,
    Package,
    RefreshCw,
    Sparkles,
    TrendingUp,
    Truck,
} from "lucide-react";
import api from "../services/api";

interface AIReorderRecommendation {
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
}

interface Product {
    id: number;
    sku: string;
    name: string;
    category: string;
    is_active: boolean;
}

interface ForecastResponse {
    product_id: number;
    forecast_month: string;
    predicted_demand: number;
}

function getNextMonth(): string {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonth(month: string): string {
    if (!month) return "";

    const [year, monthNumber] = month.split("-").map(Number);

    return new Date(year, monthNumber - 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });
}

function AIForecastingPage() {
    const [forecastMonth, setForecastMonth] = useState(getNextMonth());

    const [recommendations, setRecommendations] = useState<
        AIReorderRecommendation[]
    >([]);

    const [products, setProducts] = useState<Product[]>([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");

    const [selectedProduct, setSelectedProduct] = useState("");
    const [previousMonthSales, setPreviousMonthSales] = useState("0");

    const [individualForecast, setIndividualForecast] =
        useState<ForecastResponse | null>(null);

    const [predictionLoading, setPredictionLoading] = useState(false);
    const [predictionError, setPredictionError] = useState("");

    async function loadRecommendations(isRefresh = false) {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await api.get<AIReorderRecommendation[]>(
                "/inventory/recommendations/ai",
                {
                    params: {
                        forecast_month: forecastMonth,
                    },
                }
            );

            setRecommendations(response.data);
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Unable to load AI recommendations. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    async function loadProducts() {
        try {
            const response = await api.get<Product[]>("/products/");
            setProducts(response.data.filter((product) => product.is_active));
        } catch (err) {
            console.error("Unable to load products:", err);
        }
    }

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        loadRecommendations();
    }, [forecastMonth]);

    const selectedRecommendation = recommendations.find(
        (item) => item.product_id === Number(selectedProduct)
    );

    const availableProducts = useMemo(() => {
        const productMap = new Map<number, Product>();

        products.forEach((product) => {
            productMap.set(product.id, product);
        });

        recommendations.forEach((item) => {
            if (!productMap.has(item.product_id)) {
                productMap.set(item.product_id, {
                    id: item.product_id,
                    sku: item.sku,
                    name: item.product_name,
                    category: "",
                    is_active: true,
                });
            }
        });

        return Array.from(productMap.values());
    }, [products, recommendations]);

    const filteredRecommendations = useMemo(() => {
        return recommendations.filter((item) => {
            const matchesSearch =
                item.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.sku.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus =
                filterStatus === "all" ||
                (filterStatus === "reorder_required" &&
                    item.status === "reorder_required") ||
                (filterStatus === "stock_sufficient" &&
                    item.status === "stock_sufficient");

            return matchesSearch && matchesStatus;
        });
    }, [recommendations, searchTerm, filterStatus]);

    const reorderCount = recommendations.filter(
        (item) => item.status === "reorder_required"
    ).length;

    const sufficientCount = recommendations.filter(
        (item) => item.status === "stock_sufficient"
    ).length;

    const totalRecommendedUnits = recommendations.reduce(
        (total, item) => total + item.recommended_order_quantity,
        0
    );

    const totalPredictedDemand = recommendations.reduce(
        (total, item) => total + item.predicted_monthly_demand,
        0
    );

    function handleProductChange(productId: string) {
        setSelectedProduct(productId);
        setIndividualForecast(null);
        setPredictionError("");

        const recommendation = recommendations.find(
            (item) => item.product_id === Number(productId)
        );

        setPreviousMonthSales(
            String(recommendation?.sales_last_30_days ?? 0)
        );
    }

    async function handleIndividualPrediction(event: FormEvent) {
        event.preventDefault();

        if (!selectedProduct) {
            setPredictionError("Please select a product.");
            return;
        }

        try {
            setPredictionLoading(true);
            setPredictionError("");
            setIndividualForecast(null);

            const response = await api.post<ForecastResponse>(
                "/forecasting/predict",
                {
                    product_id: Number(selectedProduct),
                    previous_month_sales: Number(previousMonthSales),
                    forecast_month: forecastMonth,
                }
            );

            setIndividualForecast(response.data);
        } catch (err: any) {
            setPredictionError(
                err.response?.data?.detail ||
                "Unable to generate the prediction. Please try again."
            );
        } finally {
            setPredictionLoading(false);
        }
    }

    return (
        <div className="ai-forecast-page">
            <div className="ai-forecast-header">
                <div>
                    <div className="ai-eyebrow">
                        <Sparkles size={15} />
                        INTELLIGENT INVENTORY MANAGEMENT
                    </div>

                    <h1>AI Demand Forecasting</h1>

                    <p>
                        Predict future product demand and make smarter inventory
                        replenishment decisions.
                    </p>
                </div>

                <div className="ai-header-actions">
                    <label className="ai-month-picker">
                        <CalendarDays size={17} />

                        <input
                            type="month"
                            value={forecastMonth}
                            onChange={(event) => {
                                setForecastMonth(event.target.value);
                                setIndividualForecast(null);
                            }}
                        />
                    </label>

                    <button
                        className="ai-refresh-button"
                        onClick={() => loadRecommendations(true)}
                        disabled={loading || refreshing}
                        type="button"
                    >
                        <RefreshCw
                            size={16}
                            className={refreshing ? "ai-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="ai-model-banner">
                <div className="ai-model-icon">
                    <BrainCircuit size={25} />
                </div>

                <div>
                    <h3>Machine Learning Forecast Engine</h3>
                    <p>
                        Linear Regression model using previous-month sales and monthly
                        time-series information to estimate future demand.
                    </p>
                </div>

                <span className="ai-model-status">
                    <span className="ai-status-dot" />
                    Connected
                </span>
            </div>

            {error && (
                <div className="ai-error-message">
                    <AlertTriangle size={18} />
                    {error}
                    <button onClick={() => loadRecommendations(true)} type="button">
                        Retry
                    </button>
                </div>
            )}

            <div className="ai-section-heading">
                <div>
                    <h2>Forecast Overview</h2>
                    <p>
                        Predictions and stock recommendations for{" "}
                        <strong>{formatMonth(forecastMonth)}</strong>
                    </p>
                </div>
            </div>

            <div className="ai-stat-grid">
                <div className="ai-stat-card lavender">
                    <div className="ai-stat-top">
                        <span>Products Analysed</span>
                        <div className="ai-stat-icon">
                            <Package size={20} />
                        </div>
                    </div>

                    <strong>{loading ? "—" : recommendations.length}</strong>
                    <small>Active products with available forecasts</small>
                </div>

                <div className="ai-stat-card peach">
                    <div className="ai-stat-top">
                        <span>Predicted Demand</span>
                        <div className="ai-stat-icon">
                            <TrendingUp size={20} />
                        </div>
                    </div>

                    <strong>
                        {loading ? "—" : totalPredictedDemand.toLocaleString()}
                    </strong>
                    <small>Estimated units for the selected month</small>
                </div>

                <div className="ai-stat-card yellow">
                    <div className="ai-stat-top">
                        <span>Reorders Required</span>
                        <div className="ai-stat-icon">
                            <AlertTriangle size={20} />
                        </div>
                    </div>

                    <strong>{loading ? "—" : reorderCount}</strong>
                    <small>Products requiring replenishment</small>
                </div>

                <div className="ai-stat-card sage">
                    <div className="ai-stat-top">
                        <span>Suggested Reorder Units</span>
                        <div className="ai-stat-icon">
                            <Truck size={20} />
                        </div>
                    </div>

                    <strong>
                        {loading ? "—" : totalRecommendedUnits.toLocaleString()}
                    </strong>
                    <small>Total suggested replenishment quantity</small>
                </div>
            </div>

            <section className="ai-content-section">
                <div className="ai-section-heading">
                    <div>
                        <h2>AI Reorder Recommendations</h2>
                        <p>
                            Forecast-based stock planning using product demand and supplier
                            lead times.
                        </p>
                    </div>
                </div>

                <div className="ai-summary-strip">
                    <div>
                        <CheckCircle2 size={17} />
                        <span>{sufficientCount} products have sufficient stock</span>
                    </div>

                    <div>
                        <AlertTriangle size={17} />
                        <span>{reorderCount} products need replenishment</span>
                    </div>
                </div>

                <div className="ai-table-toolbar">
                    <input
                        type="search"
                        placeholder="Search by product name or SKU..."
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                    />

                    <select
                        value={filterStatus}
                        onChange={(event) => setFilterStatus(event.target.value)}
                    >
                        <option value="all">All products</option>
                        <option value="reorder_required">Reorder required</option>
                        <option value="stock_sufficient">Stock sufficient</option>
                    </select>
                </div>

                {loading ? (
                    <div className="ai-empty-state">
                        <RefreshCw size={25} className="ai-spin" />
                        <p>Generating AI recommendations...</p>
                    </div>
                ) : recommendations.length === 0 ? (
                    <div className="ai-empty-state">
                        <BrainCircuit size={32} />
                        <h3>No forecasts available</h3>
                        <p>
                            No products currently have an available trained model. Check
                            your model training data and product IDs.
                        </p>
                    </div>
                ) : filteredRecommendations.length === 0 ? (
                    <div className="ai-empty-state">
                        <Package size={30} />
                        <h3>No matching products</h3>
                        <p>Try changing your search or filter.</p>
                    </div>
                ) : (
                    <div className="ai-table-wrapper">
                        <table className="ai-recommendation-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Current Stock</th>
                                    <th>Last 30 Days Sales</th>
                                    <th>Predicted Demand</th>
                                    <th>Lead Time</th>
                                    <th>Reorder Point</th>
                                    <th>Suggested Quantity</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredRecommendations.map((item) => (
                                    <tr key={item.product_id}>
                                        <td>
                                            <div className="ai-product-cell">
                                                <div className="ai-product-icon">
                                                    <Package size={18} />
                                                </div>

                                                <div>
                                                    <strong>{item.product_name}</strong>
                                                    <small>{item.sku}</small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{item.current_stock}</td>

                                        <td>{item.sales_last_30_days}</td>

                                        <td>
                                            <strong className="ai-demand-number">
                                                {item.predicted_monthly_demand}
                                            </strong>
                                            <small className="ai-unit-label">units</small>
                                        </td>

                                        <td>{item.supplier_lead_time_days} days</td>

                                        <td>{item.reorder_point}</td>

                                        <td>
                                            <strong>{item.recommended_order_quantity}</strong>
                                        </td>

                                        <td>
                                            <span
                                                className={`ai-status-badge ${item.status === "reorder_required"
                                                        ? "needs-reorder"
                                                        : "stock-ok"
                                                    }`}
                                            >
                                                {item.status === "reorder_required"
                                                    ? "Reorder Required"
                                                    : "Stock Sufficient"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <p className="ai-table-note">
                    Reorder quantities are calculated recommendations, not automatic
                    purchase orders. Review stock and supplier information before
                    placing an order.
                </p>
            </section>

            <section className="ai-prediction-section">
                <div className="ai-section-heading">
                    <div>
                        <h2>Individual Demand Prediction</h2>
                        <p>
                            Generate a demand prediction for one product using the trained
                            machine-learning model.
                        </p>
                    </div>

                    <div className="ai-prediction-heading-icon">
                        <BrainCircuit size={23} />
                    </div>
                </div>

                <form
                    className="ai-prediction-form"
                    onSubmit={handleIndividualPrediction}
                >
                    <div className="ai-form-field">
                        <label htmlFor="ai-product">Select Product</label>

                        <select
                            id="ai-product"
                            value={selectedProduct}
                            onChange={(event) => handleProductChange(event.target.value)}
                            required
                        >
                            <option value="">Choose a product</option>

                            {availableProducts.map((product) => (
                                <option key={product.id} value={product.id}>
                                    {product.name} ({product.sku})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="ai-form-field">
                        <label htmlFor="ai-previous-sales">
                            Previous Month Sales (units)
                        </label>

                        <input
                            id="ai-previous-sales"
                            type="number"
                            min="0"
                            step="1"
                            value={previousMonthSales}
                            onChange={(event) => {
                                setPreviousMonthSales(event.target.value);
                                setIndividualForecast(null);
                            }}
                            required
                        />
                    </div>

                    <div className="ai-form-field">
                        <label>Forecast Month</label>
                        <div className="ai-readonly-month">
                            <CalendarDays size={16} />
                            {formatMonth(forecastMonth)}
                        </div>
                    </div>

                    <button
                        className="ai-predict-button"
                        type="submit"
                        disabled={predictionLoading || !selectedProduct}
                    >
                        {predictionLoading ? (
                            <>
                                <RefreshCw size={17} className="ai-spin" />
                                Predicting...
                            </>
                        ) : (
                            <>
                                <Sparkles size={17} />
                                Predict Demand
                            </>
                        )}
                    </button>
                </form>

                {selectedRecommendation && (
                    <p className="ai-input-hint">
                        Previous month's sales are prefilled from the inventory sales
                        records returned by the recommendation API. You can adjust the
                        value before generating an individual prediction.
                    </p>
                )}

                {predictionError && (
                    <div className="ai-error-message">
                        <AlertTriangle size={17} />
                        {predictionError}
                    </div>
                )}

                {individualForecast && (
                    <div className="ai-prediction-result">
                        <div className="ai-result-icon">
                            <TrendingUp size={23} />
                        </div>

                        <div>
                            <span>Predicted monthly demand</span>

                            <h3>
                                {individualForecast.predicted_demand.toLocaleString()} units
                            </h3>

                            <p>
                                {individualForecast.forecast_month
                                    ? formatMonth(individualForecast.forecast_month)
                                    : formatMonth(forecastMonth)}
                            </p>
                        </div>

                        <CheckCircle2 size={23} className="ai-result-check" />
                    </div>
                )}
            </section>

            <div className="ai-methodology-note">
                <BrainCircuit size={21} />

                <div>
                    <strong>How does this forecasting work?</strong>
                    <p>
                        SupplyChainIQ uses a separate Linear Regression model for each
                        product with available training data. The model uses the
                        previous month's sales and a monthly time index to estimate
                        demand. The reorder calculation then considers predicted demand,
                        current stock, supplier lead time and the product's reorder
                        level.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default AIForecastingPage;
