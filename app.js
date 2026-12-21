// Pega aquí la URL de tu Web App de Google Apps Script (termina en /exec)
const API_URL = 'https://script.google.com/macros/s/AKfycbxO1f86UClFP-dkRkH5aXQFeyj7ATNAfX8lvzU79hUqVC8mvOOOdqMtUKDWswJEy68Jbg/exec';

const STORAGE_KEYS = {
    CART: 'pandageek_cart_v4',
    CACHE_PRODUCTS: 'pandageek_products_cache_v4',
    CACHE_LOGO: 'pandageek_logo_cache_v4'
};

const STORE_WHATSAPP = '56949297281';

const CATEGORIES = [
    { id: 'all', label: 'Todos', icon: '🎮' },
    { id: 'Variedades de ramen', label: 'Variedades de ramen', icon: '🍜' },
    { id: 'Snacks asiáticos', label: 'Snacks asiáticos', icon: '🍡' },
    { id: 'Bebestibles variados', label: 'Bebestibles variados', icon: '🥤' },
    { id: 'Ingredientes y productos a pedido', label: 'Ingredientes y productos a pedido', icon: '🥢' },
    { id: 'Impresiones 3D', label: 'Impresiones 3D', icon: '🖨️' },
    { id: 'Confección de cosplays', label: 'Confección de cosplays', icon: '👘' }
];

const INITIAL_PRODUCTS = [
    {
        id: 'prod-1',
        name: 'Ramen Samyang Buldak 2x Spicy',
        category: 'Variedades de ramen',
        price: 3200,
        status: 'En stock',
        description: 'Fideos coreanos ultra picantes sabor pollo fuego. Paquete individual de 140g.',
        image: 'https://placehold.co/600x450/d92323/ffffff?text=Ramen+Buldak+2x+Spicy'
    },
    {
        id: 'prod-2',
        name: 'Ramen Nongshim Shin Ramyun Black',
        category: 'Variedades de ramen',
        price: 3500,
        status: 'En stock',
        description: 'Clásico caldo coreano intenso de carne y especias con vegetales deshidratados.',
        image: 'https://placehold.co/600x450/141417/f5b800?text=Shin+Ramyun+Black'
    },
    {
        id: 'prod-3',
        name: 'Pocky Galletas Frutilla / Matcha',
        category: 'Snacks asiáticos',
        price: 2500,
        status: 'En stock',
        description: 'Palitos crujientes bañados en crema japonesa de frutilla o té verde matcha.',
        image: 'https://placehold.co/600x450/ffb7c5/141417?text=Pocky+Japones'
    },
    {
        id: 'prod-4',
        name: 'Mochis Rellenos Surtidos (Caja 6 unid.)',
        category: 'Snacks asiáticos',
        price: 4500,
        status: 'En stock',
        description: 'Suaves pastelitos de arroz glutinoso rellenos de pasta de taro, mango y sésamo.',
        image: 'https://placehold.co/600x450/bce6ff/141417?text=Mochis+Asiaticos'
    },
    {
        id: 'prod-5',
        name: 'Ramune Original & Melón (200ml)',
        category: 'Bebestibles variados',
        price: 2800,
        status: 'En stock',
        description: 'Refresco japonés tradicional con botella de bolita de vidrio. Sabores Melón, Fresa y Original.',
        image: 'https://placehold.co/600x450/38a83c/ffffff?text=Bebida+Ramune'
    },
    {
        id: 'prod-6',
        name: 'Boba Tea En Lata Brown Sugar',
        category: 'Bebestibles variados',
        price: 3000,
        status: 'En stock',
        description: 'Té con leche estilo taiwanés con perlas de tapioca listas para tomar frío.',
        image: 'https://placehold.co/600x450/f5b800/141417?text=Boba+Tea+Lata'
    },
    {
        id: 'prod-7',
        name: 'Pack Tteokbokki + Salsa Gochujang',
        category: 'Ingredientes y productos a pedido',
        price: 8900,
        status: 'A pedido',
        description: 'Pasteles de arroz coreanos (500g) + pasta de ají fermentado Gochujang para preparar en casa.',
        image: 'https://placehold.co/600x450/d92323/ffffff?text=Pack+Tteokbokki'
    },
    {
        id: 'prod-8',
        name: 'Figura / Llavero Articulado Impresión 3D',
        category: 'Impresiones 3D',
        price: 6500,
        status: 'A pedido',
        description: 'Impresión 3D en PLA de alta calidad. Disponible en múltiples colores y personajes geek.',
        image: 'https://placehold.co/600x450/113c8a/ffffff?text=Impresion+3D+Geek'
    },
    {
        id: 'prod-9',
        name: 'Confección de Cosplay / Accesorios a Medida',
        category: 'Confección de cosplays',
        price: 35000,
        status: 'A pedido',
        description: 'Trajes, capas, uniformes anime y accesorios confeccionados a tu medida. Cotiza tu personaje.',
        image: 'https://placehold.co/600x450/bce6ff/141417?text=Confeccion+Cosplay'
    }
];

const OFFICIAL_PANDA_LOGO_SRC = 'image_generation_content/5171817083139570221';

