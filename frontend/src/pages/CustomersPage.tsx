
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    Search,
    Users,
    UserPlus,
    Mail,
    Phone,
    MapPin,
    RefreshCw,
    X,
} from "lucide-react";
import api from "../services/api";

type Customer = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    created_at: string;
};

type CustomerForm = {
    name: string;
    email: string;
    phone: string;
    address: string;
};

const emptyForm: CustomerForm = {
    name: "",
    email: "",
    phone: "",
    address: "",
};

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [search, setSearch] = useState("");
    const [form, setForm] = useState<CustomerForm>(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadCustomers = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get<Customer[]>("/customers/");
            setCustomers(response.data);
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Unable to load customers. Please check your connection and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadCustomers();
    }, []);

    const filteredCustomers = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return customers;

        return customers.filter((customer) =>
            [
                customer.name,
                customer.email,
                customer.phone,
                customer.address,
            ]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(term))
        );
    }, [customers, search]);

    const updateField = (field: keyof CustomerForm, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const handleCreateCustomer = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (form.name.trim().length < 2) {
            setError("Customer name must contain at least 2 characters.");
            return;
        }

        if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            setError("Please enter a valid email address.");
            return;
        }

        setSaving(true);

        try {
            await api.post("/customers/", {
                name: form.name.trim(),
                email: form.email.trim() || null,
                phone: form.phone.trim() || null,
                address: form.address.trim() || null,
            });

            setForm(emptyForm);
            setShowForm(false);
            setSuccess("Customer added successfully.");
            await loadCustomers();
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                "Unable to create customer. Please try again."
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
        <section className="customers-page">
            <div className="customers-heading">
                <div>
                    <span className="customers-eyebrow">CUSTOMER MANAGEMENT</span>
                    <h2>Customers</h2>
                    <p>Manage customer details and keep contact information organized.</p>
                </div>

                <button
                    className="customers-primary-button"
                    onClick={() => {
                        setError("");
                        setSuccess("");
                        setShowForm(true);
                    }}
                    type="button"
                >
                    <UserPlus size={18} />
                    Add Customer
                </button>
            </div>

            {error && (
                <div className="customers-alert customers-alert-error" role="alert">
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
                <div className="customers-alert customers-alert-success" role="status">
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

            <div className="customers-summary-grid">
                <article className="customers-summary-card">
                    <div className="customers-summary-icon customers-icon-lavender">
                        <Users size={21} />
                    </div>
                    <div>
                        <span>Total Customers</span>
                        <strong>{customers.length}</strong>
                    </div>
                </article>

                <article className="customers-summary-card">
                    <div className="customers-summary-icon customers-icon-blue">
                        <Mail size={21} />
                    </div>
                    <div>
                        <span>With Email</span>
                        <strong>
                            {customers.filter((customer) => customer.email).length}
                        </strong>
                    </div>
                </article>

                <article className="customers-summary-card">
                    <div className="customers-summary-icon customers-icon-sage">
                        <Phone size={21} />
                    </div>
                    <div>
                        <span>With Phone</span>
                        <strong>
                            {customers.filter((customer) => customer.phone).length}
                        </strong>
                    </div>
                </article>
            </div>

            {showForm && (
                <form className="customers-form-card" onSubmit={handleCreateCustomer}>
                    <div className="customers-form-heading">
                        <div>
                            <h3>Add New Customer</h3>
                            <p>Enter the customer's basic contact information.</p>
                        </div>
                        <button
                            className="customers-close-button"
                            type="button"
                            onClick={closeForm}
                            aria-label="Close form"
                        >
                            <X size={19} />
                        </button>
                    </div>

                    <div className="customers-form-grid">
                        <label className="customers-field">
                            <span>Customer Name *</span>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(event) => updateField("name", event.target.value)}
                                placeholder="e.g. Aarav Mehta"
                                minLength={2}
                                maxLength={150}
                                required
                            />
                        </label>

                        <label className="customers-field">
                            <span>Email Address</span>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(event) => updateField("email", event.target.value)}
                                placeholder="customer@example.com"
                            />
                        </label>

                        <label className="customers-field">
                            <span>Phone Number</span>
                            <input
                                type="tel"
                                value={form.phone}
                                onChange={(event) => updateField("phone", event.target.value)}
                                placeholder="Enter phone number"
                                maxLength={20}
                            />
                        </label>

                        <label className="customers-field">
                            <span>Address</span>
                            <input
                                type="text"
                                value={form.address}
                                onChange={(event) => updateField("address", event.target.value)}
                                placeholder="City, state or full address"
                            />
                        </label>
                    </div>

                    <div className="customers-form-actions">
                        <button
                            className="customers-secondary-button"
                            type="button"
                            onClick={closeForm}
                            disabled={saving}
                        >
                            Cancel
                        </button>
                        <button
                            className="customers-primary-button"
                            type="submit"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Customer"}
                        </button>
                    </div>
                </form>
            )}

            <div className="customers-list-card">
                <div className="customers-list-heading">
                    <div>
                        <h3>All Customers</h3>
                        <p>{filteredCustomers.length} customer(s) found</p>
                    </div>

                    <button
                        className="customers-refresh-button"
                        type="button"
                        onClick={() => void loadCustomers()}
                        disabled={loading}
                        title="Refresh customers"
                    >
                        <RefreshCw size={17} className={loading ? "customers-spinning" : ""} />
                        Refresh
                    </button>
                </div>

                <div className="customers-search">
                    <Search size={18} />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by name, email, phone or address..."
                    />
                </div>

                {loading ? (
                    <div className="customers-empty-state">
                        <RefreshCw size={24} className="customers-spinning" />
                        <p>Loading customers...</p>
                    </div>
                ) : filteredCustomers.length === 0 ? (
                    <div className="customers-empty-state">
                        <Users size={30} />
                        <h4>{search ? "No matching customers" : "No customers yet"}</h4>
                        <p>
                            {search
                                ? "Try another search term."
                                : "Add your first customer to get started."}
                        </p>
                    </div>
                ) : (
                    <div className="customers-table-wrapper">
                        <table className="customers-table">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Address</th>
                                    <th>Added On</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCustomers.map((customer) => (
                                    <tr key={customer.id}>
                                        <td>
                                            <div className="customers-name-cell">
                                                <div className="customers-avatar">
                                                    {customer.name.trim().charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <strong>{customer.name}</strong>
                                                    <span>Customer #{customer.id}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            {customer.email ? (
                                                <span className="customers-contact">
                                                    <Mail size={14} />
                                                    {customer.email}
                                                </span>
                                            ) : (
                                                <span className="customers-muted">Not provided</span>
                                            )}
                                        </td>
                                        <td>
                                            {customer.phone ? (
                                                <span className="customers-contact">
                                                    <Phone size={14} />
                                                    {customer.phone}
                                                </span>
                                            ) : (
                                                <span className="customers-muted">Not provided</span>
                                            )}
                                        </td>
                                        <td>
                                            {customer.address ? (
                                                <span className="customers-contact">
                                                    <MapPin size={14} />
                                                    {customer.address}
                                                </span>
                                            ) : (
                                                <span className="customers-muted">Not provided</span>
                                            )}
                                        </td>
                                        <td>
                                            {customer.created_at
                                                ? new Date(customer.created_at).toLocaleDateString()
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
