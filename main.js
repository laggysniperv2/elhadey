let PRODUCTS = [];

const productsGrid = document.getElementById('productsGrid');
const sortSelect = document.getElementById('sortSelect');
const searchInput = document.getElementById('searchInput');
const openCartBtn = document.getElementById('openCartBtn');
const cartPanel = document.getElementById('cartPanel');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const modal = document.getElementById('productModal');
const modalImg = document.getElementById('modalImg');
const modalTitle = document.getElementById('modalTitle');
const modalPrice = document.getElementById('modalPrice');
const modalDesc = document.getElementById('modalDesc');
const modalQty = document.getElementById('modalQty');
const addToCartModal = document.getElementById('addToCartModal');
const closeModal = document.getElementById('closeModal');

let CART = JSON.parse(localStorage.getItem('hudaCart') || '{}');

// ✅ Sheety + JSONBin (only products & orders; contact now localStorage)
const SHEETY_PRODUCTS = "https://api.sheety.co/e0710ea994f40852356fe2c9b8ba0b46/اصناف الهدى/sheet2";
const BIN_ORDERS = "6924378f43b1c97be9c1c4b5";
const API_KEY = "$2a$10$pXBX5V2Zg9nthiQFof7c3.qO0LRrF/eQdINXM6lxOXZqQxjiXzfEi";

// ---------------- LOGOUT ----------------
function addLogoutButton() {
  const header = document.querySelector('header .actions');
  if (!header) return;

  const CURRENT_USER = localStorage.getItem('currentUser');
  if (!CURRENT_USER || CURRENT_USER === "admin") return;

  let existingBtn = document.getElementById('logoutBtnHeader');
  if (existingBtn) existingBtn.remove();

  const logoutBtn = document.createElement('button');
  logoutBtn.textContent = "تسجيل خروج";
  logoutBtn.id = 'logoutBtnHeader';
  logoutBtn.className = "btn outline";
  logoutBtn.onclick = () => {
    localStorage.removeItem('currentUser');
    window.location.reload();
  };
  header.appendChild(logoutBtn);
}

// ---------------- CART ----------------
function saveCart() {
  localStorage.setItem('hudaCart', JSON.stringify(CART));
  renderCart();
}

function addToCart(id, qty = 1) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  if (!CART[id]) CART[id] = { ...p, qty: 0 };
  CART[id].qty += qty;
  saveCart();
  closeModalFunc();
}

function renderCart() {
  const items = Object.values(CART);
  if (!items.length) {
    cartItemsEl.innerHTML = "<p>السلة فارغة</p>";
    cartTotalEl.textContent = 0;
    document.getElementById('cartCount').textContent = 0;
    return;
  }

  cartItemsEl.innerHTML = items.map(it => `
    <div class="cart-item" data-id="${it.id}">
      <div style="flex:1">${it.name}</div>
      <input type="number" min="1" value="${it.qty}" class="cart-qty">
      <div>${(it.price * it.qty).toFixed(2)} ج.م</div>
      <button class="btn outline btn-remove">حذف</button>
    </div>
  `).join('');

  document.querySelectorAll('.cart-qty').forEach(input => {
    input.addEventListener('change', e => {
      const id = e.target.closest('.cart-item').dataset.id;
      CART[id].qty = Math.max(1, Number(e.target.value));
      saveCart();
    });
  });

  document.querySelectorAll('.btn-remove').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.target.closest('.cart-item').dataset.id;
      delete CART[id];
      saveCart();
    });
  });

  cartTotalEl.textContent = items.reduce((s,i) => s + i.price*i.qty,0).toFixed(2);
  document.getElementById('cartCount').textContent = items.reduce((s,i) => s + i.qty,0);
}

// ---------------- PRODUCTS ----------------
function renderProducts(list = PRODUCTS) {
  productsGrid.innerHTML = list.map(p => `
    <div class="card" onclick="openProduct(${p.id})">
      <img src="${p.img}">
      <h4>${p.name}</h4>
      <p>فئة: ${p.category}</p>
      <p>الشركة: ${p.manufacturer}</p>
      <div class="price">${p.price.toFixed(2)} ج.م</div>
      <div class="card-actions">
        <button class="btn primary" onclick="event.stopPropagation(); openProduct(${p.id})">عرض</button>
        <button class="btn outline" onclick="event.stopPropagation(); addToCart(${p.id})">أضف للسلة</button>
      </div>
    </div>
  `).join('');
}

