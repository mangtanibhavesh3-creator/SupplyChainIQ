
import { useEffect, useMemo, useState } from "react";
import {
    Activity,
    Boxes,
    Package,
    RefreshCw,
    ShoppingCart,
    Truck,
    IndianRupee,
    AlertCircle,
} from "lucide-react";
import {
    ResponsiveContainer,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    LineChart,
    Line,
    BarChart,
    Bar,
} from "recharts";
import api from "../services/api";

type Overview = {
    total_products: number;
    total_orders: number;
    total_revenue: number;
    total_stock_units: number;
    total_suppliers: number;
};

type SalesRecord = {
    year: number;
    month: number;
    units_sold: number;
    revenue: number;
};

type TopProduct = {
    product_id: number;
    sku: string;
    product_name: string;
    units_sold: number;
    revenue: number;
};

type InventoryRecord = {
    product_id: number;
    sku: string;
    product_name: string;
    current_stock: number;
};

type SupplierRecord = {
    supplier_id: number;
    supplier_name: string;
    lead_time_days: number;
    active_products: number;
};

const emptyOverview: Overview = {
    total_products: 0,
    total_orders: 0,
    total_revenue: 0,
    total_stock_units: 0,
    total_suppliers: 0,
};

const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const formatNumber = (value: number) =>
    new Intl.NumberFormat("en-IN").format(Number(value || 0));

const monthName = (month: number) =>
    new Date(2025, month - 1, 1).toLocaleString("en-IN", {
        month: "short",
    });

function buildSalesChartData(records: SalesRecord[]) {
    const recordMap = new Map(
        records.map((record) => [
            `${record.year}-${record.month}`,
            record,
        ])
    );

    const today = new Date();

    return Array.from({ length: 6 }, (_, index) => {
        const date = new Date(
            today.getFullYear(),
            today.getMonth() - (5 - index),
            1
        );

        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const record = recordMap.get(`${year}-${month}`);

        return {
            month: `${monthName(month)} ${String(year).slice(-2)}`,
            revenue: Number(record?.revenue || 0),
            units_sold: Number(record?.units_sold || 0),
        };
    });
}

