// Initialize Lucide Icons
lucide.createIcons();

// --- State Management ---
let cart = [];
const products = [
    {
        id: "variant_1",
        name: "Aura Gold Classic",
        price: 1250.00,
        category: "Solar",
        image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=600"
    },
    {
        id: "variant_2",
        name: "Noir Elegance",
        price: 980.00,
        category: "Grau",
        image: "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&q=80&w=600"
    },
    {
        id: "variant_3",
        name: "Titanium Zenith",
        price: 1540.00,
        category: "Premium",
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=600"
    }
];

// --- DOM Elements ---
const navbar = document.getElementById('navbar');
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const cartToggle = document.getElementById('cart-toggle');
const cartToggleMobile = document.getElementById('cart-toggle-mobile');
const cartClose = document.getElementById('cart-close');
const cartOverlay = document.getElementById('cart-overlay');
const cartDrawer = document.getElementById('cart-drawer');
const cartItemsContainer = document.getElementById('cart-items');
const cartEmptyState = document.getElementById('cart-empty');
const cartFooter = document.getElementById('cart-footer');
const cartTotalElement = document.getElementById('cart-total');
const cartCountElements = [document.getElementById('cart-count'), document.getElementById('cart-count-mobile')];
const continueShopping = document.getElementById('continue-shopping');
const checkoutBtn = document.getElementById('checkout-btn');

// --- Navbar Scroll Effect ---
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('bg-white/90', 'backdrop-blur-md', 'py-4', 'shadow-sm');
        navbar.classList.remove('bg-transparent', 'py-6');
    } else {
        navbar.classList.remove('bg-white/90', 'backdrop-blur-md', 'py-4', 'shadow-sm');
        navbar.classList.add('bg-transparent', 'py-6');
    }
});

// --- Mobile Menu Toggle ---
menuToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    const icon = menuToggle.querySelector('i');
    if (mobileMenu.classList.contains('hidden')) {
        icon.setAttribute('data-lucide', 'menu');
    } else {
        icon.setAttribute('data-lucide', 'x');
    }
    lucide.createIcons();
});

// Close mobile menu on link click
document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        menuToggle.querySelector('i').setAttribute('data-lucide', 'menu');
        lucide.createIcons();
    });
});

// --- Cart Functionality ---
const toggleCart = (open) => {
    if (open) {
        cartOverlay.classList.remove('hidden');
        cartDrawer.classList.remove('translate-x-full');
        document.body.style.overflow = 'hidden';
    } else {
        cartOverlay.classList.add('hidden');
        cartDrawer.classList.add('translate-x-full');
        document.body.style.overflow = '';
    }
};

[cartToggle, cartToggleMobile, continueShopping].forEach(btn => {
    btn?.addEventListener('click', () => toggleCart(true));
});

[cartClose, cartOverlay].forEach(btn => {
    btn?.addEventListener('click', () => toggleCart(false));
});

const updateCartUI = () => {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    // Update counts
    cartCountElements.forEach(el => {
        if (totalItems > 0) {
            el.classList.remove('hidden');
            el.textContent = totalItems;
        } else {
            el.classList.add('hidden');
        }
    });

    // Update items list
    if (cart.length === 0) {
        cartEmptyState.classList.remove('hidden');
        cartFooter.classList.add('hidden');
        cartItemsContainer.innerHTML = '';
        cartItemsContainer.appendChild(cartEmptyState);
    } else {
        cartEmptyState.classList.add('hidden');
        cartFooter.classList.remove('hidden');
        
        cartItemsContainer.innerHTML = '';
        cart.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.className = 'flex gap-4 group';
            itemEl.innerHTML = `
                <div class="w-24 h-24 bg-brand-bg rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                    <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover">
                </div>
                <div class="flex-1 flex flex-col justify-between">
                    <div>
                        <div class="flex justify-between items-start">
                            <h3 class="font-serif font-bold text-lg leading-tight">${item.name}</h3>
                            <button class="remove-item text-gray-400 hover:text-red-500 transition-colors" data-id="${item.id}">
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                        </div>
                        <p class="text-xs text-brand-gold uppercase tracking-widest mt-1">${item.category}</p>
                    </div>
                    <div class="flex justify-between items-center">
                        <div class="flex items-center border rounded-full px-2 py-1 gap-3">
                            <button class="qty-btn minus" data-id="${item.id}"><i data-lucide="minus" class="w-3 h-3"></i></button>
                            <span class="text-sm font-bold w-4 text-center">${item.quantity}</span>
                            <button class="qty-btn plus" data-id="${item.id}"><i data-lucide="plus" class="w-3 h-3"></i></button>
                        </div>
                        <p class="font-bold">R$ ${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });
        
        cartTotalElement.textContent = `R$ ${totalPrice.toFixed(2)}`;
        lucide.createIcons();
        
        // Add listeners to new elements
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
        });
        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', () => updateQuantity(btn.dataset.id, -1));
        });
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', () => updateQuantity(btn.dataset.id, 1));
        });
    }
};

const addToCart = (productId) => {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartUI();
    toggleCart(true);
};

const removeFromCart = (productId) => {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
};

const updateQuantity = (productId, delta) => {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity = Math.max(1, item.quantity + delta);
        updateCartUI();
    }
};

// Add to cart listeners on product cards
document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card');
        addToCart(card.dataset.id);
    });
});

// Checkout simulation
checkoutBtn.addEventListener('click', () => {
    alert("Redirecionando para o Checkout Shopify...");
});

// --- FAQ Toggle ---
document.querySelectorAll('.faq-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
        const content = btn.nextElementSibling;
        const icon = btn.querySelector('i');
        
        content.classList.toggle('hidden');
        
        if (content.classList.contains('hidden')) {
            icon.setAttribute('data-lucide', 'plus');
        } else {
            icon.setAttribute('data-lucide', 'minus');
        }
        lucide.createIcons();
    });
});

// Initial UI Update
updateCartUI();
