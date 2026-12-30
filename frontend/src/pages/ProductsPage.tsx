import { useAuth } from "../context/AuthContext";
import type { ChangeEvent, FormEvent } from "react";


import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Power,
    Package,
    X,
    RefreshCw,
    AlertCircle,
} from "lucide-react";
import api from "../services/api";

interface Product {
    id: number;
    supplier_id: number | null;
    sku: string;
    name: string;
    description: string | null;
    category: string;
    unit_price: number | string;
    reorder_level: number;
    is_active: boolean;
    created_at: string;
}

interface Supplier {
    id: number;
    name: string;
    lead_time_days: number;
}

interface ProductForm {
    supplier_id: string;
    sku: string;
    name: string;
    description: string;
    category: string;
    unit_price: string;
    reorder_level: string;
}

const emptyForm: ProductForm = {
    supplier_id: "",
    sku: "",
    name: "",
    description: "",
    category: "",
    unit_price: "",
    reorder_level: "10",
};

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [search, setSearch] = useState("");
    const [showInactive, setShowInactive] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [form, setForm] = useState<ProductForm>(emptyForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const { user } = useAuth();
    const canManage = ["admin", "inventory_manager"].includes(user?.role ?? "");

    async function loadData() {
        setLoading(true);
        setError("");

        try {
            const [productResponse, supplierResponse] = await Promise.all([
                api.get<Product[]>("/products/"),
                api.get<Supplier[]>("/suppliers/"),
            ]);

            setProducts(productResponse.data);
            setSuppliers(supplierResponse.data);
        } catch (err: any) {
            console.error("Products loading failed:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to load products. Please check your backend connection."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadData();
    }, []);

    const filteredProducts = useMemo(() => {
        const term = search.toLowerCase().trim();

        return products.filter((product) => {
            const matchesSearch =
                product.name.toLowerCase().includes(term) ||
                product.sku.toLowerCase().includes(term) ||
                product.category.toLowerCase().includes(term);

            return matchesSearch && (showInactive || product.is_active);
        });
    }, [products, search, showInactive]);

    function openAddModal() {
        setEditingProduct(null);
        setForm(emptyForm);
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function openEditModal(product: Product) {
        setEditingProduct(product);
        setForm({
            supplier_id: product.supplier_id?.toString() ?? "",
            sku: product.sku,
            name: product.name,
            description: product.description ?? "",
            category: product.category,
            unit_price: String(product.unit_price),
            reorder_level: String(product.reorder_level),
        });
        setError("");
        setSuccess("");
        setModalOpen(true);
    }

    function updateField(
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        const payload = {
            supplier_id: form.supplier_id ? Number(form.supplier_id) : null,
            name: form.name.trim(),
            description: form.description.trim() || null,
            category: form.category.trim(),
            unit_price: Number(form.unit_price),
            reorder_level: Number(form.reorder_level),
        };

        try {
            if (editingProduct) {
                await api.patch(`/products/${editingProduct.id}`, payload);
                setSuccess("Product updated successfully.");
            } else {
                await api.post("/products/", {
                    ...payload,
                    sku: form.sku.trim(),
                });
                setSuccess("Product added successfully.");
            }

            await loadData();
            setModalOpen(false);
            setForm(emptyForm);
            setEditingProduct(null);
        } catch (err: any) {
            console.error("Product save failed:", err);
            setError(
                err.response?.data?.detail ||
                "Could not save product. Please check the entered information."
            );
        } finally {
            setSaving(false);
        }
    }

    async function toggleProduct(product: Product) {
        const action = product.is_active ? "deactivate" : "reactivate";

        if (
            !window.confirm(
                `Are you sure you want to ${action} "${product.name}"?`
            )
        ) {
            return;
        }

        setError("");
        setSuccess("");

        try {
            await api.patch(`/products/${product.id}`, {
                is_active: !product.is_active,
            });

            setSuccess(`Product ${action}d successfully.`);
            await loadData();
        } catch (err: any) {
            console.error("Product status update failed:", err);
            setError(
                err.response?.data?.detail || "Could not update product status."
            );
        }
    }

    const formatPrice = (price: number | string) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(Number(price));

    const supplierName = (supplierId: number | null) =>
        suppliers.find((supplier) => supplier.id === supplierId)?.name ??
        (supplierId ? `Supplier #${supplierId}` : "Not assigned");

    const activeCount = products.filter((item) => item.is_active).length;
    const inactiveCount = products.length - activeCount;

    return (
        <section className="products-page">
            <div className="products-heading">
                <div>
                    <h2>Product catalogue</h2>
                    <p>Manage your products, pricing and supplier information.</p>
                </div>

                {canManage && (
                    <button className="primary-button" onClick={openAddModal}>
                        <Plus size={17} />
                        Add Product
                    </button>
                )}
            </div>

            <div className="product-stats">
                <div className="product-stat">
                    <span>Total products</span>
                    <strong>{products.length}</strong>
                </div>
                <div className="product-stat">
                    <span>Active products</span>
                    <strong>{activeCount}</strong>
                </div>
                <div className="product-stat">
                    <span>Inactive products</span>
                    <strong>{inactiveCount}</strong>
                </div>
            </div>

            {error && (
                <div className="product-message error-message">
                    <AlertCircle size={17} />
                    {error}
                    <button onClick={() => setError("")} aria-label="Dismiss error">
                        <X size={16} />
                    </button>
                </div>
            )}

            {success && (
                <div className="product-message success-message">
                    {success}
                    <button onClick={() => setSuccess("")} aria-label="Dismiss message">
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="product-toolbar">
                <div className="product-search">
                    <Search size={17} />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by product, SKU or category..."
                    />
                </div>

                <label className="inactive-toggle">
                    <input
                        type="checkbox"
                        checked={showInactive}
                        onChange={(event) => setShowInactive(event.target.checked)}
                    />
                    Show inactive
                </label>

                <button
                    className="secondary-button"
                    onClick={() => void loadData()}
                    disabled={loading}
                    title="Refresh products"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="product-table-panel">
                {loading ? (
                    <div className="products-empty">
                        <RefreshCw size={22} />
                        Loading products...
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="products-empty">
                        <Package size={30} />
                        <strong>No products found</strong>
                        <span>Try another search or add a new product.</span>
                    </div>
                ) : (
                    <div className="table-scroll">
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Category</th>
                                    <th>Supplier</th>
                                    <th>Unit price</th>
                                    <th>Reorder level</th>
                                    <th>Status</th>
                                    {canManage && <th>Actions</th>}
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map((product) => (
                                    <tr key={product.id}>
                                        <td>
                                            <div className="table-product-name">
                                                <strong>{product.name}</strong>
                                                <span>{product.description || "No description"}</span>
                                            </div>
                                        </td>
                                        <td>{product.sku}</td>
                                        <td>{product.category}</td>
                                        <td>{supplierName(product.supplier_id)}</td>
                                        <td className="price-cell">
                                            {formatPrice(product.unit_price)}
                                        </td>
                                        <td>{product.reorder_level} units</td>
                                        <td>
                                            <span
                                                className={`product-status ${product.is_active ? "active-status" : "inactive-status"
                                                    }`}
                                            >
                                                {product.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        {canManage && (
                                            <td>
                                                <div className="product-actions">
                                                    <button
                                                        className="icon-action edit-action"
                                                        onClick={() => openEditModal(product)}
                                                        title="Edit product"
                                                        aria-label={`Edit ${product.name}`}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        className="icon-action status-action"
                                                        onClick={() => void toggleProduct(product)}
                                                        title={
                                                            product.is_active ? "Deactivate" : "Reactivate"
                                                        }
                                                        aria-label={
                                                            product.is_active ? "Deactivate" : "Reactivate"
                                                        }
                                                    >
                                                        <Power size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {modalOpen && (
                <div
                    className="product-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setModalOpen(false);
                        }
                    }}
                >
                    <div
                        className="product-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="product-modal-title"
                    >
                        <div className="modal-heading">
                            <div>
                                <h2 id="product-modal-title">
                                    {editingProduct ? "Edit product" : "Add new product"}
                                </h2>
                                <p>Enter the product information below.</p>
                            </div>
                            <button
                                className="icon-action"
                                onClick={() => setModalOpen(false)}
                                aria-label="Close form"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="product-form-grid">
                                <label>
                                    Product name *
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={updateField}
                                        required
                                        minLength={2}
                                        maxLength={150}
                                        placeholder="Business Laptop"
                                    />
                                </label>

                                <label>
                                    SKU *
                                    <input
                                        name="sku"
                                        value={form.sku}
                                        onChange={updateField}
                                        required={!editingProduct}
                                        minLength={2}
                                        maxLength={50}
                                        disabled={!!editingProduct}
                                        placeholder="LAP-001"
                                    />
                                </label>

                                <label>
                                    Category *
                                    <input
                                        name="category"
                                        value={form.category}
                                        onChange={updateField}
                                        required
                                        minLength={2}
                                        maxLength={100}
                                        placeholder="Laptops"
                                    />
                                </label>

                                <label>
                                    Unit price (₹) *
                                    <input
                                        name="unit_price"
                                        type="number"
                                        value={form.unit_price}
                                        onChange={updateField}
                                        required
                                        min="0.01"
                                        step="0.01"
                                        placeholder="45000"
                                    />
                                </label>

                                <label>
                                    Supplier
                                    <select
                                        name="supplier_id"
                                        value={form.supplier_id}
                                        onChange={updateField}
                                    >
                                        <option value="">No supplier assigned</option>
                                        {suppliers.map((supplier) => (
                                            <option key={supplier.id} value={supplier.id}>
                                                {supplier.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>

                                <label>
                                    Reorder level *
                                    <input
                                        name="reorder_level"
                                        type="number"
                                        value={form.reorder_level}
                                        onChange={updateField}
                                        required
                                        min="0"
                                        step="1"
                                    />
                                </label>

                                <label className="description-field">
                                    Description
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={updateField}
                                        rows={3}
                                        placeholder="Enter product details..."
                                    />
                                </label>
                            </div>

                            {error && (
                                <div className="product-message error-message">
                                    <AlertCircle size={17} />
                                    {error}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => setModalOpen(false)}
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
                                        : editingProduct
                                            ? "Save changes"
                                            : "Create product"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}