export default function AnalyticsPage() {
    const [overview, setOverview] = useState<Overview>(emptyOverview);
    const [sales, setSales] = useState<SalesRecord[]>([]);
    const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
    const [inventory, setInventory] = useState<InventoryRecord[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const loadAnalytics = async () => {
        setLoading(true);
        setError("");

        try {
            const [
                overviewResponse,
                salesResponse,
                productsResponse,
                inventoryResponse,
                suppliersResponse,
            ] = await Promise.all([
                api.get<Overview>("/analytics/overview"),
                api.get<SalesRecord[]>("/analytics/sales?months=6"),
                api.get<TopProduct[]>("/analytics/top-products"),
                api.get<InventoryRecord[]>("/analytics/inventory"),
                api.get<SupplierRecord[]>("/analytics/suppliers"),
            ]);

            setOverview(overviewResponse.data);
            setSales(salesResponse.data);
            setTopProducts(productsResponse.data);
            setInventory(inventoryResponse.data);
            setSuppliers(suppliersResponse.data);
            setLastUpdated(new Date());
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Unable to load analytics. Check your connection and permissions."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadAnalytics();
    }, []);

    const salesChartData = useMemo(
        () => buildSalesChartData(sales),
        [sales]
    );

    const inventoryChartData = useMemo(
        () =>
            [...inventory]
                .sort((a, b) => b.current_stock - a.current_stock)
                .slice(0, 8)
                .map((item) => ({
                    name:
                        item.product_name.length > 18
                            ? `${item.product_name.slice(0, 18)}...`
                            : item.product_name,
                    stock: item.current_stock,
                })),
        [inventory]
    );

    const topProductChartData = useMemo(
        () =>
            [...topProducts]
                .slice(0, 6)
                .map((item) => ({
                    name:
                        item.product_name.length > 18
                            ? `${item.product_name.slice(0, 18)}...`
                            : item.product_name,
                    units: item.units_sold,
                })),
        [topProducts]
    );

    const averageLeadTime = suppliers.length
        ? suppliers.reduce(
            (total, supplier) => total + Number(supplier.lead_time_days || 0),
            0
        ) / suppliers.length
        : 0;

    const cards = [
        {
            title: "Active Products",
            value: formatNumber(overview.total_products),
            description: "Products in your catalogue",
            icon: Package,
            style: "analytics-lavender",
        },
        {
            title: "Processed Orders",
            value: formatNumber(overview.total_orders),
            description: "Confirmed, shipped or delivered",
            icon: ShoppingCart,
            style: "analytics-blue",
        },
        {
            title: "Total Revenue",
            value: formatCurrency(overview.total_revenue),
            description: "From processed orders",
            icon: IndianRupee,
            style: "analytics-peach",
        },
        {
            title: "Stock Units",
            value: formatNumber(overview.total_stock_units),
            description: "Units across all warehouses",
            icon: Boxes,
            style: "analytics-sage",
        },
        {
            title: "Suppliers",
            value: formatNumber(overview.total_suppliers),
            description: "Registered suppliers",
            icon: Truck,
            style: "analytics-yellow",
        },
    ];

    if (loading && !lastUpdated) {
        return (
            <section className="analytics-page">
                <div className="analytics-loading">
                    <RefreshCw size={27} className="analytics-spinning" />
                    <p>Loading your business analytics...</p>
                </div>
            </section>
        );
    }

    return (
        <section className="analytics-page">
            <div className="analytics-heading">
                <div>
                    <span className="analytics-eyebrow">BUSINESS INTELLIGENCE</span>
                    <h2>Analytics Dashboard</h2>
                    <p>
                        Understand sales, inventory, products and supplier information
                        in one place.
                    </p>
                </div>

                <button
                    type="button"
                    className="analytics-refresh-button"
                    onClick={() => void loadAnalytics()}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "analytics-spinning" : ""}
                    />
                    Refresh Data
                </button>
            </div>

            {error && (
                <div className="analytics-error" role="alert">
                    <AlertCircle size={19} />
                    <span>{error}</span>
                    <button type="button" onClick={() => void loadAnalytics()}>
                        Retry
                    </button>
                </div>
            )}

            <div className="analytics-overview-grid">
                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <article className="analytics-stat-card" key={card.title}>
                            <div className={`analytics-stat-icon ${card.style}`}>
                                <Icon size={21} />
                            </div>
                            <div className="analytics-stat-content">
                                <span>{card.title}</span>
                                <strong>{card.value}</strong>
                                <small>{card.description}</small>
                            </div>
                        </article>
                    );
                })}
            </div>

            <div className="analytics-section-heading">
                <div>
                    <h3>Sales Performance</h3>
                    <p>Monthly revenue over the last six months</p>
                </div>
                <span className="analytics-period-label">LAST 6 MONTHS</span>
            </div>

            <div className="analytics-chart-grid">
                <article className="analytics-panel analytics-sales-panel">
                    <div className="analytics-panel-heading">
                        <div>
                            <h3>Revenue Trend</h3>
                            <p>Revenue generated by processed orders</p>
                        </div>
                        <div className="analytics-panel-icon analytics-lavender">
                            <IndianRupee size={19} />
                        </div>
                    </div>

                    <div className="analytics-chart">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={salesChartData}
                                margin={{ top: 12, right: 15, left: 5, bottom: 5 }}
                            >
                                <CartesianGrid stroke="#eeeaf2" strokeDasharray="4 4" />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fill: "#898596", fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fill: "#898596", fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(value) =>
                                        value >= 1000
                                            ? `₹${(value / 1000).toFixed(0)}k`
                                            : `₹${value}`
                                    }
                                />
                                <Tooltip
                                    formatter={(value) => [
                                        formatCurrency(Number(value)),
                                        "Revenue",
                                    ]}
                                    contentStyle={{
                                        borderRadius: 10,
                                        border: "1px solid #eeeaf2",
                                        fontSize: 12,
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="revenue"
                                    name="Revenue"
                                    stroke="#9a85bd"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: "#9a85bd" }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </article>

                <article className="analytics-panel analytics-sales-panel">
                    <div className="analytics-panel-heading">
                        <div>
                            <h3>Units Sold</h3>
                            <p>Monthly units from processed orders</p>
                        </div>
                        <div className="analytics-panel-icon analytics-blue">
                            <Activity size={19} />
                        </div>
                    </div>

                    <div className="analytics-chart">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={salesChartData}
                                margin={{ top: 12, right: 10, left: 5, bottom: 5 }}
                            >
                                <CartesianGrid stroke="#eeeaf2" strokeDasharray="4 4" />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fill: "#898596", fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fill: "#898596", fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    formatter={(value) => [
                                        formatNumber(Number(value)),
                                        "Units sold",
                                    ]}
                                    contentStyle={{
                                        borderRadius: 10,
                                        border: "1px solid #eeeaf2",
                                        fontSize: 12,
                                    }}
                                />
                                <Bar
                                    dataKey="units_sold"
                                    name="Units Sold"
                                    fill="#91b8d5"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </article>
            </div>

            <div className="analytics-section-heading">
                <div>
                    <h3>Product Insights</h3>
                    <p>Understand which products sell and how much stock remains.</p>
                </div>
            </div>

            <div className="analytics-chart-grid">
                <article className="analytics-panel">
                    <div className="analytics-panel-heading">
                        <div>
                            <h3>Top-Selling Products</h3>
                            <p>Ranked by units sold</p>
                        </div>
                        <div className="analytics-panel-icon analytics-sage">
                            <Package size={19} />
                        </div>
                    </div>

                    {topProductChartData.length ? (
                        <div className="analytics-chart analytics-horizontal-chart">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={topProductChartData}
                                    layout="vertical"
                                    margin={{ top: 5, right: 15, left: 12, bottom: 5 }}
                                >
                                    <CartesianGrid
                                        stroke="#eeeaf2"
                                        strokeDasharray="4 4"
                                        horizontal={false}
                                    />
                                    <XAxis
                                        type="number"
                                        allowDecimals={false}
                                        tick={{ fill: "#898596", fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={110}
                                        tick={{ fill: "#777284", fontSize: 10 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        formatter={(value) => [
                                            formatNumber(Number(value)),
                                            "Units sold",
                                        ]}
                                        contentStyle={{
                                            borderRadius: 10,
                                            border: "1px solid #eeeaf2",
                                            fontSize: 12,
                                        }}
                                    />
                                    <Bar
                                        dataKey="units"
                                        name="Units Sold"
                                        fill="#9dbb9d"
                                        radius={[0, 6, 6, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="analytics-no-data">
                            No processed product sales available yet.
                        </div>
                    )}
                </article>

                <article className="analytics-panel">
                    <div className="analytics-panel-heading">
                        <div>
                            <h3>Current Inventory</h3>
                            <p>Stock levels for your leading products</p>
                        </div>
                        <div className="analytics-panel-icon analytics-peach">
                            <Boxes size={19} />
                        </div>
                    </div>

                    {inventoryChartData.length ? (
                        <div className="analytics-chart analytics-horizontal-chart">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={inventoryChartData}
                                    layout="vertical"
                                    margin={{ top: 5, right: 15, left: 12, bottom: 5 }}
                                >
                                    <CartesianGrid
                                        stroke="#eeeaf2"
                                        strokeDasharray="4 4"
                                        horizontal={false}
                                    />
                                    <XAxis
                                        type="number"
                                        allowDecimals={false}
                                        tick={{ fill: "#898596", fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={110}
                                        tick={{ fill: "#777284", fontSize: 10 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        formatter={(value) => [
                                            formatNumber(Number(value)),
                                            "Units in stock",
                                        ]}
                                        contentStyle={{
                                            borderRadius: 10,
                                            border: "1px solid #eeeaf2",
                                            fontSize: 12,
                                        }}
                                    />
                                    <Bar
                                        dataKey="stock"
                                        name="Current Stock"
                                        fill="#e5b99f"
                                        radius={[0, 6, 6, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="analytics-no-data">
                            No product inventory records available yet.
                        </div>
                    )}
                </article>
            </div>

            <div className="analytics-section-heading">
                <div>
                    <h3>Supplier Overview</h3>
                    <p>Registered suppliers, lead times and active products.</p>
                </div>
            </div>

            <div className="analytics-supplier-summary">
                <article className="analytics-panel analytics-supplier-metric">
                    <div className="analytics-panel-icon analytics-blue">
                        <Truck size={20} />
                    </div>
                    <div>
                        <span>Average Supplier Lead Time</span>
                        <strong>
                            {averageLeadTime.toFixed(1)} <small>days</small>
                        </strong>
                    </div>
                </article>

                <article className="analytics-panel analytics-supplier-metric">
                    <div className="analytics-panel-icon analytics-sage">
                        <Package size={20} />
                    </div>
                    <div>
                        <span>Products Linked to Suppliers</span>
                        <strong>
                            {formatNumber(
                                suppliers.reduce(
                                    (total, supplier) =>
                                        total + Number(supplier.active_products || 0),
                                    0
                                )
                            )}
                        </strong>
                    </div>
                </article>
            </div>

            <article className="analytics-panel analytics-supplier-panel">
                <div className="analytics-panel-heading">
                    <div>
                        <h3>Supplier Details</h3>
                        <p>Supplier information from your database</p>
                    </div>
                    <div className="analytics-panel-icon analytics-yellow">
                        <Truck size={19} />
                    </div>
                </div>

                {suppliers.length ? (
                    <div className="analytics-table-wrapper">
                        <table className="analytics-table">
                            <thead>
                                <tr>
                                    <th>Supplier</th>
                                    <th>Active Products</th>
                                    <th>Lead Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {suppliers.map((supplier) => (
                                    <tr key={supplier.supplier_id}>
                                        <td>
                                            <strong>{supplier.supplier_name}</strong>
                                            <span>Supplier #{supplier.supplier_id}</span>
                                        </td>
                                        <td>{supplier.active_products}</td>
                                        <td>
                                            <span className="analytics-lead-time">
                                                {supplier.lead_time_days} days
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="analytics-no-data">No suppliers found.</div>
                )}
            </article>

            <div className="analytics-footer">
                <span>
                    <Activity size={14} />
                    Data is loaded directly from your SupplyChainIQ backend.
                </span>
                {lastUpdated && (
                    <span>
                        Last updated: {lastUpdated.toLocaleTimeString()}
                    </span>
                )}
            </div>
        </section>
    );
}
