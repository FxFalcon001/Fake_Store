/* =========================================================
   Voltage Store — FakeStore API + carrito con localStorage
   ========================================================= */

const API_URL = "https://fakestoreapi.com/products";
const CART_KEY = "voltage_store_cart";

/** Estado de la aplicación */
const state = {
  products: [],           // array de productos de la API
  cart: {},               // objeto indexado por id: { [id]: {id,title,price,image,category,qty} }
  query: "",
  category: "all",
  sort: "recommended",
};

/* ---------------- Utilidades ---------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const formatPrice = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const pad = (n) => String(n).padStart(2, "0");

/* ---------------- Persistencia ---------------- */
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
  } catch {
    /* almacenamiento no disponible */
  }
}

/* ---------------- Carrito ---------------- */
function addToCart(id) {
  const product = state.products.find((p) => p.id === id);
  const existing = state.cart[id];
  if (existing) {
    existing.qty += 1;
  } else if (product) {
    state.cart[id] = {
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      category: product.category,
      qty: 1,
    };
  }
  saveCart();
  renderCart();
}
function decreaseFromCart(id) {
  const item = state.cart[id];
  if (!item) return;
  if (item.qty <= 1) return removeFromCart(id);
  item.qty -= 1;
  saveCart();
  renderCart();
}
function removeFromCart(id) {
  delete state.cart[id];
  saveCart();
  renderCart();
}
function clearCart() {
  state.cart = {};
  saveCart();
  renderCart();
}
const cartItems = () => Object.values(state.cart);
const cartCount = () => cartItems().reduce((a, i) => a + i.qty, 0);
const cartTotal = () => cartItems().reduce((a, i) => a + i.price * i.qty, 0);

/* ---------------- Filtros y ordenamientos ---------------- */
function searchProducts(list, q) {
  const term = q.trim().toLowerCase();
  if (!term) return list;
  return list.filter(
    (p) =>
      p.title.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
  );
}
function filterByCategory(list, category) {
  return category === "all" ? list : list.filter((p) => p.category === category);
}
function sortProducts(list, sort) {
  const copy = [...list];
  switch (sort) {
    case "price-asc":  return copy.sort((a, b) => a.price - b.price);
    case "price-desc": return copy.sort((a, b) => b.price - a.price);
    case "name-asc":   return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "name-desc":  return copy.sort((a, b) => b.title.localeCompare(a.title));
    default:           return copy.sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0));
  }
}
function visibleProducts() {
  return sortProducts(
    filterByCategory(searchProducts(state.products, state.query), state.category),
    state.sort
  );
}

/* ---------------- Render del DOM ---------------- */
function renderSkeletons() {
  const grid = $("#grid");
  grid.innerHTML = "";
  for (let i = 0; i < 6; i++) {
    const s = document.createElement("div");
    s.className = "skeleton";
    grid.appendChild(s);
  }
}

function createCard(product) {
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <div class="card__media"><img src="${product.image}" alt="${product.title}" loading="lazy" /></div>
    <div class="card__body">
      <div class="card__meta">
        <span class="card__cat">${product.category}</span>
        <span class="card__sku">SKU-${String(product.id).padStart(3, "0")}</span>
      </div>
      <h3 class="card__title">${product.title}</h3>
      <p class="card__desc">${product.description}</p>
      <div class="card__foot">
        <span class="price">${formatPrice(product.price)}</span>
        <button class="btn-add" type="button" data-id="${product.id}">+ ADD</button>
      </div>
    </div>`;
  card.querySelector(".btn-add").addEventListener("click", () => addToCart(product.id));
  return card;
}

function renderProducts() {
  const grid = $("#grid");
  const list = visibleProducts();
  grid.innerHTML = "";
  const fragment = document.createDocumentFragment();
  list.forEach((p) => fragment.appendChild(createCard(p)));
  grid.appendChild(fragment);

  const feedback = $("#feedback");
  if (list.length === 0) {
    feedback.hidden = false;
    feedback.textContent = "SIN RESULTADOS";
  } else {
    feedback.hidden = true;
  }
  $("#showing").textContent = `SHOWING ${pad(list.length)} / ${pad(state.products.length)}`;
  $("#records").textContent = `${state.products.length} RECORDS`;
}

function renderCategories() {
  const list = $("#category-list");
  const categories = [...new Set(state.products.map((p) => p.category))].sort();
  list.innerHTML = "";
  [{ value: "all", label: "all" }, ...categories.map((c) => ({ value: c, label: c }))].forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cat-chip";
    btn.dataset.value = c.value;
    btn.textContent = c.label;
    btn.setAttribute("aria-pressed", String(state.category === c.value));
    btn.addEventListener("click", () => {
      state.category = c.value;
      updateCategoryChips();
      renderProducts();
    });
    list.appendChild(btn);
  });
}

function updateCategoryChips() {
  $$("#category-list .cat-chip").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.value === state.category));
  });
}

function renderCart() {
  const container = $("#cart-items");
  const items = cartItems();
  container.innerHTML = "";

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "CARRITO VACÍO";
    container.appendChild(empty);
  } else {
    items.forEach((item) => {
      const line = document.createElement("div");
      line.className = "cart-line";
      line.innerHTML = `
        <div class="cart-line__img"><img src="${item.image}" alt="${item.title}" /></div>
        <div class="cart-line__info">
          <div class="cart-line__title">${item.title}</div>
          <div class="cart-line__sub">×${item.qty} · ${formatPrice(item.price * item.qty)}</div>
          <div class="stepper">
            <button type="button" data-action="dec" aria-label="Quitar una unidad">−</button>
            <span>${item.qty}</span>
            <button type="button" data-action="inc" aria-label="Agregar una unidad">+</button>
          </div>
        </div>
        <button class="btn-remove" type="button" data-action="del" aria-label="Eliminar del carrito">✕</button>`;
      line.querySelector('[data-action="dec"]').addEventListener("click", () => decreaseFromCart(item.id));
      line.querySelector('[data-action="inc"]').addEventListener("click", () => addToCart(item.id));
      line.querySelector('[data-action="del"]').addEventListener("click", () => removeFromCart(item.id));
      container.appendChild(line);
    });
  }

  const total = cartTotal();
  const count = cartCount();
  $("#subtotal").textContent = formatPrice(total);
  $("#total").textContent = formatPrice(total);
  $("#cart-total-top").textContent = formatPrice(total);
  $("#cart-count").textContent = String(count);
  $("#cart-title").textContent = `CART // ${pad(count)}`;
  $("#clear-cart").disabled = items.length === 0;
  $("#checkout").disabled = items.length === 0;
}

