// المتغيرات العامة وحالة التطبيق
let restaurant = {};
let categories = [];
let products = [];
let cart = JSON.parse(localStorage.getItem('qr_menu_cart')) || [];
let currentCategory = 'all';
let searchQuery = '';
let maxPrice = 500;
let onlyAvailable = false;
let currentLanguage = localStorage.getItem('qr_menu_lang') || 'ar';
let currentProduct = null;

// ترجمة النصوص
const translations = {
    ar: {
        all: 'الكل',
        noProducts: 'عذراً، لم نجد أي وجبة تطابق خيارات البحث.',
        cart: 'سلة الطلبات',
        total: 'الإجمالي',
        checkout: 'متابعة الطلب عبر الواتساب',
        orderInfo: 'معلومات الطلب',
        name: 'الاسم الكريم',
        tableNumber: 'رقم الطاولة / التوصيل',
        sendWhatsapp: 'تأكيد وإرسال عبر WhatsApp',
        qrTitle: 'رمز الـ QR الخاص بالمنيو',
        scanQr: 'امسح الكود لفتح القائمة مباشرة من هاتفك',
        downloadQr: 'تحميل كود الـ QR كصورة',
        emptyCart: 'سلة طلباتك فارغة حالياً',
        productDetails: 'تفاصيل الوجبة',
        category: 'التصنيف',
        status: 'الحالة',
        available: 'متاح',
        notAvailable: 'غير متاح',
        addToCart: 'إضافة للسلة',
        priceRange: 'الحد الأقصى للسعر',
        searchPlaceholder: 'ابحث عن وجبتك المفضلة...',
        close: 'إغلاق'
    },
    en: {
        all: 'All',
        noProducts: 'Sorry, no products match your search criteria.',
        cart: 'Shopping Cart',
        total: 'Total',
        checkout: 'Proceed to Checkout via WhatsApp',
        orderInfo: 'Order Information',
        name: 'Your Name',
        tableNumber: 'Table / Delivery Number',
        sendWhatsapp: 'Confirm & Send via WhatsApp',
        qrTitle: 'Restaurant QR Code',
        scanQr: 'Scan to open the menu on your phone',
        downloadQr: 'Download QR Code',
        emptyCart: 'Your cart is empty',
        productDetails: 'Product Details',
        category: 'Category',
        status: 'Status',
        available: 'Available',
        notAvailable: 'Not Available',
        addToCart: 'Add to Cart',
        priceRange: 'Max Price',
        availableOnly: 'Show available only',
        searchPlaceholder: 'Search for your favorite meal...',
        close: 'Close'
    }
};

// تهيئة عناصر واجهة المستخدم
const elements = {
    restCover: document.getElementById('rest-cover'),
    restLogo: document.getElementById('rest-logo'),
    restName: document.getElementById('rest-name'),
    restHours: document.getElementById('rest-hours'),
    restAddress: document.getElementById('rest-address'),
    categoriesScroll: document.getElementById('categories-scroll'),
    productsGrid: document.getElementById('products-grid'),
    searchInput: document.getElementById('search-input'),
    filterToggleBtn: document.getElementById('filter-toggle-btn'),
    advancedFilters: document.getElementById('advanced-filters'),
    priceRange: document.getElementById('price-range'),
    priceVal: document.getElementById('price-val'),
    availableOnly: document.getElementById('available-only'),
    cartFloatingBtn: document.getElementById('cart-floating-btn'),
    cartBadge: document.getElementById('cart-badge'),
    cartOverlay: document.getElementById('cart-overlay'),
    closeCartBtn: document.getElementById('close-cart-btn'),
    cartItems: document.getElementById('cart-items'),
    cartTotalPrice: document.getElementById('cart-total-price'),
    cartCurrency: document.getElementById('cart-currency'),
    checkoutBtn: document.getElementById('checkout-btn'),
    checkoutModal: document.getElementById('checkout-modal'),
    closeCheckoutBtn: document.getElementById('close-checkout-btn'),
    sendWhatsappBtn: document.getElementById('send-whatsapp-btn'),
    clientNameInput: document.getElementById('client-name'),
    tableNumberInput: document.getElementById('table-number'),
    qrBtn: document.getElementById('qr-btn'),
    qrModal: document.getElementById('qr-modal'),
    closeQrBtn: document.getElementById('close-qr-btn'),
    downloadQrBtn: document.getElementById('download-qr-btn'),
    themeToggle: document.getElementById('theme-toggle'),
    productDetailModal: document.getElementById('product-detail-modal'),
    closeDetailBtn: document.getElementById('close-detail-btn'),
    productDetailContent: document.getElementById('product-detail-content'),
    langToggle: document.getElementById('lang-toggle'),
    detailHeaderTitle: document.getElementById('detail-header-title')
};

