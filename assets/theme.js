/**
 * SkinEva Premium Store JS Logic
 * Vanilla JavaScript (No heavy frameworks / dependencies)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Global DOM elements
  const body = document.body;
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav-drawer');
  const cartOverlay = document.querySelector('.cart-overlay');
  const cartDrawer = document.querySelector('.cart-drawer');
  const cartCloseBtn = document.querySelector('.cart-close-btn');
  const cartToggleBtns = document.querySelectorAll('.cart-icon-btn, .open-cart');
  
  // State Manager
  const state = {
    cart: [
      {
        id: 1,
        title: 'SkinEva Form Shapewear Trunk',
        variant: 'Black / M-L',
        price: 49.00,
        qty: 1,
        image: 'assets/form_shapewear_trunk.jpg'
      }
    ],
    couponApplied: false,
    discountRate: 0.10, // 10% discount
    freeShippingThreshold: 75.00
  };

  /* --- 1. Header Scroll Effect --- */
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    // Floating Mobile Add to Cart Toggle
    const mobileFloatingBtn = document.querySelector('.floating-add-cart');
    const originalBuyBtn = document.querySelector('.product-buy-trigger');
    
    if (mobileFloatingBtn && originalBuyBtn) {
      const triggerCoords = originalBuyBtn.getBoundingClientRect();
      // Show floating button when original buy button scrolls out of view at top
      if (triggerCoords.bottom < 0) {
        mobileFloatingBtn.classList.add('visible');
      } else {
        mobileFloatingBtn.classList.remove('visible');
      }
    }
  };
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Trigger initial check

  /* --- 2. Mobile Nav Drawer Toggle --- */
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
      menuToggle.classList.toggle('active');
      body.classList.toggle('overflow-hidden');
    });
  }

  /* --- 3. Before/After Image Slider --- */
  const sliderInput = document.querySelector('.slider-input');
  const sliderAfterImage = document.querySelector('.slider-after');
  const sliderHandle = document.querySelector('.slider-handle');

  if (sliderInput && sliderAfterImage && sliderHandle) {
    sliderInput.addEventListener('input', (e) => {
      const sliderVal = e.target.value;
      sliderAfterImage.style.clipPath = `polygon(0 0, ${sliderVal}% 0, ${sliderVal}% 100%, 0 100%)`;
      sliderHandle.style.left = `${sliderVal}%`;
    });
  }

  /* --- 4. Product Gallery Thumbnail Switcher & Zoom --- */
  const thumbnails = document.querySelectorAll('.thumbnail-item');
  const mainImage = document.querySelector('.main-product-image img');

  if (thumbnails.length > 0 && mainImage) {
    thumbnails.forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbnails.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        const newSrc = thumb.dataset.src;
        if (newSrc) {
          mainImage.src = newSrc;
        }
      });
    });
  }

  /* --- 5. Variant Selectors --- */
  const variantBtns = document.querySelectorAll('.variant-btn');
  const selectedVariantLabel = document.querySelector('.selected-variant-val');

  if (variantBtns.length > 0) {
    variantBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const siblingBtns = btn.parentElement.querySelectorAll('.variant-btn');
        siblingBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update selection labels
        if (selectedVariantLabel) {
          selectedVariantLabel.textContent = btn.textContent.trim();
        }
      });
    });
  }

  /* --- 6. Collapsible Information Tabs & FAQs --- */
  const collapsibleToggles = document.querySelectorAll('.tab-header, .faq-question');

  collapsibleToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const parent = toggle.parentElement;
      parent.classList.toggle('open');
      
      // FAQ Accordion Mutual Exclusion (Optional - close others on click)
      if (parent.classList.contains('faq-item')) {
        const allFaqItems = document.querySelectorAll('.faq-item');
        allFaqItems.forEach(item => {
          if (item !== parent) {
            item.classList.remove('open');
          }
        });
      }
    });
  });

  /* --- 7. Cart Drawer Operations --- */
  const openCart = () => {
    cartOverlay.classList.add('open');
    cartDrawer.classList.add('open');
    body.classList.add('overflow-hidden');
    renderCart();
  };

  const closeCart = () => {
    cartOverlay.classList.remove('open');
    cartDrawer.classList.remove('open');
    body.classList.remove('overflow-hidden');
  };

  cartToggleBtns.forEach(btn => btn.addEventListener('click', openCart));
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Ajax Cart Logic Functions
  const renderCart = () => {
    const cartList = document.querySelector('.cart-items-list');
    const emptyMsg = document.querySelector('.cart-empty-message');
    const subtotalVal = document.querySelector('.subtotal-val');
    const shippingProgressText = document.querySelector('.shipping-progress-text');
    const shippingBarFill = document.querySelector('.shipping-bar-fill');
    const headerCartBadge = document.querySelector('.cart-badge');
    
    // Update Badge Count
    const totalItemsCount = state.cart.reduce((total, item) => total + item.qty, 0);
    if (headerCartBadge) headerCartBadge.textContent = totalItemsCount;

    if (state.cart.length === 0) {
      if (cartList) cartList.style.display = 'none';
      if (emptyMsg) emptyMsg.style.display = 'block';
      if (subtotalVal) subtotalVal.textContent = '$0.00';
      if (shippingBarFill) shippingBarFill.style.width = '0%';
      if (shippingProgressText) shippingProgressText.innerHTML = 'Add items to qualify for <strong>FREE Shipping</strong>.';
      return;
    }

    if (cartList) cartList.style.display = 'flex';
    if (emptyMsg) emptyMsg.style.display = 'none';

    // Build Cart HTML items
    let cartHTML = '';
    let subtotal = 0;
    
    state.cart.forEach((item, index) => {
      const itemSub = item.price * item.qty;
      subtotal += itemSub;
      
      cartHTML += `
        <div class="cart-item" data-index="${index}">
          <img class="cart-item-img" src="${item.image}" alt="${item.title}">
          <div class="cart-item-details">
            <div>
              <div class="cart-item-name">${item.title}</div>
              <div class="cart-item-variant">${item.variant}</div>
            </div>
            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            <div class="cart-qty-selector">
              <button class="cart-qty-btn qty-minus" data-index="${index}">-</button>
              <span class="cart-qty-val">${item.qty}</span>
              <button class="cart-qty-btn qty-plus" data-index="${index}">+</button>
            </div>
            <button class="cart-item-remove" data-index="${index}">Remove</button>
          </div>
        </div>
      `;
    });

    if (cartList) cartList.innerHTML = cartHTML;

    // Apply Coupon Code adjustments
    if (state.couponApplied) {
      const discountVal = subtotal * state.discountRate;
      subtotal = subtotal - discountVal;
      if (subtotalVal) {
        subtotalVal.innerHTML = `<span style="font-weight: normal; font-size: 0.9em; text-decoration: line-through; color:#888; margin-right: 8px;">$${(subtotal + discountVal).toFixed(2)}</span>$${subtotal.toFixed(2)}`;
      }
    } else {
      if (subtotalVal) subtotalVal.textContent = `$${subtotal.toFixed(2)}`;
    }

    // Shipping progress bar recalculation
    const progressPercent = Math.min((subtotal / state.freeShippingThreshold) * 100, 100);
    if (shippingBarFill) shippingBarFill.style.width = `${progressPercent}%`;
    
    if (shippingProgressText) {
      if (subtotal >= state.freeShippingThreshold) {
        shippingProgressText.innerHTML = '🎉 You qualify for <strong>FREE Standard Shipping</strong>!';
      } else {
        const remaining = (state.freeShippingThreshold - subtotal).toFixed(2);
        shippingProgressText.innerHTML = `Spend <strong>$${remaining} more</strong> to unlock <strong>FREE Shipping</strong>.`;
      }
    }

    // Bind Event Listeners on the newly injected quantities
    bindCartEvents();
  };

  const bindCartEvents = () => {
    const plusBtns = document.querySelectorAll('.qty-plus');
    const minusBtns = document.querySelectorAll('.qty-minus');
    const removeBtns = document.querySelectorAll('.cart-item-remove');

    plusBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index);
        state.cart[index].qty += 1;
        renderCart();
      });
    });

    minusBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index);
        if (state.cart[index].qty > 1) {
          state.cart[index].qty -= 1;
        } else {
          state.cart.splice(index, 1);
        }
        renderCart();
      });
    });

    removeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index);
        state.cart.splice(index, 1);
        renderCart();
      });
    });
  };

  // Add Item to Cart (Standard CTA button handler)
  const handleAddToCart = (e) => {
    e.preventDefault();
    
    // Fetch settings selected on page
    const selectedSizeBtn = document.querySelector('.variant-options-grid .variant-btn.active');
    const selectedQtyInput = document.querySelector('.qty-value');
    
    const size = selectedSizeBtn ? selectedSizeBtn.textContent.trim() : 'M-L';
    const qty = selectedQtyInput ? parseInt(selectedQtyInput.textContent.trim()) : 1;
    const price = 49.00;
    
    // Check if item variant exists in cart, if yes increase qty
    const existingIndex = state.cart.findIndex(item => item.variant === `Black / ${size}`);
    
    if (existingIndex > -1) {
      state.cart[existingIndex].qty += qty;
    } else {
      state.cart.push({
        id: Date.now(),
        title: 'SkinEva Form Shapewear Trunk',
        variant: `Black / ${size}`,
        price: price,
        qty: qty,
        image: 'assets/form_shapewear_trunk.jpg'
      });
    }

    openCart();
  };

  // Bind Add to Cart Buttons
  const standardAddBtn = document.querySelector('.add-to-cart-action');
  const floatingAddBtn = document.querySelector('.floating-add-cart-action');

  if (standardAddBtn) standardAddBtn.addEventListener('click', handleAddToCart);
  if (floatingAddBtn) floatingAddBtn.addEventListener('click', handleAddToCart);

  // Quantity Counter on Main Product Details Panel
  const prodQtyMinus = document.querySelector('.prod-qty-minus');
  const prodQtyPlus = document.querySelector('.prod-qty-plus');
  const prodQtyValue = document.querySelector('.qty-value');

  if (prodQtyMinus && prodQtyPlus && prodQtyValue) {
    prodQtyMinus.addEventListener('click', () => {
      let currentVal = parseInt(prodQtyValue.textContent.trim());
      if (currentVal > 1) {
        prodQtyValue.textContent = currentVal - 1;
      }
    });
    prodQtyPlus.addEventListener('click', () => {
      let currentVal = parseInt(prodQtyValue.textContent.trim());
      prodQtyValue.textContent = currentVal + 1;
    });
  }

  // Discount code application logic
  const discountBtn = document.querySelector('.discount-btn');
  const discountInput = document.querySelector('.discount-input');

  if (discountBtn && discountInput) {
    discountBtn.addEventListener('click', () => {
      const code = discountInput.value.trim().toUpperCase();
      if (code === 'CONFIDENCE10') {
        state.couponApplied = true;
        alert('🎉 Code "CONFIDENCE10" applied successfully! 10% off custom saving activated.');
        discountInput.value = '';
        renderCart();
      } else {
        alert('❌ Invalid Coupon Code. Try entering "CONFIDENCE10" for 10% off.');
      }
    });
  }

  // FBT Bundle Auto Calculations
  const fbtCheckboxes = document.querySelectorAll('.fbt-checkbox');
  const fbtTotalPrice = document.querySelector('.fbt-total-price');
  const fbtBuyBtn = document.querySelector('.fbt-buy-btn');

  const updateFbtTotal = () => {
    let total = 49.00; // Base Slimming Belt price
    fbtCheckboxes.forEach(cb => {
      if (cb.checked) {
        total += parseFloat(cb.dataset.price);
      }
    });
    if (fbtTotalPrice) {
      fbtTotalPrice.textContent = `$${total.toFixed(2)}`;
    }
  };

  if (fbtCheckboxes.length > 0) {
    fbtCheckboxes.forEach(cb => cb.addEventListener('change', updateFbtTotal));
    updateFbtTotal();
  }

  if (fbtBuyBtn) {
    fbtBuyBtn.addEventListener('click', () => {
      // Add all checked FBT items to cart
      state.cart.push({
        id: Date.now(),
        title: 'SkinEva Form Shapewear Trunk',
        variant: 'Black / M-L',
        price: 49.00,
        qty: 1,
        image: 'assets/form_shapewear_trunk.jpg'
      });
      
      fbtCheckboxes.forEach((cb, index) => {
        if (cb.checked) {
          state.cart.push({
            id: Date.now() + index + 1,
            title: cb.dataset.name,
            variant: 'One Size',
            price: parseFloat(cb.dataset.price),
            qty: 1,
            image: cb.dataset.image
          });
        }
      });

      openCart();
    });
  }

  // Ajax Upsell Actions
  document.addEventListener('click', (e) => {
    if (e.target && e.target.classList.contains('cart-upsell-btn')) {
      const btn = e.target;
      state.cart.push({
        id: Date.now(),
        title: btn.dataset.name,
        variant: 'Standard Black',
        price: parseFloat(btn.dataset.price),
        qty: 1,
        image: btn.dataset.image
      });
      renderCart();
    }
  });

  // Reveal Animations on Scroll
  const reveals = document.querySelectorAll('.reveal');
  const revealOnScroll = () => {
    reveals.forEach(rev => {
      const windowHeight = window.innerHeight;
      const elementTop = rev.getBoundingClientRect().top;
      const elementVisible = 120; // threshold
      
      if (elementTop < windowHeight - elementVisible) {
        rev.classList.add('active');
      }
    });
  };
  
  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll(); // Trigger initial
});
