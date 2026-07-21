import { FormEvent, useEffect, useMemo, useState } from "react";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
};

type ProductForm = Omit<Product, "id" | "price" | "stock"> & {
  price: string;
  stock: string;
};

const STORAGE_KEY = "estoque-vivo-products";
const initialProducts: Product[] = [
  { id: "1", name: "Café especial", category: "Mercearia", price: 38.9, stock: 18 },
  { id: "2", name: "Caneca artesanal", category: "Casa", price: 54.5, stock: 7 },
  { id: "3", name: "Caderno pontilhado", category: "Papelaria", price: 29.9, stock: 24 },
];
const emptyForm: ProductForm = { name: "", category: "", price: "", stock: "" };

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function loadProducts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Product[]) : initialProducts;
  } catch {
    return initialProducts;
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(loadProducts);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(products)), [products]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("pt-BR");
    return products.filter((product) =>
      `${product.name} ${product.category}`.toLocaleLowerCase("pt-BR").includes(normalized),
    );
  }, [products, query]);

  const totalUnits = products.reduce((sum, product) => sum + product.stock, 0);
  const totalValue = products.reduce((sum, product) => sum + product.price * product.stock, 0);

  function saveProduct(event: FormEvent) {
    event.preventDefault();
    const productData = {
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    };

    if (editingId) {
      setProducts((current) => current.map((item) => (item.id === editingId ? { ...item, ...productData } : item)));
    } else {
      setProducts((current) => [{ id: crypto.randomUUID(), ...productData }, ...current]);
    }
    resetForm();
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setForm({ name: product.name, category: product.category, price: String(product.price), stock: String(product.stock) });
    document.getElementById("product-form")?.scrollIntoView({ behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setProducts((current) => current.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  return (
    <main>
      <header className="hero">
        <div className="hero-copy">
          <span className="eyebrow">CONTROLE DE INVENTÁRIO</span>
          <h1>Estoque <em>Vivo</em></h1>
          <p>Produtos organizados, decisões mais leves.</p>
        </div>
        <div className="summary" aria-label="Resumo do estoque">
          <div><strong>{products.length}</strong><span>produtos</span></div>
          <div><strong>{totalUnits}</strong><span>unidades</span></div>
          <div><strong>{money.format(totalValue)}</strong><span>valor em estoque</span></div>
        </div>
      </header>

      <section className="workspace">
        <aside className="form-panel" id="product-form">
          <div className="section-heading">
            <span className="step">01</span>
            <div><h2>{editingId ? "Editar produto" : "Novo produto"}</h2><p>Preencha os dados essenciais.</p></div>
          </div>
          <form onSubmit={saveProduct}>
            <label>Nome<input data-cy="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Chá verde" /></label>
            <label>Categoria<input data-cy="category" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Ex.: Mercearia" /></label>
            <div className="field-row">
              <label>Preço (R$)<input data-cy="price" required min="0.01" step="0.01" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0,00" /></label>
              <label>Estoque<input data-cy="stock" required min="0" step="1" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="0" /></label>
            </div>
            <button className="primary" data-cy="save" type="submit">{editingId ? "Salvar alterações" : "Adicionar produto"}<span aria-hidden="true">→</span></button>
            {editingId && <button className="text-button" type="button" onClick={resetForm}>Cancelar edição</button>}
          </form>
        </aside>

        <section className="list-panel">
          <div className="list-toolbar">
            <div className="section-heading"><span className="step">02</span><div><h2>Seus produtos</h2><p>{filtered.length} {filtered.length === 1 ? "item encontrado" : "itens encontrados"}</p></div></div>
            <label className="search"><span aria-hidden="true">⌕</span><input data-cy="search" aria-label="Buscar produtos" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome ou categoria" /></label>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Produto</th><th>Preço</th><th>Estoque</th><th><span className="sr-only">Ações</span></th></tr></thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id} data-cy="product-row">
                    <td><strong>{product.name}</strong><span>{product.category}</span></td>
                    <td>{money.format(product.price)}</td>
                    <td><span className={product.stock < 10 ? "stock low" : "stock"}>{product.stock} un.</span></td>
                    <td className="actions"><button data-cy="edit" onClick={() => editProduct(product)} aria-label={`Editar ${product.name}`}>Editar</button><button data-cy="delete" onClick={() => setDeleteTarget(product)} aria-label={`Excluir ${product.name}`}>Excluir</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && <div className="empty"><strong>Nenhum produto encontrado.</strong><span>Tente outro termo ou cadastre um novo item.</span></div>}
          </div>
        </section>
      </section>

      {deleteTarget && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setDeleteTarget(null)}>
          <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-title" onMouseDown={(event) => event.stopPropagation()}>
            <span className="danger-mark">!</span><h2 id="delete-title">Excluir produto?</h2>
            <p>“{deleteTarget.name}” será removido do seu estoque.</p>
            <div><button className="text-button" onClick={() => setDeleteTarget(null)}>Cancelar</button><button className="danger" data-cy="confirm-delete" onClick={confirmDelete}>Sim, excluir</button></div>
          </div>
        </div>
      )}
    </main>
  );
}
