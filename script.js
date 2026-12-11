const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const navActions = document.querySelector('.nav-actions');
const year = document.getElementById('year');

if (year) year.textContent = new Date().getFullYear();

if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    navLinks?.classList.toggle('active');
    navActions?.classList.toggle('active');
  });
}

const storage = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // The controls still work in memory when storage is unavailable.
    }
  },
};

let cart = storage.get('coffeecup-cart', []);
let wishlist = storage.get('coffeecup-wishlist', []);

const parsePrice = (value) => Number(String(value).replace(/[^\d]/g, '')) || 0;
const formatPrice = (value) => `₹${value.toLocaleString('en-IN')}`;

const getProduct = (card) => {
  const name = card.querySelector('h3')?.textContent.trim() || 'CoffeeCup product';
  const priceElement = card.querySelector('.product-footer > span');
  const image = card.querySelector('img')?.getAttribute('src') || '';
  const drinkChoice = card.querySelector('.drink-choice');
  const variantChoice = card.querySelector('.product-variant');
  const selectedOption = variantChoice?.selectedOptions[0];
  const variant = selectedOption
    ? `${variantChoice.dataset.optionLabel}: ${selectedOption.value}`
    : drinkChoice
      ? `Drink: ${drinkChoice.value}`
      : '';
  const price = selectedOption?.dataset.price
    ? Number(selectedOption.dataset.price)
    : parsePrice(priceElement?.textContent);
  const id = `${name}-${variant}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return { id, name, price, image, variant, quantity: 1 };
};

const updateCartCount = () => {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach((element) => {
    element.textContent = String(count);
  });
};

const updateWishlistButtons = () => {
  document.querySelectorAll('.wishlist-toggle').forEach((button) => {
    const card = button.closest('.product-card');
    if (!card) return;
    const saved = wishlist.some((item) => item.id === getProduct(card).id);
    button.classList.toggle('saved', saved);
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = saved ? '♥' : '♡';
  });
};

document.querySelectorAll('.product-card').forEach((card) => {
  const variantChoice = card.querySelector('.product-variant');
  variantChoice?.addEventListener('change', () => {
    const option = variantChoice.selectedOptions[0];
    const price = card.querySelector('.product-footer > span');
    if (price && option?.dataset.price) price.textContent = formatPrice(Number(option.dataset.price));
    updateWishlistButtons();
  });

  const image = card.querySelector(':scope > img');
  if (!image) return;

  const wishlistButton = document.createElement('button');
  wishlistButton.type = 'button';
  wishlistButton.className = 'wishlist-toggle';
  wishlistButton.setAttribute('aria-label', 'Save to wishlist');
  wishlistButton.textContent = '♡';
  image.insertAdjacentElement('beforebegin', wishlistButton);

  wishlistButton.addEventListener('click', () => {
    const product = getProduct(card);
    const existingIndex = wishlist.findIndex((item) => item.id === product.id);
    if (existingIndex >= 0) wishlist.splice(existingIndex, 1);
    else wishlist.push(product);
    storage.set('coffeecup-wishlist', wishlist);
    updateWishlistButtons();
  });

  const productFooter = card.querySelector('.product-footer');
  if (productFooter) {
    const buyNowButton = document.createElement('button');
    buyNowButton.type = 'button';
    buyNowButton.className = 'buy-now';
    buyNowButton.textContent = 'Buy now';
    productFooter.appendChild(buyNowButton);

    buyNowButton.addEventListener('click', () => {
      const product = getProduct(card);
      const existing = cart.find((item) => item.id === product.id);
      if (existing) existing.quantity += 1;
      else cart.push(product);
      storage.set('coffeecup-cart', cart);
      window.location.href = 'checkout.html';
    });
  }
});

document.querySelectorAll('.add-to-cart').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.product-card');
    if (!card) return;
    const product = getProduct(card);
    const existing = cart.find((item) => item.id === product.id);
    if (existing) existing.quantity += 1;
    else cart.push(product);
    storage.set('coffeecup-cart', cart);
    updateCartCount();
    renderCart();

    button.textContent = product.variant ? `Added: ${product.variant}` : 'Added';
    window.setTimeout(() => {
      button.textContent = 'Add to cart';
    }, 1500);
  });
});

const shopTitle = document.querySelector('#shop-title');
const shopProducts = document.querySelectorAll('.product-card[data-category]');
const shopCategory = new URLSearchParams(window.location.search).get('category');
const categoryTitles = {
  mugs: 'Coffee Mugs',
  glass: 'Glass Cups',
  gifts: 'Gift Sets',
  drinks: 'Coffee Drinks',
  beans: 'Coffee Beans',
};

if (shopTitle && shopCategory && categoryTitles[shopCategory]) {
  shopTitle.textContent = categoryTitles[shopCategory];
  shopProducts.forEach((product) => {
    const categories = product.dataset.category.split(' ');
    product.hidden = !categories.includes(shopCategory);
  });
}

const coffeeMood = document.querySelector('#coffee-mood');
const coffeeRecommendation = document.querySelector('#coffee-recommendation');
const recommendations = {
  smooth: 'Try our Vanilla Latte — smooth, creamy, and easy to enjoy.',
  bold: 'Try our Classic Americano — espresso-forward with a rich, bold taste.',
  refreshing: 'Try our Iced Mocha — chilled coffee with milk and chocolate.',
};

coffeeMood?.addEventListener('change', () => {
  if (coffeeRecommendation) {
    coffeeRecommendation.textContent = recommendations[coffeeMood.value] || recommendations.smooth;
  }
});

const newsletterForm = document.querySelector('.newsletter-form');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = newsletterForm.querySelector('input');
    if (input) input.value = '';
    alert('Thanks for subscribing!');
  });
}

const authTabs = document.querySelectorAll('.tab-btn');
const authPanels = document.querySelectorAll('.auth-panel');
const authForms = document.querySelectorAll('.auth-form');

authTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.target;
    authTabs.forEach((button) => button.classList.toggle('active', button === tab));
    authPanels.forEach((panel) => panel.classList.toggle('active', panel.id === target));
  });
});

authForms.forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const email = formData.get('email')?.toString().trim();
    const password = formData.get('password')?.toString().trim();
    if (!email || !password) {
      alert('Please complete all required fields.');
      return;
    }
    const isLogin = form.closest('.auth-panel')?.id === 'login';
    if (isLogin) {
      alert(`Logged in successfully as ${email}.`);
    } else {
      const name = formData.get('name')?.toString().trim();
      if (!name) {
        alert('Please enter your name.');
        return;
      }
      alert(`Account created for ${name}.`);
    }
    form.reset();
  });
});

const overlay = document.createElement('div');
overlay.className = 'site-overlay';
overlay.hidden = true;
overlay.innerHTML = `
  <div class="panel-backdrop" data-close-overlay></div>
  <aside class="utility-panel" role="dialog" aria-modal="true" aria-labelledby="panel-title">
    <div class="utility-panel-header">
      <h2 id="panel-title">Your cart</h2>
      <button class="panel-close" type="button" aria-label="Close" data-close-overlay>×</button>
    </div>
    <div class="utility-panel-content"></div>
  </aside>
`;
document.body.appendChild(overlay);

const panelTitle = overlay.querySelector('#panel-title');
const panelContent = overlay.querySelector('.utility-panel-content');

const openPanel = (title) => {
  panelTitle.textContent = title;
  overlay.hidden = false;
  document.body.classList.add('panel-open');
  requestAnimationFrame(() => overlay.classList.add('open'));
  overlay.querySelector('.panel-close')?.focus();
};

const closePanel = () => {
  overlay.classList.remove('open');
  document.body.classList.remove('panel-open');
  setTimeout(() => { overlay.hidden = true; }, 220);
};

overlay.querySelectorAll('[data-close-overlay]').forEach((element) => {
  element.addEventListener('click', closePanel);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !overlay.hidden) closePanel();
});

const searchLink = document.querySelector('[aria-label="Search"]');
const wishlistLink = document.querySelector('[aria-label="Wishlist"]');
const cartLink = document.querySelector('[aria-label="Cart"]');

searchLink?.addEventListener('click', (event) => {
  event.preventDefault();
  openPanel('Search');
  panelContent.innerHTML = `
    <label class="panel-search-label" for="site-search">Search products</label>
    <input id="site-search" class="panel-search" type="search" placeholder="Try mugs, latte, glass..." autocomplete="off" />
    <div class="search-results"></div>
  `;
  const input = panelContent.querySelector('#site-search');
  const results = panelContent.querySelector('.search-results');
  const cards = [...document.querySelectorAll('.product-card')];

  const renderResults = (query = '') => {
    const normalized = query.toLowerCase().trim();
    if (!normalized) {
      results.innerHTML = '<p class="panel-empty">Start typing to find a product.</p>';
      return;
    }
    const matches = cards.filter((card) => card.textContent.toLowerCase().includes(normalized));
    if (!matches.length) {
      results.innerHTML = '<p class="panel-empty">No products found.</p>';
      return;
    }
    results.innerHTML = matches.slice(0, 6).map((card) => {
      const name = card.querySelector('h3')?.textContent.trim() || 'Product';
      const price = card.querySelector('.product-footer > span')?.textContent.trim() || '';
      const image = card.querySelector('img')?.getAttribute('src') || '';
      return `
        <a class="search-result" href="shop.html">
          <img src="${image}" alt="" />
          <span><strong>${name}</strong><small>${price}</small></span>
        </a>
      `;
    }).join('');
  };

  input.addEventListener('input', () => renderResults(input.value));
  renderResults();
  input.focus();
});

wishlistLink?.addEventListener('click', (event) => {
  event.preventDefault();
  openPanel('Your wishlist');
  if (!wishlist.length) {
    panelContent.innerHTML = '<p class="panel-empty">Your wishlist is empty.</p>';
    return;
  }
  panelContent.innerHTML = wishlist.map((item) => `
    <article class="utility-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <strong>${item.name}</strong>
        ${item.variant ? `<small>${item.variant}</small>` : ''}
        <span>${formatPrice(item.price)}</span>
      </div>
      <button type="button" class="utility-remove" data-remove-wishlist="${item.id}" aria-label="Remove ${item.name}">×</button>
    </article>
  `).join('');
  panelContent.querySelectorAll('[data-remove-wishlist]').forEach((button) => {
    button.addEventListener('click', () => {
      wishlist = wishlist.filter((item) => item.id !== button.dataset.removeWishlist);
      storage.set('coffeecup-wishlist', wishlist);
      updateWishlistButtons();
      wishlistLink.click();
    });
  });
});

function renderCart() {
  if (!panelContent || panelTitle.textContent !== 'Your cart') return;
  if (!cart.length) {
    panelContent.innerHTML = `
      <div class="panel-empty-state">
        <p class="panel-empty">Your cart is empty.</p>
        <a class="btn btn-primary" href="shop.html">Browse products</a>
      </div>
    `;
    return;
  }
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  panelContent.innerHTML = `
    <div class="cart-items">
      ${cart.map((item) => `
        <article class="utility-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <strong>${item.name}</strong>
            ${item.variant ? `<small>${item.variant}</small>` : ''}
            <span>${formatPrice(item.price)}</span>
            <div class="quantity-controls" aria-label="Quantity for ${item.name}">
              <button type="button" data-cart-action="decrease" data-cart-id="${item.id}" aria-label="Decrease quantity">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-cart-action="increase" data-cart-id="${item.id}" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button type="button" class="utility-remove" data-remove-cart="${item.id}" aria-label="Remove ${item.name}">×</button>
        </article>
      `).join('')}
    </div>
    <div class="cart-summary">
      <div><span>Subtotal</span><strong>${formatPrice(subtotal)}</strong></div>
      <a class="checkout-button panel-checkout-link" href="cart.html">View full cart</a>
      <a class="checkout-button panel-checkout-link panel-checkout-primary" href="checkout.html">Proceed to checkout</a>
    </div>
  `;

  panelContent.querySelectorAll('[data-cart-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = cart.find((entry) => entry.id === button.dataset.cartId);
      if (!item) return;
      item.quantity += button.dataset.cartAction === 'increase' ? 1 : -1;
      if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== item.id);
      storage.set('coffeecup-cart', cart);
      updateCartCount();
      renderCart();
    });
  });
  panelContent.querySelectorAll('[data-remove-cart]').forEach((button) => {
    button.addEventListener('click', () => {
      cart = cart.filter((item) => item.id !== button.dataset.removeCart);
      storage.set('coffeecup-cart', cart);
      updateCartCount();
      renderCart();
    });
  });
}

cartLink?.addEventListener('click', (event) => {
  event.preventDefault();
  openPanel('Your cart');
  renderCart();
});

updateCartCount();
updateWishlistButtons();

const cartPage = document.querySelector('#cart-page');

function renderCartPage() {
  if (!cartPage) return;
  if (!cart.length) {
    cartPage.innerHTML = `
      <section class="notice-card cart-empty">
        <h2>Your cart is waiting for its first coffee.</h2>
        <p>Browse our cups, freshly made drinks, and coffee beans.</p>
        <a class="btn btn-primary" href="shop.html">Continue shopping</a>
      </section>
    `;
    return;
  }

  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  cartPage.innerHTML = `
    <section class="cart-list form-card">
      ${cart.map((item) => `
        <article class="cart-page-item">
          <img src="${item.image}" alt="${item.name}" />
          <div class="cart-page-product">
            <h2>${item.name}</h2>
            ${item.variant ? `<p>${item.variant}</p>` : ''}
            <strong>${formatPrice(item.price)} each</strong>
          </div>
          <div class="quantity-controls" aria-label="Quantity for ${item.name}">
            <button type="button" data-cart-action="decrease" data-cart-id="${item.id}" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-action="increase" data-cart-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
          <strong class="cart-line-total">${formatPrice(item.price * item.quantity)}</strong>
          <button type="button" class="utility-remove" data-remove-cart="${item.id}" aria-label="Remove ${item.name}">Remove</button>
        </article>
      `).join('')}
      <a class="text-link" href="shop.html">Continue shopping</a>
    </section>
    <aside class="cart-page-summary form-card">
      <h2>Order summary</h2>
      <div class="summary-total"><span>Subtotal</span><strong>${formatPrice(subtotal)}</strong></div>
      <p>Delivery charges are calculated when your order is confirmed.</p>
      <a class="checkout-button panel-checkout-primary" href="checkout.html">Continue to delivery</a>
      <p class="demo-disclaimer">Demo checkout only. No payment is taken and orders are not sent to a store.</p>
    </aside>
  `;

  cartPage.querySelectorAll('[data-cart-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = cart.find((entry) => entry.id === button.dataset.cartId);
      if (!item) return;
      item.quantity += button.dataset.cartAction === 'increase' ? 1 : -1;
      if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== item.id);
      storage.set('coffeecup-cart', cart);
      updateCartCount();
      renderCartPage();
    });
  });
  cartPage.querySelectorAll('[data-remove-cart]').forEach((button) => {
    button.addEventListener('click', () => {
      cart = cart.filter((item) => item.id !== button.dataset.removeCart);
      storage.set('coffeecup-cart', cart);
      updateCartCount();
      renderCartPage();
    });
  });
}

renderCartPage();

const checkoutForm = document.querySelector('#checkout-form');
const checkoutItems = document.querySelector('#checkout-items');
const checkoutTotal = document.querySelector('#checkout-total');
const checkoutContent = document.querySelector('#checkout-content');
const checkoutEmpty = document.querySelector('#checkout-empty');
const checkoutSuccess = document.querySelector('#checkout-success');

if (checkoutForm && !cart.length) {
  checkoutContent.hidden = true;
  checkoutEmpty.hidden = false;
}

if (checkoutItems && checkoutTotal) {
  checkoutItems.innerHTML = cart.map((item) => `
    <div class="summary-item">
      <span>${item.name}${item.variant ? ` <small>${item.variant}</small>` : ''} × ${item.quantity}</span>
      <strong>${formatPrice(item.price * item.quantity)}</strong>
    </div>
  `).join('');
  checkoutTotal.textContent = formatPrice(cart.reduce((total, item) => total + item.price * item.quantity, 0));
}

checkoutForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!cart.length || !checkoutForm.reportValidity()) return;

  checkoutSuccess.hidden = false;
  checkoutSuccess.innerHTML = `
    <h2>Order preview ready</h2>
    <p>This was only a preview. No personal details were saved or sent, no order was placed, and no payment was taken. Your cart is unchanged.</p>
    <a class="btn btn-secondary" href="cart.html">Back to cart</a>
  `;
});

const bookingForm = document.querySelector('#booking-form');
const bookingDate = bookingForm?.querySelector('[name="date"]');
if (bookingDate) {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  bookingDate.min = today.toISOString().slice(0, 10);
}

bookingForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;
  const booking = Object.fromEntries(new FormData(bookingForm).entries());
  const confirmation = document.querySelector('#booking-confirmation');
  if (confirmation) {
    confirmation.textContent = `Demo request preview: ${booking.guests} guest(s) on ${booking.date} at ${booking.time}. Nothing was saved or sent to a café, so a table is not reserved.`;
    confirmation.hidden = false;
  }
});
