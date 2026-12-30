
import { useEffect, useState, type ReactNode } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  Truck,
  Users,
  Warehouse,
  ClipboardList,
  ShoppingCart,
  ChartNoAxesCombined,
  BrainCircuit,
  Boxes,
  Bell,
  LogOut,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProductsPage from "./pages/ProductsPage";
import SuppliersPage from "./pages/SuppliersPage";
import InventoryPage from "./pages/InventoryPage";
import OrdersPage from "./pages/OrdersPage";
import CustomersPage from "./pages/CustomersPage";
import WarehousesPage from "./pages/WarehousesPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AIForecastingPage from "./pages/AIForecastingPage";
import api from "./services/api";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Products", icon: Package },
  { label: "Suppliers", icon: Truck },
  { label: "Customers", icon: Users },
  { label: "Warehouses", icon: Warehouse },
  { label: "Inventory", icon: Boxes },
  { label: "Orders", icon: ShoppingCart },
  { label: "Analytics", icon: ChartNoAxesCombined },
  { label: "AI Forecasting", icon: BrainCircuit },
];

const metrics = [
  { label: "Total Products", key: "total_products", icon: Package, color: "#E8E1F5" },
  { label: "Total Orders", key: "total_orders", icon: ShoppingCart, color: "#DCEAF5" },
  { label: "Stock Units", key: "total_stock_units", icon: Boxes, color: "#DDEBDD" },
  { label: "Total Suppliers", key: "total_suppliers", icon: Truck, color: "#F8E3D8" },
] as const;

interface Overview {
  total_products: number;
  total_orders: number;
  total_revenue: number;
  total_stock_units: number;
  total_suppliers: number;
}

interface SalesRecord {
  year: number;
  month: number;
  units_sold: number;
  revenue: number;
}

interface ChartRecord {
  month: string;
  revenue: number;
  units_sold: number;
}