let appState = {
    products: [],
    orders: [],
    cart: [],
    customLogo: '',
    selectedCategory: 'all',
    searchQuery: '',
    stockFilter: 'all',
    isAdminLogged: false,
    adminPass: '',
    tempUploadedPhoto: ''
};

function requireAdmin() {
    if (!appState.isAdminLogged || !appState.adminPass) {
        showToast('Acceso denegado. Inicia sesión como administrador.', 'error');
        return false;
    }
    return true;
}

function setSyncStatus(text, ok = true) {
    const el = document.getElementById('sync-status');
    if (!el) return;
    el.textContent = text;
    el.className = ok
        ? 'text-[10px] font-bold px-2.5 py-1 rounded-full bg-panda-green/15 border border-panda-green text-panda-dark'
        : 'text-[10px] font-bold px-2.5 py-1 rounded-full bg-panda-yellow/40 border border-panda-dark text-panda-dark';
}

async function apiGet(params = {}) {
    if (!API_URL) return null;
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`${API_URL}${qs ? '?' + qs : ''}`, { method: 'GET' });
    return await res.json();
}

async function apiPost(payload) {
    if (!API_URL) return { ok: false, error: 'Falta configurar API_URL en app.js' };
    const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
    });
    return await res.json();
}

async function initApp() {
    try {
        const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
        appState.cart = savedCart ? JSON.parse(savedCart) : [];
        const cachedProds = localStorage.getItem(STORAGE_KEYS.CACHE_PRODUCTS);
        appState.products = cachedProds ? JSON.parse(cachedProds) : [...INITIAL_PRODUCTS];
        appState.customLogo = localStorage.getItem(STORAGE_KEYS.CACHE_LOGO) || '';
    } catch {
        appState.products = [...INITIAL_PRODUCTS];
    }

    renderMascotSlots();
    renderCategoryTabs();
    renderCatalog();
    updateCartUI();
    setDefaultDeliveryDate();
    if (window.lucide) lucide.createIcons();

    if (API_URL) {
        await loadPublicFromCloud();
    } else {
        setSyncStatus('Modo local (sin API_URL)', false);
    }
}

async function loadPublicFromCloud() {
    try {
        setSyncStatus('Sincronizando...', false);
        const data = await apiGet({ action: 'public' });
        if (data && data.ok) {
            appState.products = Array.isArray(data.products) && data.products.length > 0 ? data.products : [];
            appState.customLogo = data.customLogo || '';
            localStorage.setItem(STORAGE_KEYS.CACHE_PRODUCTS, JSON.stringify(appState.products));
            localStorage.setItem(STORAGE_KEYS.CACHE_LOGO, appState.customLogo);
            renderMascotSlots();
            renderCatalog();
            setSyncStatus('☁️ En línea', true);
        } else {
            setSyncStatus('Error de nube', false);
        }
    } catch {
        setSyncStatus('Sin conexión (caché)', false);
    }
}

function persistCart() {
    try {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(appState.cart));
    } catch (e) {
        console.error(e);
    }
}

function renderMascotSlots() {
    const slots = [
        document.getElementById('header-mascot-slot'),
        document.getElementById('hero-mascot-slot'),
        document.getElementById('footer-mascot-slot'),
        document.getElementById('admin-logo-preview')
    ];

    const src = appState.customLogo || OFFICIAL_PANDA_LOGO_SRC;
    const markup = `<img src="${src}" alt="Logo PANDA-GEEK" class="w-full h-full max-w-full max-h-full object-cover pixel-crisp">`;

    slots.forEach(slot => {
        if (slot) slot.innerHTML = markup;
    });
}

function renderCategoryTabs() {
    const container = document.getElementById('category-tabs');
    if (!container) return;

    container.innerHTML = CATEGORIES.map(cat => {
        const isActive = appState.selectedCategory === cat.id;
        const activeClasses = isActive
            ? 'bg-panda-red text-white shadow-retro-sm'
            : 'bg-panda-skyLight/70 hover:bg-panda-sky text-panda-dark';

        return `
            <button type="button" onclick="selectCategory('${cat.id}')"
                    class="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl retro-border-thin font-extrabold text-xs transition ${activeClasses}">
                <span>${cat.icon}</span>
                <span>${cat.label}</span>
            </button>
        `;
    }).join('');
}

window.selectCategory = (catId) => {
    appState.selectedCategory = catId;
    const catObj = CATEGORIES.find(c => c.id === catId);
    document.getElementById('current-category-title').textContent = catId === 'all' ? 'Todos los Productos' : catObj.label;
    renderCategoryTabs();
    renderCatalog();
};

window.handleSearch = (query) => {
    appState.searchQuery = query.toLowerCase().trim();
    renderCatalog();
};

window.handleStockFilter = (status) => {
    appState.stockFilter = status;
    renderCatalog();
};

window.resetFilters = () => {
    appState.selectedCategory = 'all';
    appState.searchQuery = '';
    appState.stockFilter = 'all';
    document.getElementById('search-input').value = '';
    document.getElementById('stock-filter').value = 'all';
    document.getElementById('current-category-title').textContent = 'Todos los Productos';
    renderCategoryTabs();
    renderCatalog();
};