/* ---------------- Consumo de la API ---------------- */
async function loadProducts() {
  renderSkeletons();
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Error ${res.status} al consultar la API`);
    state.products = await res.json();
    renderCategories();
    renderProducts();
  } catch (err) {
    $("#grid").innerHTML = "";
    const feedback = $("#feedback");
    feedback.hidden = false;
    feedback.textContent = `No se pudieron cargar los productos: ${err.message}`;
    $("#api-state").textContent = "OFFLINE";
    $("#api-dot").classList.add("off");
  }
}

/* ---------------- Carrito desplegable (drawer) ---------------- */
function openCart() {
  $("#cart-drawer").hidden = false;
  $("#cart-drawer").setAttribute("aria-hidden", "false");
  $("#overlay").hidden = false;
  $("#cart-button").setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  $("#close-cart").focus();
}
function closeCart() {
  $("#cart-drawer").hidden = true;
  $("#cart-drawer").setAttribute("aria-hidden", "true");
  $("#overlay").hidden = true;
  $("#cart-button").setAttribute("aria-expanded", "false");
  if ($("#checkout-modal").hidden) document.body.style.overflow = "";
}

/* ---------------- Checkout (simulación de compra, en inglés) ---------------- */
function renderCheckoutSummary() {
  const box = $("#checkout-summary");
  box.innerHTML = "";
  cartItems().forEach((item) => {
    const row = document.createElement("div");
    row.className = "summary__line";
    row.innerHTML = `<span>${item.qty} × ${item.title}</span><span>${formatPrice(item.price * item.qty)}</span>`;
    box.appendChild(row);
  });
  $("#checkout-total").textContent = formatPrice(cartTotal());
}
function openCheckout() {
  if (cartItems().length === 0) return;
  renderCheckoutSummary();
  $("#checkout-form").hidden = false;
  $("#order-success").hidden = true;
  $("#checkout-error").hidden = true;
  $("#checkout-modal").hidden = false;
  document.body.style.overflow = "hidden";
  closeCart();
  $("#co-name").focus();
}
function closeCheckout() {
  $("#checkout-modal").hidden = true;
  document.body.style.overflow = "";
}
function placeOrder(event) {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form).entries());
  const error = $("#checkout-error");

  const missing = ["name", "email", "address", "city", "zip", "card", "exp", "cvc"]
    .some((k) => !String(data[k] || "").trim());
  if (missing) {
    error.hidden = false;
    error.textContent = "Please complete all fields before placing your order.";
    return;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) {
    error.hidden = false;
    error.textContent = "Please enter a valid email address.";
    return;
  }
  if (String(data.card).replace(/\D/g, "").length < 15) {
    error.hidden = false;
    error.textContent = "Please enter a valid card number (15-16 digits).";
    return;
  }
  error.hidden = true;

  const total = cartTotal();
  $("#success-name").textContent = data.name;
  $("#success-email").textContent = data.email;
  $("#order-total").textContent = formatPrice(total);
  $("#order-id").textContent = "#" + String(Date.now()).slice(-6);

  clearCart();                 // vacía el carrito y actualiza localStorage
  form.reset();
  $("#checkout-form").hidden = true;
  $("#order-success").hidden = false;
}

/* ---------------- Eventos ---------------- */
function bindEvents() {
  $("#search").addEventListener("input", (e) => {
    state.query = e.target.value;
    renderProducts();
  });
  $("#sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderProducts();
  });
  $("#clear-cart").addEventListener("click", clearCart);
  $("#cart-button").addEventListener("click", openCart);
  $("#close-cart").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);
  $("#checkout").addEventListener("click", openCheckout);
  $("#close-checkout").addEventListener("click", closeCheckout);
  $("#checkout-form").addEventListener("submit", placeOrder);
  $("#continue-shopping").addEventListener("click", closeCheckout);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("#checkout-modal").hidden) closeCheckout();
    else if (!$("#cart-drawer").hidden) closeCart();
  });
}

/* ---------------- Init ---------------- */
function init() {
  state.cart = loadCart();   // recuperar carrito persistido
  renderCart();
  bindEvents();
  loadProducts();
}
document.addEventListener("DOMContentLoaded", init);