interface InventoryAlert {
  product_id: number;
  sku: string;
  product_name: string;
  category: string;
  total_quantity: number;
  reorder_level: number;
  shortage_quantity: number;
  status: string;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="auth-loading">Loading SupplyChainIQ...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function Dashboard() {
  const [activePage, setActivePage] = useState("Dashboard");
  const { user, logout } = useAuth();

  const [overview, setOverview] = useState<Overview | null>(null);
  const [sales, setSales] = useState<ChartRecord[]>([]);
  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoadingData(true);
    setError("");

    try {
      const [overviewResponse, salesResponse, alertsResponse] =
        await Promise.all([
          api.get<Overview>("/analytics/overview"),
          api.get<SalesRecord[]>("/analytics/sales?months=6"),
          api.get<InventoryAlert[]>("/inventory/alerts"),
        ]);

      setOverview(overviewResponse.data);

      const salesByMonth = new Map(
        salesResponse.data.map((item) => [
          `${item.year}-${item.month}`,
          item,
        ])
      );

      const now = new Date();

      const chartData = Array.from({ length: 6 }, (_, index) => {
        const date = new Date(
          now.getFullYear(),
          now.getMonth() - 5 + index,
          1
        );

        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const record = salesByMonth.get(`${year}-${month}`);

        return {
          month: date.toLocaleString("en-IN", { month: "short" }),
          revenue: Number(record?.revenue ?? 0),
          units_sold: Number(record?.units_sold ?? 0),
        };
      });

      setSales(chartData);
      setAlerts(alertsResponse.data);
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError(
        "Could not load dashboard data. Check that the backend is running and your account has analytics access."
      );
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  if (!user) return null;

  const initials = user.full_name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const formatNumber = (value: number) =>
    new Intl.NumberFormat("en-IN").format(value);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Boxes size={22} />
          </div>

          <div className="brand-text">
            <div className="brand-name">SupplyChainIQ</div>
            <div className="brand-subtitle">SMART INVENTORY</div>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="nav-list">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${activePage === label ? "active" : ""}`}
              onClick={() => setActivePage(label)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          SupplyChainIQ
          <br />
          AI-powered supply chain management
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <div className="eyebrow">Supply chain management</div>
            <h1 className="page-title">{activePage}</h1>
          </div>

          <div className="profile">
            <Bell size={17} color="#858392" />
            <div className="avatar">{initials}</div>

            <div className="profile-info">
              <strong>{user.full_name}</strong>
              <span>{user.role.replace("_", " ")}</span>
            </div>

            <button
              className="logout-button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>

        {activePage === "Dashboard" ? (
          <>
            <section className="welcome">
              <h2>Welcome to SupplyChainIQ 👋</h2>
              <p>
                Your supply chain overview. Here is the latest information
                from your inventory and operations database.
              </p>
            </section>

            <div className="section-heading">Business overview</div>

            {error && (
              <div className="dashboard-error">
                <AlertTriangle size={18} />
                <span>{error}</span>
                <button onClick={() => void loadDashboard()}>
                  <RefreshCw size={15} /> Retry
                </button>
              </div>
            )}

            <section className="metric-grid">
              {metrics.map(({ label, key, icon: Icon, color }) => (
                <article className="metric-card" key={label}>
                  <div className="metric-icon" style={{ background: color }}>
                    <Icon size={18} />
                  </div>

                  <div className="metric-label">{label}</div>

                  <div className="metric-value">
                    {loadingData
                      ? "..."
                      : overview
                        ? formatNumber(overview[key])
                        : "—"}
                  </div>
                </article>
              ))}
            </section>

            <section className="revenue-card">
              <div>
                <div className="metric-label">Total recorded revenue</div>

                <div className="revenue-value">
                  {loadingData
                    ? "Loading..."
                    : overview
                      ? formatCurrency(overview.total_revenue)
                      : "—"}
                </div>

                <p className="panel-description">
                  Revenue from confirmed, shipped and delivered orders.
                </p>
              </div>
            </section>

            <div className="section-heading">Operations overview</div>

            <section className="content-grid">
              <article className="panel">
                <h3>Sales performance</h3>

                <p className="panel-description">
                  Monthly revenue over the last six months
                </p>

                {loadingData ? (
                  <div className="empty-state">Loading sales data...</div>
                ) : sales.length > 0 ? (
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={sales}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#EAE7EF"
                        />

                        <XAxis dataKey="month" stroke="#858392" />
                        <YAxis
                          stroke="#858392"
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
                        />

                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke="#9B87C5"
                          strokeWidth={3}
                          dot={{ r: 4, fill: "#9B87C5" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="empty-state">No sales data available.</div>
                )}
              </article>

              <article className="panel">
                <h3>Inventory alerts</h3>

                <p className="panel-description">
                  Products that need stock attention
                </p>

                {loadingData ? (
                  <div className="empty-state">Loading inventory...</div>
                ) : alerts.length === 0 ? (
                  <div className="empty-state">
                    <ClipboardList size={25} />
                    <div>No inventory alerts right now.</div>
                  </div>
                ) : (
                  <div className="alert-list">
                    {alerts.slice(0, 6).map((item) => (
                      <div className="alert-row" key={item.product_id}>
                        <div className="alert-product">
                          <strong>{item.product_name}</strong>
                          <span>{item.sku}</span>
                        </div>

                        <div className="alert-stock">
                          <strong>{item.total_quantity} units</strong>
                          <span>{item.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </section>
          </>
        ) : activePage === "Products" ? (
          <ProductsPage />
        ) : activePage === "Suppliers" ? (
          <SuppliersPage />
        ) : activePage === "Inventory" ? (
          <InventoryPage />
        ) : activePage === "Orders" ? (
          <OrdersPage />
        ) : activePage === "Customers" ? (
          <CustomersPage />
        ) : activePage === "Warehouses" ? (
          <WarehousesPage />
        ) : activePage === "Analytics" ? (
          <AnalyticsPage />
        ) : activePage === "AI Forecasting" ? (
          <AIForecastingPage />
        ) : (
          <section className="panel">
            <h3>{activePage}</h3>

            <div className="empty-state">
              <Boxes size={25} />
              <div>
                This section will be connected to the backend in the next
                development step.
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