function formatCLP(amount) {
    return '$' + Number(amount || 0).toLocaleString('es-CL');
}

function renderCatalog() {
    const grid = document.getElementById('products-grid');
    const empty = document.getElementById('empty-state');
    const countLabel = document.getElementById('products-count');

    const filtered = appState.products.filter(p => {
        const matchCat = appState.selectedCategory === 'all' || p.category === appState.selectedCategory;
        const matchStock = appState.stockFilter === 'all' || p.status === appState.stockFilter;
        const matchQuery = !appState.searchQuery ||
            String(p.name || '').toLowerCase().includes(appState.searchQuery) ||
            String(p.description || '').toLowerCase().includes(appState.searchQuery) ||
            String(p.category || '').toLowerCase().includes(appState.searchQuery);
        return matchCat && matchStock && matchQuery;
    });

    countLabel.textContent = `${filtered.length} ${filtered.length === 1 ? 'producto' : 'productos'}`;

    if (filtered.length === 0) {
        grid.classList.add('hidden');
        empty.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
        return;
    }

    empty.classList.add('hidden');
    grid.classList.remove('hidden');

    grid.innerHTML = filtered.map(prod => {
        const isStock = prod.status === 'En stock';
        const statusBadge = isStock ? 'bg-panda-green text-white' : 'bg-panda-yellow text-panda-dark';
        const fallbackImg = `https://placehold.co/600x450/bce6ff/141417?text=${encodeURIComponent(prod.name)}`;

        return `
            <article class="bg-white rounded-2xl retro-border shadow-retro overflow-hidden flex flex-col justify-between transition hover:-translate-y-1">
                <div>
                    <div class="relative aspect-[4/3] bg-panda-skyLight border-b-2 border-panda-dark overflow-hidden">
                        <img src="${prod.image || fallbackImg}" alt="${prod.name}"
                             onerror="this.src='${fallbackImg}'"
                             class="w-full h-full object-cover">
                        <span class="absolute top-2.5 left-2.5 ${statusBadge} font-extrabold text-[10px] px-2.5 py-1 rounded-lg border-2 border-panda-dark shadow-retro-sm uppercase">
                            ${prod.status}
                        </span>
                    </div>

                    <div class="p-4 space-y-1.5">
                        <span class="inline-block text-[10px] font-extrabold uppercase tracking-wider text-panda-glasses bg-panda-sky/60 px-2 py-0.5 rounded">
                            ${prod.category}
                        </span>
                        <h3 class="font-extrabold text-base text-panda-dark leading-snug line-clamp-2">
                            ${prod.name}
                        </h3>
                        <p class="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                            ${prod.description}
                        </p>
                    </div>
                </div>

                <div class="px-4 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-zinc-100 mt-2">
                    <div>
                        <span class="text-[10px] font-bold text-zinc-400 uppercase block">Precio</span>
                        <span class="font-extrabold text-lg text-panda-red">${formatCLP(prod.price)}</span>
                    </div>
                    <button type="button" onclick="addToCart('${prod.id}')"
                            class="inline-flex items-center gap-1.5 bg-panda-yellow hover:bg-panda-yellowDark text-panda-dark font-extrabold text-xs px-3.5 py-2.5 rounded-xl retro-btn shrink-0">
                        <i data-lucide="plus" class="w-4 h-4"></i>
                        <span>Agregar</span>
                    </button>
                </div>
            </article>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

// Carrito
window.toggleCart = (open) => {
    const overlay = document.getElementById('cart-overlay');
    const drawer = document.getElementById('cart-drawer');
    if (open) {
        overlay.classList.remove('hidden');
        drawer.classList.remove('translate-x-full');
    } else {
        overlay.classList.add('hidden');
        drawer.classList.add('translate-x-full');
    }
};

window.addToCart = (productId) => {
    const product = appState.products.find(p => p.id === productId);
    if (!product) return;

    const existing = appState.cart.find(item => item.id === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        appState.cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 });
    }

    persistCart();
    updateCartUI();
    showToast(`"${product.name}" agregado al pedido`);
};

window.updateCartQty = (productId, delta) => {
    const idx = appState.cart.findIndex(item => item.id === productId);
    if (idx === -1) return;

    appState.cart[idx].qty += delta;
    if (appState.cart[idx].qty <= 0) appState.cart.splice(idx, 1);

    persistCart();
    updateCartUI();
};

function updateCartUI() {
    const badge = document.getElementById('cart-badge');
    const container = document.getElementById('cart-items-container');
    const checkoutForm = document.getElementById('checkout-form');
    const successView = document.getElementById('order-success-view');

    const totalItems = appState.cart.reduce((acc, item) => acc + item.qty, 0);
    badge.textContent = totalItems;

    if (!successView.classList.contains('hidden') && totalItems === 0) return;
    successView.classList.add('hidden');

    if (appState.cart.length === 0) {
        checkoutForm.classList.add('hidden');
        container.innerHTML = `
            <div class="text-center py-10 space-y-3 bg-panda-skyLight/40 rounded-2xl retro-border-thin p-5">
                <div class="w-12 h-12 bg-white rounded-xl retro-border-thin mx-auto flex items-center justify-center">
                    <i data-lucide="shopping-cart" class="w-6 h-6 text-zinc-400"></i>
                </div>
                <h3 class="font-extrabold text-sm text-panda-dark">Tu pedido está vacío</h3>
                <p class="text-xs text-zinc-500">Agrega ramen, snacks, impresiones 3D o cosplays desde el catálogo para agendar.</p>
            </div>
        `;
        if (window.lucide) lucide.createIcons();
        return;
    }

    checkoutForm.classList.remove('hidden');

    let subtotal = 0;
    container.innerHTML = appState.cart.map(item => {
        const itemTotal = item.price * item.qty;
        subtotal += itemTotal;
        const fallback = `https://placehold.co/100x100/bce6ff/141417?text=Geek`;

        return `
            <div class="flex items-center gap-3 bg-white p-2.5 rounded-xl retro-border-thin shadow-retro-sm">
                <img src="${item.image || fallback}" onerror="this.src='${fallback}'" class="w-12 h-12 rounded-lg object-cover border border-panda-dark shrink-0">
                <div class="flex-1 min-w-0">
                    <h4 class="font-extrabold text-xs sm:text-sm text-panda-dark truncate">${item.name}</h4>
                    <span class="text-xs font-bold text-panda-red">${formatCLP(itemTotal)}</span>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="updateCartQty('${item.id}', -1)" class="w-7 h-7 rounded-lg bg-zinc-100 hover:bg-zinc-200 border border-panda-dark font-extrabold text-xs">-</button>
                    <span class="w-5 text-center font-extrabold text-xs">${item.qty}</span>
                    <button type="button" onclick="updateCartQty('${item.id}', 1)" class="w-7 h-7 rounded-lg bg-panda-yellow hover:bg-panda-yellowDark border border-panda-dark font-extrabold text-xs">+</button>
                </div>
            </div>
        `;
    }).join('');

    document.getElementById('cart-subtotal').textContent = formatCLP(subtotal);
    document.getElementById('cart-total').textContent = formatCLP(subtotal);
    if (window.lucide) lucide.createIcons();
}

