const form = document.getElementById("addForm");
const nameInput = document.getElementById("name");
const priceInput = document.getElementById("price");
const categorySelect = document.getElementById("category");
const list = document.getElementById("list");
const statusEl = document.getElementById("status");

function money(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n.toString() : String(v ?? "");
}

async function loadCategories() {
  const res = await fetch("/api/categories");
  if (!res.ok) throw new Error("Failed to load categories");
  const categories = await res.json();

  categorySelect.innerHTML = "";
  for (const c of categories) {
    const opt = document.createElement("option");
    opt.value = String(c.id);
    opt.textContent = c.name;
    categorySelect.appendChild(opt);
  }
}

async function loadProducts() {
  const res = await fetch("/api/products");
  if (!res.ok) throw new Error("Failed to load products");
  const products = await res.json();

  list.innerHTML = "";
  for (const p of products) {
    const li = document.createElement("li");
    li.textContent = `${p.name} — ${money(p.price)} (category_id: ${p.category_id})`;
    list.appendChild(li);
  }

  statusEl.textContent = `Loaded ${products.length} products ✅`;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    category_id: Number(categorySelect.value),
    description: "",      // your backend expects these fields (safe defaults)
    image_url: null,
  };

  const res = await fetch("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    alert(err.error || "Failed to add product");
    return;
  }

  nameInput.value = "";
  priceInput.value = "";
  await loadProducts();
});

// Boot
(async () => {
  try {
    statusEl.textContent = "Loading categories…";
    await loadCategories();

    statusEl.textContent = "Loading products…";
    await loadProducts();
  } catch (err) {
    statusEl.textContent = `Error: ${err?.message ?? err}`;
  }
})();