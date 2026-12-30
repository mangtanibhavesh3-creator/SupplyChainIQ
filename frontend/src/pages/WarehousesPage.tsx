
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    Warehouse,
    Plus,
    Search,
    MapPin,
    RefreshCw,
    X,
    Boxes,
    MapPinned,
} from "lucide-react";
import api from "../services/api";

type WarehouseRecord = {
    id: number;
    name: string;
    location: string;
    address: string | null;
    capacity: number;
    created_at: string;
};

type WarehouseForm = {
    name: string;
    location: string;
    address: string;
    capacity: string;
};

const emptyForm: WarehouseForm = {
    name: "",
    location: "",
    address: "",
    capacity: "0",
};

export default function WarehousesPage() {
    const [warehouses, setWarehouses] = useState<WarehouseRecord[]>([]);
    const [form, setForm] = useState<WarehouseForm>(emptyForm);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadWarehouses = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get<WarehouseRecord[]>("/warehouses/");
            setWarehouses(response.data);
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Unable to load warehouses. Please check your connection."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadWarehouses();
    }, []);

    const filteredWarehouses = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return warehouses;

        return warehouses.filter((item) =>
            [item.name, item.location, item.address]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(term))
        );
    }, [warehouses, search]);

    const totalCapacity = warehouses.reduce(
        (total, item) => total + Number(item.capacity || 0),
        0
    );

    const updateField = (field: keyof WarehouseForm, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        const capacity = Number(form.capacity);

        if (!Number.isInteger(capacity) || capacity < 0) {
            setError("Capacity must be a whole number greater than or equal to zero.");
            return;
        }

        if (form.name.trim().length < 2 || form.location.trim().length < 2) {
            setError("Warehouse name and location must each contain at least 2 characters.");
            return;
        }

        setSaving(true);

        try {
            await api.post("/warehouses/", {
                name: form.name.trim(),
                location: form.location.trim(),
                address: form.address.trim() || null,
                capacity,
            });

            setForm(emptyForm);
            setShowForm(false);
            setSuccess("Warehouse created successfully.");
            await loadWarehouses();
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Unable to create warehouse. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const closeForm = () => {
        setShowForm(false);
        setForm(emptyForm);
        setError("");
    };

    return (
        <section className="warehouses-page">
            <div className="warehouses-heading">
                <div>
                    <span className="warehouses-eyebrow">LOCATION MANAGEMENT</span>
                    <h2>Warehouses</h2>
                    <p>Manage storage locations and their available capacity.</p>
                </div>

                <button
                    type="button"
                    className="warehouses-primary-button"
                    onClick={() => {
                        setError("");
                        setSuccess("");
                        setShowForm(true);
                    }}
                >
                    <Plus size={18} />
                    Add Warehouse
                </button>
            </div>

            {error && (
                <div className="warehouses-alert warehouses-alert-error" role="alert">
                    <span>{error}</span>
                    <button
                        type="button"
                        aria-label="Dismiss error"
                        onClick={() => setError("")}
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {success && (
                <div className="warehouses-alert warehouses-alert-success" role="status">
                    <span>{success}</span>
                    <button
                        type="button"
                        aria-label="Dismiss message"
                        onClick={() => setSuccess("")}
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            <div className="warehouses-summary-grid">
                <article className="warehouses-summary-card">
                    <div className="warehouses-summary-icon warehouses-lavender">
                        <Warehouse size={22} />
                    </div>
                    <div>
                        <span>Total Warehouses</span>
                        <strong>{warehouses.length}</strong>
                    </div>
                </article>

                <article className="warehouses-summary-card">
                    <div className="warehouses-summary-icon warehouses-blue">
                        <Boxes size={22} />
                    </div>
                    <div>
                        <span>Combined Capacity</span>
                        <strong>{totalCapacity.toLocaleString()}</strong>
                    </div>
                </article>

                <article className="warehouses-summary-card">
                    <div className="warehouses-summary-icon warehouses-sage">
                        <MapPinned size={22} />
                    </div>
                    <div>
                        <span>Locations</span>
                        <strong>
                            {new Set(
                                warehouses.map((item) => item.location.trim().toLowerCase())
                            ).size}
                        </strong>
                    </div>
                </article>
            </div>

            {showForm && (
                <form className="warehouses-form-card" onSubmit={handleCreate}>
                    <div className="warehouses-form-heading">
                        <div>
                            <h3>Add New Warehouse</h3>
                            <p>Enter the details of the new storage location.</p>
                        </div>

                        <button
                            type="button"
                            className="warehouses-close-button"
                            onClick={closeForm}
                            aria-label="Close form"
                        >
                            <X size={19} />
                        </button>
                    </div>

                    <div className="warehouses-form-grid">
                        <label className="warehouses-field">
                            <span>Warehouse Name *</span>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(event) => updateField("name", event.target.value)}
                                placeholder="e.g. Ahmedabad Main Warehouse"
                                minLength={2}
                                maxLength={150}
                                required
                            />
                        </label>

                        <label className="warehouses-field">
                            <span>Location *</span>
                            <input
                                type="text"
                                value={form.location}
                                onChange={(event) =>
                                    updateField("location", event.target.value)
                                }
                                placeholder="e.g. Ahmedabad"
                                minLength={2}
                                maxLength={200}
                                required
                            />
                        </label>

                        <label className="warehouses-field">
                            <span>Full Address</span>
                            <input
                                type="text"
                                value={form.address}
                                onChange={(event) =>
                                    updateField("address", event.target.value)
                                }
                                placeholder="Street, area, city and postal code"
                            />
                        </label>

                        <label className="warehouses-field">
                            <span>Storage Capacity</span>
                            <input
                                type="number"
                                value={form.capacity}
                                onChange={(event) =>
                                    updateField("capacity", event.target.value)
                                }
                                min="0"
                                step="1"
                                required
                            />
                            <small>Enter the maximum storage capacity as a whole number.</small>
                        </label>
                    </div>

                    <div className="warehouses-form-actions">
                        <button
                            type="button"
                            className="warehouses-secondary-button"
                            onClick={closeForm}
                            disabled={saving}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="warehouses-primary-button"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Warehouse"}
                        </button>
                    </div>
                </form>
            )}

            <div className="warehouses-list-card">
                <div className="warehouses-list-heading">
                    <div>
                        <h3>All Warehouses</h3>
                        <p>{filteredWarehouses.length} warehouse(s) found</p>
                    </div>

                    <button
                        type="button"
                        className="warehouses-refresh-button"
                        onClick={() => void loadWarehouses()}
                        disabled={loading}
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "warehouses-spinning" : ""}
                        />
                        Refresh
                    </button>
                </div>

                <div className="warehouses-search">
                    <Search size={18} />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by warehouse name, location or address..."
                    />
                </div>

                {loading ? (
                    <div className="warehouses-empty-state">
                        <RefreshCw size={24} className="warehouses-spinning" />
                        <p>Loading warehouses...</p>
                    </div>
                ) : filteredWarehouses.length === 0 ? (
                    <div className="warehouses-empty-state">
                        <Warehouse size={30} />
                        <h4>{search ? "No matching warehouses" : "No warehouses yet"}</h4>
                        <p>
                            {search
                                ? "Try a different search term."
                                : "Add your first warehouse to get started."}
                        </p>
                    </div>
                ) : (
                    <div className="warehouses-table-wrapper">
                        <table className="warehouses-table">
                            <thead>
                                <tr>
                                    <th>Warehouse</th>
                                    <th>Location</th>
                                    <th>Address</th>
                                    <th>Capacity</th>
                                    <th>Created On</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredWarehouses.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className="warehouses-name-cell">
                                                <div className="warehouses-avatar">
                                                    <Warehouse size={18} />
                                                </div>
                                                <div>
                                                    <strong>{item.name}</strong>
                                                    <span>Warehouse #{item.id}</span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="warehouses-contact">
                                                <MapPin size={14} />
                                                {item.location}
                                            </span>
                                        </td>

                                        <td>
                                            {item.address ? (
                                                item.address
                                            ) : (
                                                <span className="warehouses-muted">Not provided</span>
                                            )}
                                        </td>

                                        <td>
                                            <span className="warehouses-capacity">
                                                {Number(item.capacity || 0).toLocaleString()}
                                            </span>
                                        </td>

                                        <td>
                                            {item.created_at
                                                ? new Date(item.created_at).toLocaleDateString()
                                                : "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}