window.toggleAddressField = (isDelivery) => {
    const wrapper = document.getElementById('address-field-wrapper');
    const input = document.getElementById('order-address');
    if (isDelivery) {
        wrapper.classList.remove('hidden');
        input.required = true;
    } else {
        wrapper.classList.add('hidden');
        input.required = false;
    }
};

function setDefaultDeliveryDate() {
    const dateInput = document.getElementById('order-date');
    if (!dateInput) return;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    dateInput.value = `${yyyy}-${mm}-${dd}`;
    dateInput.min = `${yyyy}-${mm}-${dd}`;
}

window.submitOrder = async (e) => {
    e.preventDefault();
    if (appState.cart.length === 0) return;

    const customerName = document.getElementById('order-name').value.trim();
    const customerPhone = document.getElementById('order-phone').value.trim();
    const deliveryType = document.querySelector('input[name="deliveryType"]:checked').value;
    const address = deliveryType === 'Delivery' ? document.getElementById('order-address').value.trim() : 'Retiro / Coordinar por interno';
    const date = document.getElementById('order-date').value;
    const timeRange = document.getElementById('order-time').value;
    const notes = document.getElementById('order-notes').value.trim();
    const total = appState.cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

    const newOrder = {
        id: 'ORD-' + Date.now().toString().slice(-6),
        customerName, customerPhone, deliveryType, address, date, timeRange, notes,
        items: [...appState.cart],
        total,
        status: 'Pendiente',
        createdAt: new Date().toLocaleString('es-CL')
    };

    if (API_URL) {
        await apiPost({ action: 'createOrder', order: newOrder });
    }

    const itemsLines = newOrder.items.map(i => `• ${i.qty}x ${i.name} (${formatCLP(i.price * i.qty)})`).join('\n');
    const waMessage = [
        `🐼 *NUEVO PEDIDO AGENDADO - PANDA-GEEK* 🎮`,
        `----------------------------------`,
        `👤 *Cliente:* ${customerName}`,
        `📱 *Teléfono:* ${customerPhone}`,
        `🛵 *Modalidad:* ${deliveryType}`,
        deliveryType === 'Delivery' ? `📍 *Dirección/Comuna:* ${address}` : null,
        `📅 *Fecha:* ${date}`,
        `⏰ *Horario:* ${timeRange}`,
        notes ? `📝 *Notas:* ${notes}` : null,
        `----------------------------------`,
        `🛒 *Detalle del Pedido:*`,
        itemsLines,
        `----------------------------------`,
        `💰 *Total Estimado:* ${formatCLP(total)}`
    ].filter(Boolean).join('\n');

    document.getElementById('whatsapp-preview-text').textContent = waMessage;
    document.getElementById('whatsapp-direct-link').href = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(waMessage)}`;

    appState.cart = [];
    persistCart();
    document.getElementById('cart-badge').textContent = '0';
    document.getElementById('cart-items-container').innerHTML = '';
    document.getElementById('checkout-form').classList.add('hidden');
    document.getElementById('order-success-view').classList.remove('hidden');

    showToast('¡Pedido registrado! Listo para enviar a WhatsApp');
    if (window.lucide) lucide.createIcons();
};

window.resetAfterOrder = () => {
    document.getElementById('order-success-view').classList.add('hidden');
    document.getElementById('checkout-form').reset();
    setDefaultDeliveryDate();
    toggleAddressField(true);
    updateCartUI();
    toggleCart(false);
};

// Admin
window.openAdminModal = () => {
    document.getElementById('admin-modal').classList.remove('hidden');
    if (appState.isAdminLogged) {
        showAdminDashboard();
    } else {
        document.getElementById('admin-login-view').classList.remove('hidden');
        document.getElementById('admin-dashboard-view').classList.add('hidden');
    }
    if (window.lucide) lucide.createIcons();
};

window.closeAdminModal = () => {
    document.getElementById('admin-modal').classList.add('hidden');
};

window.handleAdminLogin = async (e) => {
    e.preventDefault();
    const passInput = document.getElementById('admin-password-input').value.trim();
    const errorMsg = document.getElementById('admin-login-error');
    const btn = document.getElementById('admin-login-btn');

    if (!API_URL) {
        showToast('Configura primero API_URL en app.js', 'error');
        return;
    }

    btn.disabled = true;
    btn.textContent = 'Verificando...';
    try {
        const res = await apiGet({ action: 'admin', pass: passInput });
        if (res && res.ok) {
            appState.isAdminLogged = true;
            appState.adminPass = passInput;
            appState.products = res.products || [];
            appState.orders = res.orders || [];
            appState.customLogo = res.customLogo || '';
            localStorage.setItem(STORAGE_KEYS.CACHE_PRODUCTS, JSON.stringify(appState.products));
            localStorage.setItem(STORAGE_KEYS.CACHE_LOGO, appState.customLogo);
            errorMsg.classList.add('hidden');
            document.getElementById('admin-password-input').value = '';
            showAdminDashboard();
            showToast('Sesión iniciada y datos sincronizados');
        } else {
            errorMsg.classList.remove('hidden');
        }
    } catch {
        showToast('Error conectando con Google Apps Script', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Ingresar al Panel';
    }
};

window.logoutAdmin = () => {
    appState.isAdminLogged = false;
    appState.adminPass = '';
    appState.orders = [];
    closeAdminModal();
    showToast('Sesión de administrador cerrada');
};

function showAdminDashboard() {
    document.getElementById('admin-login-view').classList.add('hidden');
    document.getElementById('admin-dashboard-view').classList.remove('hidden');
    renderAdminProducts();
    renderAdminOrders();
    renderMascotSlots();
    if (window.lucide) lucide.createIcons();
}

window.switchAdminTab = (tabName) => {
    const tabs = ['products', 'orders', 'brand'];
    tabs.forEach(t => {
        const panel = document.getElementById(`admin-tab-${t}`);
        const btn = document.getElementById(`tab-btn-${t}`);
        if (t === tabName) {
            panel.classList.remove('hidden');
            btn.className = 'shrink-0 px-3 py-2 rounded-t-xl font-extrabold text-xs border-t-2 border-x-2 border-panda-dark bg-white text-panda-dark -mb-[2px]';
        } else {
            panel.classList.add('hidden');
            btn.className = 'shrink-0 px-3 py-2 rounded-t-xl font-extrabold text-xs border-t-2 border-x-2 border-transparent text-zinc-600 hover:text-panda-dark';
        }
    });
    if (window.lucide) lucide.createIcons();
};

window.handleProductImageUpload = (event) => {
    if (!requireAdmin()) return;
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 420;
            const scale = Math.min(1, MAX_WIDTH / img.width);
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            // Se comprime para que quepa holgadamente en una celda de Google Sheets
            const compressed = canvas.toDataURL('image/jpeg', 0.65);
            appState.tempUploadedPhoto = compressed;

            const preview = document.getElementById('image-preview');
            preview.src = compressed;
            preview.classList.remove('hidden');
            document.getElementById('image-placeholder').classList.add('hidden');
            document.getElementById('clear-image-btn').classList.remove('hidden');
            document.getElementById('prod-image-url').value = '';
            showToast('Foto lista para guardar');
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
};

window.handleProductImageUrlInput = (url) => {
    const preview = document.getElementById('image-preview');
    const placeholder = document.getElementById('image-placeholder');
    const clearBtn = document.getElementById('clear-image-btn');
    const trimmed = url.trim();

    if (trimmed) {
        appState.tempUploadedPhoto = '';
        preview.src = trimmed;
        preview.classList.remove('hidden');
        placeholder.classList.add('hidden');
        clearBtn.classList.remove('hidden');
    } else if (!appState.tempUploadedPhoto) {
        preview.src = '';
        preview.classList.add('hidden');
        placeholder.classList.remove('hidden');
        clearBtn.classList.add('hidden');
    }
};

window.clearProductImage = () => {
    appState.tempUploadedPhoto = '';
    const fileInput = document.getElementById('prod-image-file');
    const urlInput = document.getElementById('prod-image-url');
    const preview = document.getElementById('image-preview');
    if (fileInput) fileInput.value = '';
    if (urlInput) urlInput.value = '';
    if (preview) {
        preview.src = '';
        preview.classList.add('hidden');
    }
    document.getElementById('image-placeholder')?.classList.remove('hidden');
    document.getElementById('clear-image-btn')?.classList.add('hidden');
};

window.saveProduct = async (e) => {
    e.preventDefault();
    if (!requireAdmin()) return;

    const editId = document.getElementById('edit-product-id').value;
    const name = document.getElementById('prod-name').value.trim();
    const category = document.getElementById('prod-category').value;
    const price = Math.max(0, Number(document.getElementById('prod-price').value));
    const status = document.getElementById('prod-status').value;
    const description = document.getElementById('prod-desc').value.trim();
    const urlVal = document.getElementById('prod-image-url').value.trim();
    const finalImg = appState.tempUploadedPhoto || urlVal || `https://placehold.co/600x450/bce6ff/141417?text=${encodeURIComponent(name)}`;

    const product = {
        id: editId || ('prod-' + Date.now()),
        name, category, price, status, description, image: finalImg
    };

    const btn = document.getElementById('save-product-btn');
    btn.disabled = true;
    const res = await apiPost({ action: 'saveProduct', pass: appState.adminPass, product });
    btn.disabled = false;

    if (!res.ok) {
        showToast(res.error || 'Error guardando en la nube', 'error');
        return;
    }

    if (editId) {
        const idx = appState.products.findIndex(p => p.id === editId);
        if (idx !== -1) appState.products[idx] = product;
        showToast('Producto actualizado en todos los dispositivos');
    } else {
        appState.products.unshift(product);
        showToast('¡Producto publicado en todos los dispositivos!');
    }

    localStorage.setItem(STORAGE_KEYS.CACHE_PRODUCTS, JSON.stringify(appState.products));
    resetProductForm();
    renderCatalog();
    renderAdminProducts();
};

