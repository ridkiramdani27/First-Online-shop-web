const STORAGE_CART = "atan-dede-mart-cart";
const STORAGE_THEME = "atan-dede-mart-theme";

const produk = [
  {
    id: 1,
    nama: "Sempol Ayam Original",
    harga: 1000,
    image: "https://th.bing.com/th/id/OIP.GmuQ2GmzHCz3XPfAJlNCawHaEK?w=295&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
  },
  {
    id: 2,
    nama: "Sempol isi Sosis",
    harga: 2000,
    image: "https://tse1.mm.bing.net/th/id/OIP.bdsC7aepgifF6oTrDnQwTgHaEG?rs=1&pid=ImgDetMain&o=7&rm=3",
  },
  {
    id: 3,
    nama: "Tahu Walik",
    harga: 1000,
    image: "https://i0.wp.com/resepkoki.id/wp-content/uploads/2017/07/Resep-Tahu-walik.jpg?fit=1257%2C1300&ssl=1",
  },
  {
    id: 4,
    nama: "Juice",
    harga: 7000,
    image: "https://images.unsplash.com/photo-1546173159-315724a31696?w=300&h=200&fit=crop",
  },
];

let cart = [];

const produkList = document.getElementById("produkList");
const cartItems = document.getElementById("cartItems");
const totalElement = document.getElementById("total");
const cartCount = document.getElementById("cartCount");
const yearEl = document.getElementById("year");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const themeToggle = document.getElementById("themeToggle");
const checkoutBtn = document.getElementById("checkoutBtn");
const toast = document.getElementById("toast");

function formatRp(value) {
  return value.toLocaleString("id-ID");
}

function showToast(message, duration = 2200) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.remove("show");
  }, duration);
}

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_CART);
    cart = saved ? JSON.parse(saved) : [];
  } catch (err) {
    cart = [];
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(STORAGE_THEME, theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}

function loadTheme() {
  const stored = localStorage.getItem(STORAGE_THEME);
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  setTheme(stored || (prefersDark ? "dark" : "light"));
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotal() {
  return cart.reduce((sum, item) => {
    const product = produk.find((p) => p.id === item.id);
    return sum + (product?.harga || 0) * item.qty;
  }, 0);
}

function updateCartView() {
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "Keranjang kosong. Tambahkan barang ke keranjang.";
    empty.className = "cart-empty";
    cartItems.appendChild(empty);
  }

  cart.forEach((item) => {
    const product = produk.find((p) => p.id === item.id);
    if (!product) return;

    const li = document.createElement("li");
    li.className = "cart-item";

    li.innerHTML = `
      <div class="cart-item__info">
        <p class="cart-item__name">${product.nama}</p>
        <p class="cart-item__meta">Rp ${formatRp(product.harga)} × ${item.qty} = Rp ${formatRp(product.harga * item.qty)}</p>
      </div>
      <div class="cart-item__controls">
        <div class="qty-controls">
          <button type="button" class="secondary-btn" aria-label="Kurangi jumlah" data-action="decrease" data-id="${item.id}">-</button>
          <span>${item.qty}</span>
          <button type="button" class="secondary-btn" aria-label="Tambah jumlah" data-action="increase" data-id="${item.id}">+</button>
        </div>
        <button type="button" class="secondary-btn" data-action="remove" data-id="${item.id}">Hapus</button>
      </div>
    `;

    cartItems.appendChild(li);
  });

  totalElement.textContent = formatRp(getCartTotal());
  cartCount.textContent = getCartCount();
  saveCart();
}

function addToCart(id) {
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  updateCartView();
  showToast("Berhasil ditambahkan ke keranjang");
}

function changeQty(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  updateCartView();
}

function removeFromCart(id) {
  cart = cart.filter((entry) => entry.id !== id);
  updateCartView();
}

function handleCartClick(event) {
  const action = event.target.dataset.action;
  const id = Number(event.target.dataset.id);
  if (!action || !id) return;

  if (action === "increase") changeQty(id, 1);
  if (action === "decrease") changeQty(id, -1);
  if (action === "remove") removeFromCart(id);
}

function handleCheckout() {
  if (getCartCount() === 0) {
    showToast("Keranjang kosong. Tambahkan dulu!");
    return;
  }

  showToast("Pesanan berhasil dibuat!", 3000);
  cart = [];
  updateCartView();
}

function getFilteredProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const sort = sortSelect.value;

  let filtered = produk;
  if (query) {
    filtered = filtered.filter((p) => p.nama.toLowerCase().includes(query));
  }

  const sorters = {
    priceAsc: (a, b) => a.harga - b.harga,
    priceDesc: (a, b) => b.harga - a.harga,
    nameAsc: (a, b) => a.nama.localeCompare(b.nama),
    nameDesc: (a, b) => b.nama.localeCompare(a.nama),
  };

  if (sorters[sort]) {
    filtered = [...filtered].sort(sorters[sort]);
  }

  return filtered;
}

function renderProducts() {
  const items = getFilteredProducts();
  produkList.innerHTML = "";

  if (items.length === 0) {
    produkList.innerHTML = `<p class=\"empty\">Tidak ada produk yang cocok.</p>`;
    return;
  }

  items.forEach((item) => {
    const div = document.createElement("div");
    div.className = "produk";

    div.innerHTML = `
      <img src="${item.image}" alt="${item.nama}" class="produk-image" loading="lazy" />
      <h3>${item.nama}</h3>
      <p>Harga: Rp ${formatRp(item.harga)}</p>
      <div class="produk-actions">
        <button type="button" class="primary-btn" data-id="${item.id}">Tambah ke Keranjang</button>
      </div>
    `;

    produkList.appendChild(div);
  });
}

function handleProductListClick(event) {
  const button = event.target.closest("button[data-id]");
  if (!button) return;
  const id = Number(button.dataset.id);
  addToCart(id);
}

function init() {
  yearEl.textContent = new Date().getFullYear();
  loadTheme();
  loadCart();
  renderProducts();
  updateCartView();

  searchInput.addEventListener("input", renderProducts);
  sortSelect.addEventListener("change", renderProducts);
  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    setTheme(isDark ? "light" : "dark");
  });
  cartItems.addEventListener("click", handleCartClick);
  checkoutBtn.addEventListener("click", handleCheckout);
  produkList.addEventListener("click", handleProductListClick);
}

init();