// ---------------- SEARCH & SORT ----------------
searchInput.addEventListener("input", filterAndSortProducts);
sortSelect.addEventListener("change", filterAndSortProducts);

function filterAndSortProducts() {
  let filtered = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(searchInput.value.toLowerCase()) ||
    p.category.toLowerCase().includes(searchInput.value.toLowerCase())
  );

  if(sortSelect.value==="price-asc") filtered.sort((a,b)=>a.price-b.price);
  if(sortSelect.value==="price-desc") filtered.sort((a,b)=>b.price-a.price);

  renderProducts(filtered);
}

// ---------------- MODAL ----------------
function openProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if(!p) return;
  modal.style.display = 'flex';
  modalImg.src = p.img;
  modalTitle.textContent = p.name;
  modalPrice.textContent = p.price.toFixed(2) + " ج.م";
  modalDesc.textContent = `فئة: ${p.category} | الشركة: ${p.manufacturer}`;
  modalQty.value = 1;
  addToCartModal.onclick = () => addToCart(p.id, Number(modalQty.value));
}

function closeModalFunc() {
  modal.style.display = 'none';
}

closeModal.addEventListener('click', closeModalFunc);
window.addEventListener('click', e => { if(e.target===modal) closeModalFunc(); });
openCartBtn.addEventListener('click', () => cartPanel.classList.toggle('open'));

// ---------------- LOAD PRODUCTS ----------------
async function loadProducts() {
  try {
    const res = await fetch(SHEETY_PRODUCTS);
    const data = await res.json();
    const sheetData = data.sheet2 || [];

    PRODUCTS = sheetData.map((item, index) => ({
      id: item["رقم الصنف"] || index + 1,
      name: item["إسم الصنف"] || "غير معروف",
      category: item["فئه الصنف"] || "",
      manufacturer: item["الشركه المنتجه"] || "",
      price: parseFloat(item["سعر البيع"] || 0),
      img: item.image || "https://via.placeholder.com/300x200?text=Product"
    }));

    filterAndSortProducts();
  } catch(err){
    console.error(err);
    productsGrid.innerHTML = "<p>فشل تحميل المنتجات.</p>";
  }
}

// ---------------- CONTACT FORM ----------------
document.getElementById("contactForm").addEventListener("submit", function(e){
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  if(!name || !email || !message){
    return alert("الرجاء ملء جميع الحقول!");
  }

  const messages = JSON.parse(localStorage.getItem("supportMessages") || "[]");

  messages.push({
    name,
    email,
    message,
    time: new Date().toLocaleString()
  });

  localStorage.setItem("supportMessages", JSON.stringify(messages));

  alert("تم إرسال رسالتك! سيتم الرد عليك قريباً.");
  this.reset();
});

// ---------------- CHECKOUT ----------------
document.getElementById("checkoutBtn").addEventListener("click", async () => {
  const items = Object.values(CART);
  if (!items.length) return alert("السلة فارغة!");

  const currentUser = localStorage.getItem('currentUser') || "ضيف";

  const order = {
    username: currentUser,
    time: new Date().toLocaleString(),
    total: items.reduce((s,i)=>s+i.price*i.qty,0),
    items
  };

  try {
    const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ORDERS}/latest`, {
      headers: {"X-Master-Key": API_KEY}
    });
    const data = await res.json();
    const existingOrders = data.record.orders || [];
    const updatedOrders = [...existingOrders, order];

    const saveRes = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ORDERS}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": API_KEY,
        "X-Bin-Versioning": "false"
      },
      body: JSON.stringify({ orders: updatedOrders })
    });

    if(!saveRes.ok) throw new Error("فشل حفظ الطلب!");
    alert("تم إرسال الطلب بنجاح! سيتم تأكيده من قبل الإدارة.");
    CART = {};
    saveCart();
  } catch(err) {
    console.error(err);
    alert("حدث خطأ أثناء إرسال الطلب!");
  }
});

// ---------------- INIT ----------------
window.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  renderCart();
  addLogoutButton();
});