window.editProduct = (id) => {
    if (!requireAdmin()) return;
    const prod = appState.products.find(p => p.id === id);
    if (!prod) return;

    switchAdminTab('products');
    document.getElementById('edit-product-id').value = prod.id;
    document.getElementById('prod-name').value = prod.name;
    document.getElementById('prod-category').value = prod.category;
    document.getElementById('prod-price').value = prod.price;
    document.getElementById('prod-status').value = prod.status;
    document.getElementById('prod-desc').value = prod.description;

    const preview = document.getElementById('image-preview');
    if (prod.image && prod.image.startsWith('data:image')) {
        appState.tempUploadedPhoto = prod.image;
        document.getElementById('prod-image-url').value = '';
    } else {
        appState.tempUploadedPhoto = '';
        document.getElementById('prod-image-url').value = prod.image || '';
    }

    if (prod.image) {
        preview.src = prod.image;
        preview.classList.remove('hidden');
        document.getElementById('image-placeholder').classList.add('hidden');
        document.getElementById('clear-image-btn').classList.remove('hidden');
    }

    document.getElementById('product-form-title').innerHTML = `<i data-lucide="pencil" class="w-4 h-4 text-panda-red"></i> Editando Producto`;
    document.getElementById('save-product-btn-text').textContent = 'Actualizar Producto';
    document.getElementById('cancel-edit-btn').classList.remove('hidden');
    document.getElementById('product-form-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.lucide) lucide.createIcons();
};

window.toggleProductStock = async (id) => {
    if (!requireAdmin()) return;
    const prod = appState.products.find(p => p.id === id);
    if (!prod) return;

    const updated = { ...prod, status: prod.status === 'En stock' ? 'A pedido' : 'En stock' };
    const res = await apiPost({ action: 'saveProduct', pass: appState.adminPass, product: updated });
    if (!res.ok) {
        showToast(res.error || 'Error actualizando stock', 'error');
        return;
    }

    prod.status = updated.status;
    localStorage.setItem(STORAGE_KEYS.CACHE_PRODUCTS, JSON.stringify(appState.products));
    renderCatalog();
    renderAdminProducts();
    showToast(`"${prod.name}" marcado como ${prod.status}`);
};

window.resetProductForm = () => {
    document.getElementById('product-form').reset();
    document.getElementById('edit-product-id').value = '';
    clearProductImage();
    document.getElementById('product-form-title').innerHTML = `<i data-lucide="plus-circle" class="w-4 h-4 text-panda-red"></i> Agregar Producto`;
    document.getElementById('save-product-btn-text').textContent = 'Guardar en el Catálogo';
    document.getElementById('cancel-edit-btn').classList.add('hidden');
    if (window.lucide) lucide.createIcons();
};

window.deleteProduct = async (id) => {
    if (!requireAdmin()) return;
    const res = await apiPost({ action: 'deleteProduct', pass: appState.adminPass, id });
    if (!res.ok) {
        showToast(res.error || 'Error eliminando producto', 'error');
        return;
    }

    appState.products = appState.products.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.CACHE_PRODUCTS, JSON.stringify(appState.products));
    renderCatalog();
    renderAdminProducts();
    showToast('Producto eliminado en todos los dispositivos');
};