// دالة تغيير اللغة
function setLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('qr_menu_lang', lang);
    
    if (lang === 'en') {
        document.body.setAttribute('dir', 'ltr');
        if (elements.langToggle) elements.langToggle.innerHTML = '<i class="fas fa-globe"></i> ';
    } else {
        document.body.setAttribute('dir', 'rtl');
        if (elements.langToggle) elements.langToggle.innerHTML = '<i class="fas fa-globe"></i> ';
    }
    
    updateUITexts();
    if (categories.length > 0) renderCategories();
    if (products.length > 0) filterAndRenderProducts();
    updateCartUI();
}

// تحديث النصوص في واجهة المستخدم
function updateUITexts() {
    const t = translations[currentLanguage];
    
    if (elements.searchInput) elements.searchInput.placeholder = t.searchPlaceholder;
    if (elements.checkoutBtn) elements.checkoutBtn.textContent = t.checkout;
    if (elements.sendWhatsappBtn) elements.sendWhatsappBtn.innerHTML = `<i class="fab fa-whatsapp"></i> ${t.sendWhatsapp}`;
    if (elements.downloadQrBtn) elements.downloadQrBtn.innerHTML = `<i class="fas fa-download"></i> ${t.downloadQr}`;
    if (elements.detailHeaderTitle) elements.detailHeaderTitle.textContent = t.productDetails;
    
    // تحديث نص الفلتر
    const filterLabel = document.querySelector('#advanced-filters .filter-group-row span');
    if (filterLabel) filterLabel.textContent = t.availableOnly;
    
    const priceLabel = document.querySelector('#advanced-filters .filter-group label');
    if (priceLabel && elements.priceVal) {
        priceLabel.innerHTML = `${t.priceRange}: <span id="price-val">${elements.priceVal.textContent}</span>`;
    }
    
    // تحديث نص السلة
    const cartHeader = document.querySelector('.cart-header h3');
    if (cartHeader) cartHeader.textContent = t.cart;
    
    const cartTotalSpan = document.querySelector('.cart-summary span');
    if (cartTotalSpan) cartTotalSpan.textContent = t.total;
    
    // تحديث نص checkout modal
    const checkoutHeader = document.querySelector('#checkout-modal .modal-header h3');
    if (checkoutHeader) checkoutHeader.textContent = t.orderInfo;
    
    const nameLabel = document.querySelector('#checkout-modal .form-group:first-child label');
    if (nameLabel) nameLabel.textContent = t.name;
    
    const tableLabel = document.querySelector('#checkout-modal .form-group:last-child label');
    if (tableLabel) tableLabel.textContent = t.tableNumber;
    
    // تحديث نص QR modal
    const qrHeader = document.querySelector('#qr-modal .modal-header h3');
    if (qrHeader) qrHeader.textContent = t.qrTitle;
    
    const qrInfo = document.querySelector('.qr-info');
    if (qrInfo) qrInfo.textContent = t.scanQr;
}

