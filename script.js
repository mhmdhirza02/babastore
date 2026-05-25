// Data
const products = [
    { id: 'g1', title: '36 Diamonds', price: 6000, category: 'game', icon: 'ph-diamond' },
    { id: 'g2', title: '70 Diamonds', price: 12000, category: 'game', icon: 'ph-diamond' },
    { id: 'g3', title: '140 Diamonds', price: 24000, category: 'game', icon: 'ph-diamond' },
    { id: 'g4', title: '210 Diamonds', price: 36000, category: 'game', icon: 'ph-diamond' },
    { id: 'g5', title: '500 Diamonds', price: 85000, category: 'game', icon: 'ph-diamond' },
    { id: 'g6', title: '720 Diamonds', price: 120000, category: 'game', icon: 'ph-diamond' },
    { id: 'g7', title: '1000 Diamonds', price: 165000, category: 'game', icon: 'ph-diamond' },
    { id: 'g8', title: '1440 Diamonds', price: 240000, category: 'game', icon: 'ph-diamond' },
    
    { id: 'a1', title: 'Netflix 1 Bulan (Sharing)', price: 35000, category: 'app', icon: 'ph-television' },
    { id: 'a2', title: 'Netflix 1 Bulan (Private)', price: 120000, category: 'app', icon: 'ph-television' },
    { id: 'a3', title: 'Spotify Premium 1 Bulan', price: 25000, category: 'app', icon: 'ph-headphones' },
    { id: 'a4', title: 'YouTube Premium 1 Bulan', price: 20000, category: 'app', icon: 'ph-youtube-logo' },
    { id: 'a5', title: 'Canva Pro 1 Tahun', price: 50000, category: 'app', icon: 'ph-paint-brush-broad' },
    { id: 'a6', title: 'Vidio Premier 1 Bulan', price: 30000, category: 'app', icon: 'ph-video-camera' }
];

let cart = [];

// Format Rupiah
const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
};

// Render Products
const renderProducts = () => {
    const gameGrid = document.getElementById('gameGrid');
    const appGrid = document.getElementById('appGrid');
    
    gameGrid.innerHTML = '';
    appGrid.innerHTML = '';

    products.forEach(product => {
        const productEl = document.createElement('div');
        productEl.className = 'product-card';
        productEl.innerHTML = `
            <div>
                <i class="ph ${product.icon} product-icon"></i>
                <h3 class="product-title">${product.title}</h3>
            </div>
            <div>
                <p class="product-price">${formatRupiah(product.price)}</p>
                <button class="btn-add" onclick="addToCart('${product.id}')">Tambah ke Keranjang</button>
            </div>
        `;
        
        if(product.category === 'game') {
            gameGrid.appendChild(productEl);
        } else {
            appGrid.appendChild(productEl);
        }
    });
};

let pendingProductId = null;

// Cart Functions
const addToCart = (id) => {
    const product = products.find(p => p.id === id);
    
    if (product.category === 'game') {
        pendingProductId = id;
        document.getElementById('gameSelectOverlay').classList.add('active');
        return;
    }
    
    processAddToCart(product);
};

const processAddToCart = (product, gameName = null) => {
    let finalId = product.id;
    let finalTitle = product.title;
    
    if (gameName) {
        finalId = `${product.id}-${gameName.replace(/\s+/g, '-').toLowerCase()}`;
        finalTitle = `${gameName} - ${product.title}`;
    }

    const existingItem = cart.find(item => item.id === finalId);
    
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...product, id: finalId, title: finalTitle, qty: 1 });
    }
    
    updateCartUI();
    
    // Feedback animation
    const cartBtn = document.getElementById('cartBtn');
    cartBtn.style.transform = 'scale(1.3)';
    setTimeout(() => cartBtn.style.transform = 'scale(1)', 200);
};

// Made globally available for onclick
window.addToCart = addToCart;

const updateQty = (id, change) => {
    const item = cart.find(i => i.id === id);
    if(item) {
        item.qty += change;
        if(item.qty <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        updateCartUI();
    }
};

window.updateQty = updateQty;

const updateCartUI = () => {
    const cartItemsEl = document.getElementById('cartItems');
    const cartBadge = document.getElementById('cartBadge');
    const cartTotalValue = document.getElementById('cartTotalValue');
    
    cartItemsEl.innerHTML = '';
    
    let totalQty = 0;
    let totalPrice = 0;
    
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p style="color:var(--text-muted);text-align:center;margin-top:2rem;">Keranjang kosong.</p>';
    }
    
    cart.forEach(item => {
        totalQty += item.qty;
        totalPrice += (item.price * item.qty);
        
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-title">${item.title}</div>
                <div class="cart-item-price">${formatRupiah(item.price)}</div>
            </div>
            <div class="cart-item-controls">
                <button class="qty-btn" onclick="updateQty('${item.id}', -1)">-</button>
                <span class="item-qty">${item.qty}</span>
                <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
            </div>
        `;
        cartItemsEl.appendChild(itemEl);
    });
    
    cartBadge.innerText = totalQty;
    cartTotalValue.innerText = formatRupiah(totalPrice);
    
    // Store total for checkout
    cartTotalValue.dataset.total = totalPrice;
};

// UI Overlay Controls
const cartOverlay = document.getElementById('cartOverlay');
const checkoutOverlay = document.getElementById('checkoutOverlay');
const gameSelectOverlay = document.getElementById('gameSelectOverlay');

document.getElementById('closeGameSelectBtn').addEventListener('click', () => {
    gameSelectOverlay.classList.remove('active');
    pendingProductId = null;
});

document.querySelectorAll('.game-select-card').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const gameName = e.currentTarget.dataset.game;
        if (pendingProductId) {
            const product = products.find(p => p.id === pendingProductId);
            processAddToCart(product, gameName);
            gameSelectOverlay.classList.remove('active');
            pendingProductId = null;
        }
    });
});

document.getElementById('cartBtn').addEventListener('click', () => {
    cartOverlay.classList.add('active');
});

document.getElementById('closeCartBtn').addEventListener('click', () => {
    cartOverlay.classList.remove('active');
});

document.getElementById('checkoutBtn').addEventListener('click', () => {
    if(cart.length === 0) {
        alert("Keranjang Anda masih kosong!");
        return;
    }
    cartOverlay.classList.remove('active');
    
    // Update Checkout Modal Total
    const total = document.getElementById('cartTotalValue').dataset.total;
    document.getElementById('checkoutTotalValue').innerText = formatRupiah(parseInt(total));
    
    checkoutOverlay.classList.add('active');
});

document.getElementById('closeCheckoutBtn').addEventListener('click', () => {
    checkoutOverlay.classList.remove('active');
});

// WA Confirmation
document.getElementById('waConfirmBtn').addEventListener('click', () => {
    const phoneNumber = "6282136292670"; // Ganti dengan nomor asli
    let text = "Halo Admin Babastore, saya mau checkout pesanan saya:\n\n";
    
    let total = 0;
    cart.forEach((item, index) => {
        text += `${index+1}. ${item.title} (${item.qty}x) - ${formatRupiah(item.price * item.qty)}\n`;
        total += (item.price * item.qty);
    });
    
    text += `\n*Total Pembayaran: ${formatRupiah(total)}*`;
    text += "\n\nSaya sudah melakukan scan QRIS, berikut buktinya (silakan lampirkan gambar).";
    
    const encodedText = encodeURIComponent(text);
    const waUrl = `https://wa.me/${6282136292670}?text=${encodedText}`;
    
    window.open(waUrl, '_blank');
});

// Init
renderProducts();
updateCartUI();
