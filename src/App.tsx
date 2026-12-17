import { useEffect, useState } from "react";

type Product = {
  id: number;
  sku: string;
  name: string;
  price: number;
  stock: number;
  categoryId: number;
  categoryName: string;
};

type ProductForm = {
  sku: string;
  name: string;
  price: number;
  stock: number;
  categoryId: number;
};

const API_URL = "https://catalogue-api-utff.onrender.com/api/products";

const CATEGORIES = [
  { id: 1, name: "Braking" },
  { id: 2, name: "Filtration" },
  { id: 3, name: "Electrical" },
  { id: 4, name: "Lighting" },
];

const EMPTY_FORM: ProductForm = { sku: "", name: "", price: 0, stock: 0, categoryId: 1 };

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);

  async function loadProducts() {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    setProducts(await res.json());
  }

  useEffect(() => {
    loadProducts()
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const isEdit = editingId !== null;
    try {
      const res = await fetch(isEdit ? `${API_URL}/${editingId}` : API_URL, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function startEdit(p: Product) {
    setEditingId(p.id);
    setForm({ sku: p.sku, name: p.name, price: p.price, stock: p.stock, categoryId: p.categoryId });
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this product?")) return;
    setError(null);
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadProducts();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (loading) return <p>Loading products… (first call can take ~50s, Render is waking up)</p>;

  return (
    <main style={{ fontFamily: "sans-serif", maxWidth: 760, margin: "2rem auto" }}>
      <h1>Catalogue</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <input placeholder="SKU" value={form.sku} required
          onChange={(e) => setForm({ ...form, sku: e.target.value })} />
        <input placeholder="Name" value={form.name} required
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="number" step="0.01" min="0" placeholder="Price" value={form.price}
          onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
        <input type="number" min="0" placeholder="Stock" value={form.stock}
          onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
        <select value={form.categoryId}
          onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button type="submit">{editingId !== null ? "Update" : "Add product"}</button>
        {editingId !== null && (
          <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>
            Cancel
          </button>
        )}
      </form>

      <table>
        <thead>
          <tr><th>SKU</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.sku}</td>
              <td>{p.name}</td>
              <td>{p.categoryName}</td>
              <td>${p.price.toFixed(2)}</td>
              <td>{p.stock}</td>
              <td>
                <button onClick={() => startEdit(p)}>Edit</button>{" "}
                <button onClick={() => handleDelete(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}