// عرض تفاصيل المنتج
window.showProductDetail = function(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    currentProduct = product;
    const t = translations[currentLanguage];
    const category = categories.find(c => c.id === product.category);
    const categoryName = category ? (currentLanguage === 'ar' ? category.name : category.name_en || category.name) : '-';
    
    const html = `
        <img class="product-detail-img" src="${product.image}" alt="${product.name}" loading="lazy">
        <div class="product-detail-content">
            <h2 class="product-detail-title">${currentLanguage === 'ar' ? product.name : (product.name_en || product.name)}</h2>
            <div class="product-detail-price">${product.price} ${restaurant.currency}</div>
            <p class="product-detail-desc">${currentLanguage === 'ar' ? product.description : (product.description_en || product.description)}</p>
            <div class="product-meta">
                <div class="meta-item">
                    <span class="meta-label">${t.category}:</span>
                    <span class="meta-value">${categoryName}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">${t.status}:</span>
                    <span class="meta-value" style="color: ${product.available ? '#25d366' : '#ff4757'}">
                        ${product.available ? t.available : t.notAvailable}
                    </span>
                </div>
                ${product.discount ? `
                <div class="meta-item">
                    <span class="meta-label">خصم:</span>
                    <span class="meta-value" style="color: #ff4757">${product.discount}</span>
                </div>
                ` : ''}
            </div>
            <div class="product-detail-actions">
                ${product.available ? `
                    <button class="add-to-cart-btn" onclick="addToCartAndCloseDetail(${product.id})">
                        <i class="fas fa-shopping-cart"></i> ${t.addToCart}
                    </button>
                ` : `
                    <button class="add-to-cart-btn" disabled style="opacity:0.5; cursor:not-allowed">
                        ${t.notAvailable}
                    </button>
                `}
            </div>
        </div>
    `;
    
    if (elements.productDetailContent) {
        elements.productDetailContent.innerHTML = html;
    }
    if (elements.productDetailModal) {
        elements.productDetailModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
};

// إضافة للسلة وإغلاق صفحة التفاصيل
window.addToCartAndCloseDetail = function(id) {
    addToCart(id);
    closeProductDetail();
};

// إغلاق صفحة التفاصيل
function closeProductDetail() {
    if (elements.productDetailModal) {
        elements.productDetailModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// 1. استدعاء البيانات من ملف JSON
async function loadMenuData() {
    try {
        console.log('جاري تحميل البيانات من restaurant.json...');
        const response = await fetch('restaurant.json');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('تم تحميل البيانات بنجاح');
        
        restaurant = data.restaurant;
        categories = data.categories;
        products = data.products;

        initApp();
    } catch (error) {
        console.error("حدث خطأ أثناء جلب قائمة الطعام:", error);
        alert("تنبيه: تعذر تحميل المنيو. تأكد من:\n1. وجود ملف restaurant.json في نفس المجلد\n2. تشغيل الملفات عبر سيرفر محلي (Live Server)\n3. صيغة JSON سليمة");
    }
}

// 2. تهيئة التطبيق بعد جلب البيانات
function initApp() {
    // إعداد معلومات المطعم
    if (elements.restCover) elements.restCover.src = restaurant.cover;
    if (elements.restLogo) elements.restLogo.src = restaurant.logo;
    if (elements.restName) elements.restName.textContent = restaurant.name;
    if (elements.restHours) elements.restHours.textContent = restaurant.hours;
    if (elements.restAddress) elements.restAddress.textContent = restaurant.address;
    if (elements.cartCurrency) elements.cartCurrency.textContent = restaurant.currency;

    // تهيئة شريط السعر الأعلى بناءً على المنتجات
    if (products.length > 0) {
        const maxProductPrice = Math.max(...products.map(p => p.price));
        if (elements.priceRange) {
            elements.priceRange.max = maxProductPrice;
            elements.priceRange.value = maxProductPrice;
        }
        maxPrice = maxProductPrice;
        if (elements.priceVal) elements.priceVal.textContent = `${maxProductPrice} ${restaurant.currency}`;
    }

    // تهيئة الوضع الليلي من تفضيلات المتصفح
    if (localStorage.getItem('dark_mode') === 'enabled') {
        document.body.classList.add('dark-theme');
        if (elements.themeToggle) elements.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    // تهيئة اللغة
    setLanguage(currentLanguage);

    renderCategories();
    filterAndRenderProducts();
    updateCartUI();
    generateQRCode();
}

// 3. عرض التصنيفات
function renderCategories() {
    const t = translations[currentLanguage];
    let html = `<div class="category-chip active" data-id="all">${t.all}</div>`;
    categories.forEach(cat => {
        const catName = currentLanguage === 'ar' ? cat.name : (cat.name_en || cat.name);
        html += `<div class="category-chip" data-id="${cat.id}">${catName}</div>`;
    });
    if (elements.categoriesScroll) elements.categoriesScroll.innerHTML = html;

    // إعداد مستمعين الأحداث لتبويب التصنيفات
    document.querySelectorAll('.category-chip').forEach(chip => {
        chip.addEventListener('click', (e) => {
            document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
            e.currentTarget.classList.add('active');
            currentCategory = e.currentTarget.dataset.id;
            filterAndRenderProducts();
        });
    });
}

// 4. تصفية وعرض المنتجات
function filterAndRenderProducts() {
    let filtered = products.filter(product => {
        // الفلترة بالتصنيف
        const matchCategory = (currentCategory === 'all') || (product.category === parseInt(currentCategory));
        // الفلترة بالبحث
        const matchSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
        // الفلترة بالسعر
        const matchPrice = product.price <= maxPrice;
        // الفلترة بالتوفر
        const matchAvailable = !onlyAvailable || product.available;

        return matchCategory && matchSearch && matchPrice && matchAvailable;
    });

    renderProducts(filtered);
}

function renderProducts(productArray) {
    const t = translations[currentLanguage];
    
    if (productArray.length === 0) {
        if (elements.productsGrid) {
            elements.productsGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted)">${t.noProducts}</div>`;
        }
        return;
    }

    let html = '';
    productArray.forEach(product => {
        const cartItem = cart.find(item => item.id === product.id);
        const qty = cartItem ? cartItem.qty : 0;
        const productName = currentLanguage === 'ar' ? product.name : (product.name_en || product.name);
        const productDesc = currentLanguage === 'ar' ? product.description : (product.description_en || product.description);

        html += `
            <div class="product-card" onclick="showProductDetail(${product.id})">
                <div class="product-img-container">
                    <img class="product-img" src="${product.image}" alt="${productName}" loading="lazy">
                    ${product.discount ? `<span class="badge-discount">${product.discount}</span>` : ''}
                    ${!product.available ? `<div class="badge-unavailable">${t.notAvailable}</div>` : ''}
                </div>
                <div class="product-info">
                    <h3 class="product-title">${productName}</h3>
                    <p class="product-desc">${productDesc.substring(0, 80)}${productDesc.length > 80 ? '...' : ''}</p>
                    <div class="product-footer">
                        <span class="product-price">${product.price} ${restaurant.currency}</span>
                        ${product.available ? `
                            ${qty > 0 ? `
                                <div class="quantity-control" onclick="event.stopPropagation()">
                                    <button class="qty-btn" onclick="updateQty(${product.id}, 1)">+</button>
                                    <span class="qty-num">${qty}</span>
                                    <button class="qty-btn" onclick="updateQty(${product.id}, -1)">-</button>
                                </div>
                            ` : `
                                <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id})">
                                    <i class="fas fa-plus"></i> ${t.addToCart}
                                </button>
                            `}
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });
    if (elements.productsGrid) elements.productsGrid.innerHTML = html;
}

// 5. وظائف السلة (Cart Logic)
window.addToCart = function(id) {
    const product = products.find(p => p.id === id);
    if (!product || !product.available) return;

    cart.push({ ...product, qty: 1 });
    saveCart();
    updateCartUI();
    filterAndRenderProducts();
};

window.updateQty = function(id, change) {
    const index = cart.findIndex(item => item.id === id);
    if (index === -1) return;

    cart[index].qty += change;

    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    updateCartUI();
    filterAndRenderProducts();
};

function saveCart() {
    localStorage.setItem('qr_menu_cart', JSON.stringify(cart));
}

function updateCartUI() {
    const t = translations[currentLanguage];
    const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
    const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

    // تحديث الأزرار العائمة والشارة
    if (totalCount > 0) {
        if (elements.cartFloatingBtn) elements.cartFloatingBtn.classList.remove('hidden');
        if (elements.cartBadge) elements.cartBadge.textContent = totalCount;
    } else {
        if (elements.cartFloatingBtn) elements.cartFloatingBtn.classList.add('hidden');
    }

    if (elements.cartTotalPrice) elements.cartTotalPrice.textContent = totalPrice;

    // عرض المنتجات داخل السلة
    if (cart.length === 0) {
        if (elements.cartItems) {
            elements.cartItems.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 40px 0;">${t.emptyCart}</div>`;
        }
        if (elements.checkoutBtn) {
            elements.checkoutBtn.disabled = true;
            elements.checkoutBtn.style.opacity = '0.5';
        }
    } else {
        if (elements.checkoutBtn) {
            elements.checkoutBtn.disabled = false;
            elements.checkoutBtn.style.opacity = '1';
        }
        let html = '';
        cart.forEach(item => {
            const itemName = currentLanguage === 'ar' ? item.name : (item.name_en || item.name);
            html += `
                <div class="cart-item">
                    <img class="cart-item-img" src="${item.image}" alt="${itemName}" loading="lazy">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${itemName}</div>
                        <div class="cart-item-price">${item.price} ${restaurant.currency}</div>
                    </div>
                    <div class="quantity-control">
                        <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                        <span>${item.qty}</span>
                        <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                    </div>
                </div>
            `;
        });
        if (elements.cartItems) elements.cartItems.innerHTML = html;
    }
}

// 6. توليد كود الـ QR
function generateQRCode() {
    const qrContainer = document.getElementById("qrcode");
    if (!qrContainer) return;
    
    qrContainer.innerHTML = "";
    
    // إنشاء الباركود للرابط الحالي للتطبيق
    if (typeof QRCode !== 'undefined') {
        new QRCode(qrContainer, {
            text: window.location.href,
            width: 200,
            height: 200,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    } else {
        console.error("QRCode library not loaded");
        qrContainer.innerHTML = '<p style="color: red;">خطأ في تحميل مكتبة QR Code</p>';
    }
}

// 7. صياغة وإرسال الطلب للواتساب
function sendWhatsAppOrder() {
    const clientName = elements.clientNameInput ? elements.clientNameInput.value.trim() : '';
    const tableNumber = elements.tableNumberInput ? elements.tableNumberInput.value.trim() : '';

    if (!clientName || !tableNumber) {
        alert("يرجى تعبئة الاسم ورقم الطاولة لإرسال الطلب.");
        return;
    }

    let orderDetails = `*طلب جديد من: ${restaurant.name}* \n`;
    orderDetails += `------------------------------------\n`;
    orderDetails += ` *الاسم الكريم:* ${clientName}\n`;
    orderDetails += ` *الطاولة / التوصيل:* ${tableNumber}\n`;
    orderDetails += `------------------------------------\n`;

    cart.forEach(item => {
        const itemName = currentLanguage === 'ar' ? item.name : (item.name_en || item.name);
        orderDetails += `▪️ *${itemName}* \n   ${item.qty} × ${item.price} = ${item.qty * item.price} ${restaurant.currency}\n`;
    });

    const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    orderDetails += `------------------------------------\n`;
    orderDetails += ` *الإجمالي النهائي:* ${total} ${restaurant.currency}\n`;

    // تنظيف رقم الهاتف وإرسال الطلب مباشر
    const phoneDigits = restaurant.phone.replace(/\D/g, '');
    const whatsappUrl = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(orderDetails)}`;
    
    // تفريغ السلة ومسح الحفظ
    cart = [];
    saveCart();
    updateCartUI();
    filterAndRenderProducts();

    // إغلاق النوافذ والذهاب للواتس
    if (elements.checkoutModal) elements.checkoutModal.classList.add('hidden');
    if (elements.cartOverlay) elements.cartOverlay.classList.add('hidden');
    
    window.open(whatsappUrl, '_blank');
}

// 8. مستمعي الأحداث البرمجية (Event Listeners)

// البحث
if (elements.searchInput) {
    elements.searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        filterAndRenderProducts();
    });
}

// إظهار وإخفاء الفلاتر
if (elements.filterToggleBtn) {
    elements.filterToggleBtn.addEventListener('click', () => {
        if (elements.advancedFilters) elements.advancedFilters.classList.toggle('hidden');
    });
}

// تغير السعر بالفلاتر
if (elements.priceRange) {
    elements.priceRange.addEventListener('input', (e) => {
        maxPrice = parseInt(e.target.value);
        if (elements.priceVal) elements.priceVal.textContent = `${maxPrice} ${restaurant.currency}`;
        filterAndRenderProducts();
    });
}

// فلتر المنتجات المتاحة فقط
if (elements.availableOnly) {
    elements.availableOnly.addEventListener('change', (e) => {
        onlyAvailable = e.target.checked;
        filterAndRenderProducts();
    });
}

// التحكم بنوافذ السلة والطلب
if (elements.cartFloatingBtn) {
    elements.cartFloatingBtn.addEventListener('click', () => {
        if (elements.cartOverlay) elements.cartOverlay.classList.remove('hidden');
    });
}

if (elements.closeCartBtn) {
    elements.closeCartBtn.addEventListener('click', () => {
        if (elements.cartOverlay) elements.cartOverlay.classList.add('hidden');
    });
}

if (elements.checkoutBtn) {
    elements.checkoutBtn.addEventListener('click', () => {
        if (elements.checkoutModal) elements.checkoutModal.classList.remove('hidden');
    });
}

if (elements.closeCheckoutBtn) {
    elements.closeCheckoutBtn.addEventListener('click', () => {
        if (elements.checkoutModal) elements.checkoutModal.classList.add('hidden');
    });
}

if (elements.sendWhatsappBtn) {
    elements.sendWhatsappBtn.addEventListener('click', sendWhatsAppOrder);
}

// التحكم بنافذة الـ QR
if (elements.qrBtn) {
    elements.qrBtn.addEventListener('click', () => {
        if (elements.qrModal) elements.qrModal.classList.remove('hidden');
    });
}

if (elements.closeQrBtn) {
    elements.closeQrBtn.addEventListener('click', () => {
        if (elements.qrModal) elements.qrModal.classList.add('hidden');
    });
}

// إغلاق صفحة تفاصيل المنتج
if (elements.closeDetailBtn) {
    elements.closeDetailBtn.addEventListener('click', closeProductDetail);
}

// تحميل كود الـ QR كصورة
if (elements.downloadQrBtn) {
    elements.downloadQrBtn.addEventListener('click', () => {
        const qrCanvas = document.querySelector('#qrcode canvas');
        const qrImg = document.querySelector('#qrcode img');
        
        const src = qrCanvas ? qrCanvas.toDataURL("image/png") : (qrImg ? qrImg.src : '');
        
        if (src) {
            const link = document.createElement('a');
            link.href = src;
            link.download = `${restaurant.name || 'menu'}-QR.png`;
            link.click();
        }
    });
}

// تفعيل الوضع الليلي وتخزينه
if (elements.themeToggle) {
    elements.themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('dark_mode', isDark ? 'enabled' : 'disabled');
        elements.themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });
}

// زر تغيير اللغة
if (elements.langToggle) {
    elements.langToggle.addEventListener('click', () => {
        const newLang = currentLanguage === 'ar' ? 'en' : 'ar';
        setLanguage(newLang);
    });
}

// تحميل التطبيق الأولي
document.addEventListener("DOMContentLoaded", loadMenuData);