window.exportCatalogJSON = () => {
    if (!requireAdmin()) return;
    const blob = new Blob([JSON.stringify({ products: appState.products, customLogo: appState.customLogo }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `panda-geek-catalogo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo JSON descargado');
};

window.importCatalogJSON = (event) => {
    if (!requireAdmin()) return;
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
        try {
            const parsed = JSON.parse(ev.target.result);
            const list = Array.isArray(parsed) ? parsed : parsed.products;
            if (!Array.isArray(list)) {
                showToast('Archivo JSON inválido', 'error');
                return;
            }
            const res = await apiPost({ action: 'replaceProducts', pass: appState.adminPass, products: list });
            if (!res.ok) {
                showToast(res.error || 'Error subiendo catálogo', 'error');
                return;
            }
            appState.products = list;
            localStorage.setItem(STORAGE_KEYS.CACHE_PRODUCTS, JSON.stringify(appState.products));
            renderCatalog();
            renderAdminProducts();
            showToast(`Catálogo sincronizado (${list.length} productos)`);
        } catch {
            showToast('No se pudo leer el archivo JSON', 'error');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
};

function renderAdminProducts() {
    const list = document.getElementById('admin-products-list');
    const countBadge = document.getElementById('admin-prod-count');
    if (!list) return;

    countBadge.textContent = appState.products.length;
    if (appState.products.length === 0) {
        list.innerHTML = `<p class="text-xs text-zinc-500 text-center py-6">No hay productos registrados.</p>`;
        return;
    }

    list.innerHTML = appState.products.map(prod => {
        const fallback = `https://placehold.co/100x100/bce6ff/141417?text=Geek`;
        return `
            <div class="flex items-center gap-3 bg-white p-2.5 rounded-xl retro-border-thin shadow-retro-sm">
                <img src="${prod.image || fallback}" onerror="this.src='${fallback}'" class="w-14 h-14 rounded-lg object-cover border border-panda-dark shrink-0">
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="text-[10px] font-extrabold px-2 py-0.5 rounded bg-panda-sky text-panda-dark truncate max-w-[160px]">${prod.category}</span>
                        <button type="button" onclick="toggleProductStock('${prod.id}')"
                                class="text-[10px] font-bold underline cursor-pointer ${prod.status === 'En stock' ? 'text-panda-green' : 'text-amber-600'}">
                            ${prod.status}
                        </button>
                    </div>
                    <h4 class="font-extrabold text-xs sm:text-sm text-panda-dark truncate mt-0.5">${prod.name}</h4>
                    <span class="font-bold text-xs text-panda-red">${formatCLP(prod.price)}</span>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" onclick="editProduct('${prod.id}')" class="p-2 bg-panda-yellow hover:bg-panda-yellowDark rounded-lg border border-panda-dark" title="Editar">
                        <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                    </button>
                    <button type="button" onclick="deleteProduct('${prod.id}')" class="p-2 bg-red-100 hover:bg-panda-red hover:text-white text-panda-red rounded-lg border border-panda-dark transition" title="Eliminar">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

// Pedidos Admin
window.updateOrderStatus = async (orderId, newStatus) => {
    if (!requireAdmin()) return;
    const res = await apiPost({ action: 'updateOrderStatus', pass: appState.adminPass, id: orderId, status: newStatus });
    if (!res.ok) {
        showToast(res.error || 'Error actualizando pedido', 'error');
        return;
    }
    const order = appState.orders.find(o => o.id === orderId);
    if (order) order.status = newStatus;
    renderAdminOrders();
    showToast(`Estado actualizado a "${newStatus}"`);
};

window.deleteOrder = async (orderId) => {
    if (!requireAdmin()) return;
    const res = await apiPost({ action: 'deleteOrder', pass: appState.adminPass, id: orderId });
    if (!res.ok) {
        showToast(res.error || 'Error eliminando pedido', 'error');
        return;
    }
    appState.orders = appState.orders.filter(o => o.id !== orderId);
    renderAdminOrders();
    showToast('Pedido eliminado');
};

function renderAdminOrders() {
    const list = document.getElementById('admin-orders-list');
    const countBadge = document.getElementById('admin-orders-count');
    if (!list) return;

    countBadge.textContent = appState.orders.length;
    if (appState.orders.length === 0) {
        list.innerHTML = `
            <div class="col-span-full bg-zinc-50 rounded-2xl retro-border-thin p-8 text-center space-y-2">
                <i data-lucide="calendar-off" class="w-9 h-9 text-zinc-400 mx-auto"></i>
                <h4 class="font-extrabold text-sm text-panda-dark">Aún no hay pedidos agendados</h4>
                <p class="text-xs text-zinc-500">Los pedidos que los clientes envíen aparecerán aquí.</p>
            </div>
        `;
        if (window.lucide) lucide.createIcons();
        return;
    }

    list.innerHTML = appState.orders.map(order => {
        const statusBadge = {
            'Pendiente': 'bg-panda-yellow text-panda-dark',
            'Confirmado': 'bg-panda-sky text-panda-dark',
            'Entregado': 'bg-panda-green text-white'
        }[order.status] || 'bg-zinc-200 text-panda-dark';
        const cleanPhone = String(order.customerPhone || '').replace(/\D/g, '');

        return `
            <div class="bg-white p-4 rounded-2xl retro-border-thin shadow-retro-sm flex flex-col justify-between space-y-3">
                <div class="space-y-2">
                    <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                            <span class="inline-block ${statusBadge} font-extrabold text-[10px] px-2 py-0.5 rounded border border-panda-dark uppercase">${order.status}</span>
                            <h4 class="font-extrabold text-sm sm:text-base text-panda-dark truncate mt-1">${order.customerName}</h4>
                            <p class="text-xs font-bold text-zinc-600">📱 ${order.customerPhone}</p>
                        </div>
                        <span class="font-extrabold text-sm sm:text-base text-panda-red shrink-0">${formatCLP(order.total)}</span>
                    </div>

                    <div class="bg-panda-skyLight/60 p-2.5 rounded-xl text-xs space-y-1 border border-zinc-200">
                        <p><strong>Modalidad:</strong> ${order.deliveryType}</p>
                        <p><strong>Dirección:</strong> ${order.address}</p>
                        <p><strong>Agenda:</strong> ${order.date} (${order.timeRange})</p>
                        ${order.notes ? `<p class="text-panda-redDark"><strong>Notas:</strong> ${order.notes}</p>` : ''}
                    </div>

                    <div>
                        <span class="text-[10px] font-extrabold uppercase text-zinc-400">Productos:</span>
                        <ul class="text-xs space-y-0.5 mt-0.5">
                            ${(order.items || []).map(i => `<li class="flex justify-between gap-2"><span class="truncate">• ${i.qty}x ${i.name}</span><span class="font-bold shrink-0">${formatCLP(i.price * i.qty)}</span></li>`).join('')}
                        </ul>
                    </div>
                </div>

                <div class="pt-2 border-t border-zinc-200 flex items-center justify-between gap-2 flex-wrap">
                    <select onchange="updateOrderStatus('${order.id}', this.value)"
                            class="px-2.5 py-1.5 rounded-lg border border-panda-dark text-xs font-bold bg-zinc-50">
                        <option value="Pendiente" ${order.status === 'Pendiente' ? 'selected' : ''}>🟡 Pendiente</option>
                        <option value="Confirmado" ${order.status === 'Confirmado' ? 'selected' : ''}>🔵 Confirmado</option>
                        <option value="Entregado" ${order.status === 'Entregado' ? 'selected' : ''}>🟢 Entregado</option>
                    </select>

                    <div class="flex items-center gap-1.5">
                        ${cleanPhone ? `
                            <a href="https://wa.me/${cleanPhone}?text=${encodeURIComponent(`¡Hola ${order.customerName}! Te escribimos de PANDA-GEEK para confirmar tu pedido agendado para el ${order.date}.`)}"
                               target="_blank" rel="noopener noreferrer"
                               class="px-2.5 py-1.5 bg-panda-green text-white font-bold text-xs rounded-lg border border-panda-dark inline-flex items-center gap-1">
                                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                                <span>WhatsApp</span>
                            </a>
                        ` : ''}
                        <button type="button" onclick="deleteOrder('${order.id}')" class="p-1.5 bg-red-100 text-panda-red hover:bg-panda-red hover:text-white rounded-lg border border-panda-dark transition">
                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

// Logo
window.handleCustomLogoUpload = (event) => {
    if (!requireAdmin()) return;
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = async () => {
            const maxDim = 260;
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);

            const cleanPng = canvas.toDataURL('image/png');
            const res = await apiPost({ action: 'saveLogo', pass: appState.adminPass, customLogo: cleanPng });
            if (!res.ok) {
                showToast(res.error || 'Error guardando logo', 'error');
                return;
            }
            appState.customLogo = cleanPng;
            localStorage.setItem(STORAGE_KEYS.CACHE_LOGO, cleanPng);
            renderMascotSlots();
            showToast('Logo actualizado en todos los dispositivos');
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
};

window.restoreOfficial8BitLogo = async () => {
    if (!requireAdmin()) return;
    const res = await apiPost({ action: 'saveLogo', pass: appState.adminPass, customLogo: '' });
    if (!res.ok) {
        showToast(res.error || 'Error restaurando logo', 'error');
        return;
    }
    appState.customLogo = '';
    localStorage.removeItem(STORAGE_KEYS.CACHE_LOGO);
    renderMascotSlots();
    showToast('Logo oficial restaurado');
};

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const bgClass = type === 'error' ? 'bg-panda-red text-white' : 'bg-panda-dark text-white';
    const toast = document.createElement('div');
    toast.className = `${bgClass} px-4 py-3 rounded-xl retro-border-thin shadow-retro text-xs font-bold flex items-center gap-2 transition-all duration-300`;
    toast.innerHTML = `<span class="w-2 h-2 rounded-full bg-panda-yellow shrink-0"></span><span>${message}</span>`;

    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        setTimeout(() => toast.remove(), 300);
    }, 2800);
}

window.addEventListener('DOMContentLoaded', initApp);
