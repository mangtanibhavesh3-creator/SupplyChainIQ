import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
    Plus,
    Search,
    Truck,
    Users,
    Clock,
    Pencil,
    X,
    RefreshCw,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface Supplier {
    id: number;
    name: string;
    contact_person: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    lead_time_days: number;
    created_at: string;
}

interface SupplierForm {
    name: string;
    contact_person: string;
    email: string;
    phone: string;
    address: string;
    lead_time_days: number;
}

const emptyForm: SupplierForm = {
    name: "",
    contact_person: "",
    email: "",
    phone: "",
    address: "",
    lead_time_days: 7,
};

export default function SuppliersPage() {
    const { user } = useAuth();

    const canManage = ["admin", "inventory_manager"].includes(
        user?.role ?? "",
    );

    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] =
        useState<Supplier | null>(null);
    const [form, setForm] = useState<SupplierForm>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadSuppliers = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get<Supplier[]>("/suppliers/");
            setSuppliers(response.data);
        } catch (err: any) {
            setError(
                err.response?.data?.detail || "Unable to load suppliers.",
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadSuppliers();
    }, []);

    const filteredSuppliers = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return suppliers;

        return suppliers.filter((supplier) =>
            [
                supplier.name,
                supplier.contact_person,
                supplier.email,
                supplier.phone,
                supplier.address,
            ]
                .filter(Boolean)
                .some((value) => value!.toLowerCase().includes(term)),
        );
    }, [suppliers, search]);

    const averageLeadTime = suppliers.length
        ? (
            suppliers.reduce(
                (total, supplier) => total + supplier.lead_time_days,
                0,
            ) / suppliers.length
        ).toFixed(1)
        : "0";

    const openAddModal = () => {
        setEditingSupplier(null);
        setForm(emptyForm);
        setError("");
        setSuccess("");
        setModalOpen(true);
    };

    const openEditModal = (supplier: Supplier) => {
        setEditingSupplier(supplier);

        setForm({
            name: supplier.name,
            contact_person: supplier.contact_person ?? "",
            email: supplier.email ?? "",
            phone: supplier.phone ?? "",
            address: supplier.address ?? "",
            lead_time_days: supplier.lead_time_days,
        });

        setError("");
        setSuccess("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingSupplier(null);
        setForm(emptyForm);
        setError("");
    };

    const updateField = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]:
                name === "lead_time_days" ? Number(value) : value,
        }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        const payload = {
            name: form.name.trim(),
            contact_person: form.contact_person.trim() || null,
            email: form.email.trim() || null,
            phone: form.phone.trim() || null,
            address: form.address.trim() || null,
            lead_time_days: form.lead_time_days,
        };

        try {
            if (editingSupplier) {
                await api.put(
                    `/suppliers/${editingSupplier.id}`,
                    payload,
                );
                setSuccess("Supplier updated successfully.");
            } else {
                await api.post("/suppliers/", payload);
                setSuccess("Supplier added successfully.");
            }

            setModalOpen(false);
            setEditingSupplier(null);
            setForm(emptyForm);

            await loadSuppliers();
        } catch (err: any) {
            const detail = err.response?.data?.detail;

            setError(
                typeof detail === "string"
                    ? detail
                    : "Unable to save supplier. Please check the details.",
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="suppliers-page">
            <div className="suppliers-heading">
                <div>
                    <h2>Supplier Management</h2>
                    <p>
                        Manage supplier information and monitor delivery lead times.
                    </p>
                </div>

                {canManage && (
                    <button className="primary-button" onClick={openAddModal}>
                        <Plus size={18} />
                        Add Supplier
                    </button>
                )}
            </div>

            {success && (
                <div className="supplier-success">
                    {success}
                </div>
            )}

            {error && !modalOpen && (
                <div className="supplier-error">
                    {error}
                    <button onClick={() => void loadSuppliers()}>
                        <RefreshCw size={15} /> Retry
                    </button>
                </div>
            )}

            <div className="supplier-stats">
                <article className="supplier-stat-card">
                    <div className="supplier-stat-icon lavender">
                        <Users size={20} />
                    </div>
                    <div>
                        <span>Total suppliers</span>
                        <strong>{suppliers.length}</strong>
                    </div>
                </article>

                <article className="supplier-stat-card">
                    <div className="supplier-stat-icon blue">
                        <Truck size={20} />
                    </div>
                    <div>
                        <span>Listed suppliers</span>
                        <strong>{filteredSuppliers.length}</strong>
                    </div>
                </article>

                <article className="supplier-stat-card">
                    <div className="supplier-stat-icon peach">
                        <Clock size={20} />
                    </div>
                    <div>
                        <span>Average lead time</span>
                        <strong>{averageLeadTime} days</strong>
                    </div>
                </article>
            </div>

            <section className="supplier-table-panel">
                <div className="supplier-toolbar">
                    <div>
                        <h3>All suppliers</h3>
                        <p>Supplier directory and contact information</p>
                    </div>

                    <div className="supplier-search">
                        <Search size={17} />
                        <input
                            type="text"
                            placeholder="Search suppliers..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="empty-state">Loading suppliers...</div>
                ) : filteredSuppliers.length === 0 ? (
                    <div className="empty-state">
                        <Truck size={26} />
                        <div>
                            {search
                                ? "No suppliers match your search."
                                : "No suppliers have been added yet."}
                        </div>
                    </div>
                ) : (
                    <div className="supplier-table-wrapper">
                        <table className="supplier-table">
                            <thead>
                                <tr>
                                    <th>Supplier</th>
                                    <th>Contact person</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Lead time</th>
                                    {canManage && <th>Actions</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {filteredSuppliers.map((supplier) => (
                                    <tr key={supplier.id}>
                                        <td>
                                            <strong>{supplier.name}</strong>
                                            <span className="supplier-address">
                                                {supplier.address || "No address provided"}
                                            </span>
                                        </td>

                                        <td>{supplier.contact_person || "—"}</td>
                                        <td>{supplier.email || "—"}</td>
                                        <td>{supplier.phone || "—"}</td>

                                        <td>
                                            <span className="lead-time-badge">
                                                {supplier.lead_time_days} days
                                            </span>
                                        </td>

                                        {canManage && (
                                            <td>
                                                <button
                                                    className="supplier-action-button"
                                                    title="Edit supplier"
                                                    onClick={() => openEditModal(supplier)}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {modalOpen && (
                <div
                    className="supplier-modal-overlay"
                    onClick={closeModal}
                >
                    <div
                        className="supplier-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="supplier-modal-header">
                            <div>
                                <h3>
                                    {editingSupplier ? "Edit Supplier" : "Add New Supplier"}
                                </h3>
                                <p>Enter the supplier's business information.</p>
                            </div>

                            <button
                                className="supplier-close-button"
                                onClick={closeModal}
                                disabled={saving}
                                type="button"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {error && (
                            <div className="supplier-error">{error}</div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <label>
                                Supplier name *
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={updateField}
                                    placeholder="e.g. TechSource Electronics"
                                    minLength={2}
                                    maxLength={150}
                                    required
                                />
                            </label>

                            <label>
                                Contact person
                                <input
                                    name="contact_person"
                                    value={form.contact_person}
                                    onChange={updateField}
                                    placeholder="e.g. Aarav Shah"
                                />
                            </label>

                            <div className="supplier-form-row">
                                <label>
                                    Email address
                                    <input
                                        name="email"
                                        type="email"
                                        value={form.email}
                                        onChange={updateField}
                                        placeholder="supplier@example.com"
                                    />
                                </label>

                                <label>
                                    Phone number
                                    <input
                                        name="phone"
                                        value={form.phone}
                                        onChange={updateField}
                                        placeholder="Phone number"
                                        maxLength={20}
                                    />
                                </label>
                            </div>

                            <label>
                                Business address
                                <textarea
                                    name="address"
                                    value={form.address}
                                    onChange={updateField}
                                    placeholder="Enter supplier address"
                                    rows={2}
                                />
                            </label>

                            <label>
                                Delivery lead time (days) *
                                <input
                                    name="lead_time_days"
                                    type="number"
                                    min={1}
                                    max={365}
                                    value={form.lead_time_days}
                                    onChange={updateField}
                                    required
                                />
                            </label>

                            <div className="supplier-modal-actions">
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingSupplier
                                            ? "Save Changes"
                                            : "Add Supplier"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}