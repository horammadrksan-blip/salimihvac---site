/* ==========================================================================
   salimihvac — Vanilla JavaScript Application Logic (Zero Dependencies)
   Handles navigation, search, catalog filters, product detail gallery,
   image fallbacks, scroll animations, and Telegram inquiry/ordering drawer.
   ========================================================================== */

(function () {
  'use strict';

  const STORE = window.SALIMI_STORE || {};
  const CATEGORIES = window.SALIMI_CATEGORIES || [];
  const PRODUCTS = window.SALIMI_PRODUCTS || [];
  const STORAGE_KEY = 'salimihvac_inquiry_cart_v1';
  const CUSTOMER_KEY = 'salimihvac_customer_v1';

  /* ------------------------------------------------------------------------
     Crisp Inline SVG Icons (never fail offline or on slow font CDNs)
     ------------------------------------------------------------------------ */
  const ICONS = {
    snowflake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5M2 12l2.5-2.5M2 12l2.5 2.5M22 12l-2.5-2.5M22 12l-2.5 2.5"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M12 2c2.5 3.5 6 6.2 6 10.5a6 6 0 1 1-12 0c0-2.5 1.3-4.8 3-6.5.2 1.8 1.2 3 2.5 3.2C11.2 6.8 11.4 4.2 12 2z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    telegram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.4c.3-1.2-.8-2.2-1.9-1.7L2.6 9.5c-1.2.5-1.1 2.2.1 2.6l4.4 1.4 1.7 5.3c.3 1 1.6 1.2 2.3.5l2.5-2.5 4.6 3.4c.9.7 2.2.2 2.4-.9l3.3-14.9zM8.5 13.1l9.5-5.9c.2-.1.4.2.2.3l-7.8 7.1-.3 3.2-1.6-4.7z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M6 2L3 6v14a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"><path d="M12 5v14M5 12h14"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><rect x="9" y="9" width="13" height="13"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"><path d="M20 6L9 17l-5-5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v9"/></svg>',
    support: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M3 9l2-5h14l2 5"/><path d="M4 9v11h16V9M9 20v-6h6v6"/></svg>',
    factory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M2 20h20V8l-6 4V8l-6 4V4H2v16z"/><path d="M6 16h2M10 16h2M14 16h2"/></svg>',
    searchOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8M8.5 8.5l5 5M13.5 8.5l-5 5"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M12 9v4M12 17h.01M10.3 3.9L1.8 18.2A1.5 1.5 0 0 0 3.1 20.5h17.8a1.5 1.5 0 0 0 1.3-2.3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3V10.5z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>'
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toFaDigits(num) {
    const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(num).replace(/\d/g, function (d) {
      return map[Number(d)];
    });
  }

  function getImage(key) {
    return (STORE.images && STORE.images[key]) || '';
  }

  function getProductById(id) {
    return PRODUCTS.find(function (p) { return p.id === id; }) || null;
  }

  function getCategoryById(id) {
    return CATEGORIES.find(function (c) { return c.id === id; }) || null;
  }

  function buildTelegramUrl(message) {
    const handle = String(STORE.telegramUsername || 'salimihvac').replace(/^@/, '').trim();
    return 'https://t.me/' + encodeURIComponent(handle) + '?text=' + encodeURIComponent(message);
  }

  function getIconSvg(name, cls) {
    return '<span class="icon ' + (cls || 'icon-md') + '" aria-hidden="true">' + (ICONS[name] || '') + '</span>';
  }

  /* ------------------------------------------------------------------------
     Zero-Broken-Image Fallback Handler
     ------------------------------------------------------------------------ */
  function applyImageFallback(img) {
    if (!img || img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    const isCooling = img.dataset.group === 'cooling';
    const wrap = document.createElement('div');
    wrap.className = 'img-fallback ' + (isCooling ? 'is-cooling' : 'is-heating');
    const iconName = isCooling ? 'snowflake' : 'flame';
    const label = img.getAttribute('alt') || STORE.brandFa || 'salimihvac';
    wrap.innerHTML = getIconSvg(iconName, 'icon-2xl') + '<span>' + escapeHtml(label) + '</span>';
    img.replaceWith(wrap);
  }

  function bindImageFallbacks(root) {
    const scope = root || document;
    scope.querySelectorAll('img').forEach(function (img) {
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.addEventListener('error', function () {
        applyImageFallback(img);
      });
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
        applyImageFallback(img);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Toast Feedback
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById('salimi-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'salimi-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = getIconSvg('check', 'icon-sm accent-orange') + '<span>' + escapeHtml(message) + '</span>';
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Inquiry Cart State (localStorage)
     ------------------------------------------------------------------------ */
  function readCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeCart(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      /* ignore storage quota errors */
    }
    updateCartBadges();
    renderDrawer();
  }

  function readCustomer() {
    try {
      const raw = localStorage.getItem(CUSTOMER_KEY);
      return raw ? JSON.parse(raw) : { name: '', phone: '', city: 'سنندج', note: '' };
    } catch (e) {
      return { name: '', phone: '', city: 'سنندج', note: '' };
    }
  }

  function writeCustomer(data) {
    try {
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify(data));
    } catch (e) {
      /* ignore */
    }
  }

  function addToCart(productId, openAfter) {
    const product = getProductById(productId);
    if (!product) return;
    const cart = readCart();
    const existing = cart.find(function (item) { return item.id === productId; });
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }
    writeCart(cart);
    showToast('«' + product.title + '» به سبد استعلام تلگرام اضافه شد.');
    if (openAfter) openDrawer();
  }

  function updateQty(productId, delta) {
    const cart = readCart();
    const next = [];
    cart.forEach(function (item) {
      if (item.id === productId) {
        const q = item.qty + delta;
        if (q > 0) next.push({ id: item.id, qty: q });
      } else {
        next.push(item);
      }
    });
    writeCart(next);
  }

  function removeFromCart(productId) {
    const cart = readCart().filter(function (item) { return item.id !== productId; });
    writeCart(cart);
  }

  function clearCart() {
    writeCart([]);
  }

  function getTotalCartCount() {
    return readCart().reduce(function (sum, item) { return sum + (item.qty || 1); }, 0);
  }

  function updateCartBadges() {
    const count = getTotalCartCount();
    document.querySelectorAll('[data-cart-badge]').forEach(function (badge) {
      badge.textContent = toFaDigits(count);
      badge.classList.toggle('is-empty', count === 0);
    });
  }

  function buildCartMessage() {
    const cart = readCart();
    const customer = readCustomer();
    const lines = ['سلام، درخواست استعلام قیمت و ثبت سفارش از سایت salimihvac دارم:'];
    if (cart.length > 0) {
      lines.push('');
      lines.push('محصولات انتخاب‌شده:');
      cart.forEach(function (item, idx) {
        const p = getProductById(item.id);
        if (!p) return;
        lines.push((idx + 1) + '. ' + p.title + ' (' + p.categoryName + ') — تعداد: ' + item.qty);
      });
    } else {
      lines.push('');
      lines.push('نیاز به مشاوره و استعلام قیمت تجهیزات گرمایشی و سرمایشی دارم.');
    }
    if (customer.name) lines.push('', 'نام: ' + customer.name);
    if (customer.phone) lines.push('شماره تماس: ' + customer.phone);
    if (customer.city) lines.push('شهر: ' + customer.city);
    if (customer.note) lines.push('توضیحات: ' + customer.note);
    return lines.join('\n');
  }

  function buildSingleProductTelegramUrl(product) {
    const msg = [
      'سلام، درخواست استعلام قیمت و سفارش محصول زیر را از فروشگاه salimihvac دارم:',
      '',
      'محصول: ' + product.title,
      'دسته‌بندی: ' + product.categoryName,
      'لطفاً موجودی و قیمت روز را اعلام بفرمایید.'
    ].join('\n');
    return buildTelegramUrl(msg);
  }

  /* ------------------------------------------------------------------------
     Inquiry / Telegram Drawer UI (Injected once on every page)
     ------------------------------------------------------------------------ */
  function ensureDrawerMarkup() {
    if (document.getElementById('inquiry-drawer')) return;
    const backdrop = document.createElement('div');
    backdrop.id = 'drawer-backdrop';
    backdrop.className = 'drawer-backdrop';
    backdrop.setAttribute('data-close-drawer', '');

    const drawer = document.createElement('aside');
    drawer.id = 'inquiry-drawer';
    drawer.className = 'inquiry-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'سبد استعلام و سفارش در تلگرام');
    drawer.innerHTML =
      '<div class="drawer-header">' +
        '<div class="drawer-title">' + getIconSvg('telegram', 'icon-md') + '<span>سبد استعلام و سفارش تلگرام</span></div>' +
        '<button type="button" class="drawer-close" aria-label="بستن" data-close-drawer>' + getIconSvg('close', 'icon-md') + '</button>' +
      '</div>' +
      '<div class="drawer-body">' +
        '<div id="drawer-items-container"></div>' +
        '<div class="form-stack">' +
          '<div class="form-row-2">' +
            '<div class="field">' +
              '<label for="inq-name">نام و نام خانوادگی</label>' +
              '<input id="inq-name" class="input" type="text" placeholder="مثال: آرمان محمدی">' +
            '</div>' +
            '<div class="field">' +
              '<label for="inq-phone">شماره تماس</label>' +
              '<input id="inq-phone" class="input ltr mono" type="tel" placeholder="09180000000" style="text-align:right">' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="inq-city">شهر / محدوده تحویل</label>' +
            '<input id="inq-city" class="input" type="text" placeholder="مثال: سنندج">' +
          '</div>' +
          '<div class="field">' +
            '<label for="inq-note">توضیحات (متراژ محیط، ظرفیت مدنظر...)</label>' +
            '<textarea id="inq-note" class="textarea" rows="2" placeholder="اطلاعات تکمیلی سفارش یا سوال فنی..."></textarea>' +
          '</div>' +
        '</div>' +
        '<div class="field">' +
          '<label>پیش‌نمایش پیام تلگرام</label>' +
          '<div id="drawer-msg-preview" class="drawer-preview"></div>' +
        '</div>' +
      '</div>' +
      '<div class="drawer-footer">' +
        '<a id="drawer-telegram-link" class="btn btn-telegram btn-block" href="#" target="_blank" rel="noopener noreferrer">' +
          getIconSvg('telegram', 'icon-md') +
          '<span>ارسال سفارش در تلگرام</span>' +
        '</a>' +
        '<div class="drawer-footer-row">' +
          '<button type="button" id="drawer-copy-btn" class="btn btn-outline btn-sm">' +
            getIconSvg('copy', 'icon-sm') +
            '<span>کپی متن</span>' +
          '</button>' +
          '<a class="btn btn-orange btn-orange-dark btn-sm" href="' + escapeHtml(STORE.phoneHref || 'tel:09187902831') + '">' +
            getIconSvg('phone', 'icon-sm') +
            '<span>تماس مستقیم</span>' +
          '</a>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    const customer = readCustomer();
    ['name', 'phone', 'city', 'note'].forEach(function (field) {
      const input = document.getElementById('inq-' + field);
      if (!input) return;
      input.value = customer[field] || '';
      input.addEventListener('input', function () {
        const next = readCustomer();
        next[field] = input.value.trim();
        writeCustomer(next);
        updateDrawerPreview();
      });
    });

    const copyBtn = document.getElementById('drawer-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        copyText(buildCartMessage(), 'متن سفارش کپی شد. می‌توانید در تلگرام ارسال کنید.');
      });
    }
  }

  function updateDrawerPreview() {
    const preview = document.getElementById('drawer-msg-preview');
    const tgLink = document.getElementById('drawer-telegram-link');
    const msg = buildCartMessage();
    if (preview) preview.textContent = msg;
    if (tgLink) tgLink.href = buildTelegramUrl(msg);
  }

  function renderDrawer() {
    ensureDrawerMarkup();
    const container = document.getElementById('drawer-items-container');
    if (!container) return;
    const cart = readCart();

    if (cart.length === 0) {
      container.innerHTML =
        '<div class="drawer-empty">' +
          getIconSvg('bag', 'icon-xl') +
          '<div>سبد استعلام شما در حال حاضر خالی است.</div>' +
          '<div style="font-size:12.5px">محصولی را از کاتالوگ اضافه کنید یا همین حالا برای مشاوره مستقیم به تلگرام پیام دهید.</div>' +
          '<a href="./products.html" class="btn btn-primary btn-sm">مشاهده کاتالوگ محصولات</a>' +
        '</div>';
    } else {
      let html = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">' +
        '<span style="font-size:13px;font-weight:700;color:var(--primary)">اقلام انتخاب‌شده (' + toFaDigits(getTotalCartCount()) + ')</span>' +
        '<button type="button" class="remove-btn" id="drawer-clear-btn">پاک کردن همه</button>' +
      '</div><div class="drawer-items">';

      cart.forEach(function (item) {
        const p = getProductById(item.id);
        if (!p) return;
        html +=
          '<div class="drawer-item">' +
            '<img class="drawer-item-img" src="' + escapeHtml(getImage(p.imageKey)) + '" alt="' + escapeHtml(p.title) + '" data-group="' + escapeHtml(p.group) + '">' +
            '<div class="drawer-item-info">' +
              '<a class="drawer-item-title" href="./product.html?id=' + encodeURIComponent(p.id) + '">' + escapeHtml(p.title) + '</a>' +
              '<span class="drawer-item-cat">' + escapeHtml(p.categoryName) + '</span>' +
              '<div class="drawer-item-controls">' +
                '<div class="qty-stepper">' +
                  '<button type="button" class="qty-btn" data-qty-minus="' + escapeHtml(p.id) + '" aria-label="کاهش تعداد">−</button>' +
                  '<span class="qty-val">' + toFaDigits(item.qty) + '</span>' +
                  '<button type="button" class="qty-btn" data-qty-plus="' + escapeHtml(p.id) + '" aria-label="افزایش تعداد">+</button>' +
                '</div>' +
                '<button type="button" class="remove-btn" data-remove-item="' + escapeHtml(p.id) + '">حذف</button>' +
              '</div>' +
            '</div>' +
          '</div>';
      });
      html += '</div>';
      container.innerHTML = html;

      bindImageFallbacks(container);

      const clearBtn = document.getElementById('drawer-clear-btn');
      if (clearBtn) clearBtn.addEventListener('click', clearCart);

      container.querySelectorAll('[data-qty-plus]').forEach(function (btn) {
        btn.addEventListener('click', function () { updateQty(btn.getAttribute('data-qty-plus'), 1); });
      });
      container.querySelectorAll('[data-qty-minus]').forEach(function (btn) {
        btn.addEventListener('click', function () { updateQty(btn.getAttribute('data-qty-minus'), -1); });
      });
      container.querySelectorAll('[data-remove-item]').forEach(function (btn) {
        btn.addEventListener('click', function () { removeFromCart(btn.getAttribute('data-remove-item')); });
      });
    }

    updateDrawerPreview();
  }

  function openDrawer() {
    ensureDrawerMarkup();
    renderDrawer();
    document.getElementById('drawer-backdrop').classList.add('is-open');
    document.getElementById('inquiry-drawer').classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    const backdrop = document.getElementById('drawer-backdrop');
    const drawer = document.getElementById('inquiry-drawer');
    if (backdrop) backdrop.classList.remove('is-open');
    if (drawer) drawer.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (e) {
      showToast('امکان کپی خودکار وجود نداشت.');
    }
    ta.remove();
  }

  /* ------------------------------------------------------------------------
     Product Card HTML Renderer
     ------------------------------------------------------------------------ */
  function renderProductCard(product, options) {
    const opts = options || {};
    const tagClass = product.group === 'cooling' ? 'tag-cooling' : 'tag-heating';
    const cardClass = 'product-card' + (opts.tinted ? ' is-tinted' : '');
    const tgUrl = buildSingleProductTelegramUrl(product);
    return (
      '<article class="' + cardClass + '" data-product-id="' + escapeHtml(product.id) + '">' +
        '<a class="product-media" href="./product.html?id=' + encodeURIComponent(product.id) + '">' +
          '<img src="' + escapeHtml(getImage(product.imageKey)) + '" alt="' + escapeHtml(product.title) + '" data-group="' + escapeHtml(product.group) + '" loading="lazy">' +
        '</a>' +
        '<div class="product-body">' +
          '<span class="tag ' + tagClass + '">' + escapeHtml(product.tag) + '</span>' +
          '<h3 class="product-title"><a href="./product.html?id=' + encodeURIComponent(product.id) + '">' + escapeHtml(product.title) + '</a></h3>' +
          '<p class="product-desc">' + escapeHtml(product.shortDesc) + '</p>' +
          '<footer class="product-footer">' +
            '<div class="product-footer-top">' +
              '<span class="product-inquiry-label">استعلام قیمت</span>' +
              '<a class="btn btn-primary btn-sm" href="./product.html?id=' + encodeURIComponent(product.id) + '">مشاهده محصول</a>' +
            '</div>' +
            '<div class="product-actions-row">' +
              '<a class="btn btn-telegram-soft btn-sm" href="' + escapeHtml(tgUrl) + '" target="_blank" rel="noopener noreferrer">' +
                getIconSvg('telegram', 'icon-sm') +
                '<span>سفارش در تلگرام</span>' +
              '</a>' +
              '<button type="button" class="btn btn-outline btn-sm" data-add-inquiry="' + escapeHtml(product.id) + '" aria-label="افزودن به سبد استعلام" title="افزودن به سبد استعلام">' +
                getIconSvg('plus', 'icon-sm') +
              '</button>' +
            '</div>' +
          '</footer>' +
        '</div>' +
      '</article>'
    );
  }

  /* ------------------------------------------------------------------------
     Page Initializers
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const featuredContainer = document.getElementById('featured-products-grid');
    if (!featuredContainer) return;
    const featured = PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 4);
    featuredContainer.innerHTML = featured.map(function (p) {
      return renderProductCard(p, { tinted: true });
    }).join('');
    bindImageFallbacks(featuredContainer);
  }

  function initCatalogPage() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;

    const sidebarList = document.getElementById('category-filters');
    const mobileChips = document.getElementById('mobile-category-chips');
    const searchInput = document.getElementById('catalog-search');
    const sortSelect = document.getElementById('catalog-sort');
    const countEl = document.getElementById('product-count');
    const emptyEl = document.getElementById('catalog-empty');
    const titleEl = document.getElementById('catalog-page-title');
    const descEl = document.getElementById('catalog-page-desc');

    const params = new URLSearchParams(window.location.search);
    let activeCat = params.get('category') || 'all';
    if (activeCat !== 'all' && !getCategoryById(activeCat)) {
      activeCat = 'all';
    }
    const initialQ = params.get('q') || '';
    if (searchInput && initialQ) searchInput.value = initialQ;

    function buildFilterButtons() {
      if (sidebarList) {
        let html = '<button type="button" class="filter-btn" data-cat="all"><span>همه محصولات</span><span class="filter-count">' + toFaDigits(PRODUCTS.length) + '</span></button>';
        CATEGORIES.forEach(function (cat) {
          const cnt = PRODUCTS.filter(function (p) { return p.categoryId === cat.id; }).length;
          html += '<button type="button" class="filter-btn" data-cat="' + escapeHtml(cat.id) + '"><span>' + escapeHtml(cat.name) + '</span><span class="filter-count">' + toFaDigits(cnt) + '</span></button>';
        });
        sidebarList.innerHTML = html;
      }

      if (mobileChips) {
        let chipsHtml = '<button type="button" class="chip-btn" data-cat="all">همه محصولات</button>';
        CATEGORIES.forEach(function (cat) {
          chipsHtml += '<button type="button" class="chip-btn" data-cat="' + escapeHtml(cat.id) + '">' + escapeHtml(cat.name) + '</button>';
        });
        mobileChips.innerHTML = chipsHtml;
      }

      document.querySelectorAll('[data-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeCat = btn.getAttribute('data-cat') || 'all';
          const url = new URL(window.location.href);
          if (activeCat === 'all') {
            url.searchParams.delete('category');
          } else {
            url.searchParams.set('category', activeCat);
          }
          window.history.replaceState({}, '', url.toString());
          update();
        });
      });
    }

    function update() {
      document.querySelectorAll('[data-cat]').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-cat') === activeCat);
      });

      const activeCatObj = activeCat === 'all' ? null : getCategoryById(activeCat);
      if (titleEl) {
        titleEl.textContent = activeCatObj ? activeCatObj.name : 'کاتالوگ محصولات گرمایشی و سرمایشی';
      }
      if (descEl) {
        descEl.textContent = activeCatObj
          ? activeCatObj.description
          : 'فیلتر بر اساس دسته‌بندی، جستجوی سریع و سفارش مستقیم از طریق تلگرام یا تماس تلفنی';
      }

      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let list = PRODUCTS.filter(function (p) {
        const matchCat = activeCat === 'all' || p.categoryId === activeCat;
        const haystack = (p.title + ' ' + p.categoryName + ' ' + p.tag + ' ' + p.shortDesc).toLowerCase();
        const matchQ = !q || haystack.indexOf(q) !== -1;
        return matchCat && matchQ;
      });

      const sortVal = sortSelect ? sortSelect.value : 'default';
      if (sortVal === 'cooling') {
        list = list.slice().sort(function (a, b) {
          return a.group === b.group ? 0 : (a.group === 'cooling' ? -1 : 1);
        });
      } else if (sortVal === 'heating') {
        list = list.slice().sort(function (a, b) {
          return a.group === b.group ? 0 : (a.group === 'heating' ? -1 : 1);
        });
      }

      if (countEl) {
        countEl.textContent = toFaDigits(list.length) + ' محصول نمایش داده شده';
      }

      if (list.length === 0) {
        grid.classList.add('hidden');
        if (emptyEl) emptyEl.classList.remove('hidden');
      } else {
        if (emptyEl) emptyEl.classList.add('hidden');
        grid.classList.remove('hidden');
        grid.innerHTML = list.map(function (p) { return renderProductCard(p); }).join('');
        bindImageFallbacks(grid);
      }
    }

    buildFilterButtons();
    if (searchInput) searchInput.addEventListener('input', update);
    if (sortSelect) sortSelect.addEventListener('change', update);
    const resetBtn = document.getElementById('catalog-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeCat = 'all';
        if (searchInput) searchInput.value = '';
        if (sortSelect) sortSelect.value = 'default';
        update();
      });
    }
    update();
  }

  function initProductDetailPage() {
    const root = document.getElementById('pdp-root');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const product = getProductById(id) || PRODUCTS[0];
    if (!product) return;

    document.title = product.title + ' — salimihvac';

    const breadcrumbCat = document.getElementById('pdp-bc-cat');
    const breadcrumbName = document.getElementById('pdp-bc-name');
    if (breadcrumbCat) {
      breadcrumbCat.textContent = product.categoryName;
      breadcrumbCat.href = './products.html?category=' + encodeURIComponent(product.categoryId);
    }
    if (breadcrumbName) breadcrumbName.textContent = product.title;

    const galleryPool = [
      { src: getImage(product.imageKey), alt: product.title },
      { src: getImage('hero'), alt: 'تجهیزات فروشگاه salimihvac' },
      { src: getImage(product.group === 'cooling' ? 'evaporative' : 'mushroom'), alt: 'نمای مکمل تجهیزات' },
      { src: getImage(product.group === 'cooling' ? 'splitAc' : 'industrial'), alt: 'گروه محصولات مرتبط' }
    ];

    const mainImg = document.getElementById('pdp-main-image');
    const thumbsWrap = document.getElementById('pdp-thumbs');
    if (mainImg) {
      mainImg.src = galleryPool[0].src;
      mainImg.alt = product.title;
      mainImg.dataset.group = product.group;
    }
    if (thumbsWrap) {
      thumbsWrap.innerHTML = galleryPool.map(function (item, i) {
        return (
          '<button type="button" class="thumb-btn' + (i === 0 ? ' is-active' : '') + '" data-thumb-src="' + escapeHtml(item.src) + '" data-thumb-alt="' + escapeHtml(item.alt) + '" aria-label="نمای ' + toFaDigits(i + 1) + '">' +
            '<img src="' + escapeHtml(item.src) + '" alt="' + escapeHtml(item.alt) + '" data-group="' + escapeHtml(product.group) + '">' +
          '</button>'
        );
      }).join('');
      bindImageFallbacks(thumbsWrap);

      thumbsWrap.querySelectorAll('.thumb-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (mainImg) {
            mainImg.style.opacity = '0.3';
            setTimeout(function () {
              mainImg.src = btn.getAttribute('data-thumb-src');
              mainImg.alt = btn.getAttribute('data-thumb-alt');
              mainImg.style.opacity = '1';
            }, 90);
          }
          thumbsWrap.querySelectorAll('.thumb-btn').forEach(function (t) { t.classList.remove('is-active'); });
          btn.classList.add('is-active');
        });
      });
    }

    const tagEl = document.getElementById('pdp-category-tag');
    if (tagEl) {
      tagEl.textContent = 'دسته‌بندی: ' + product.categoryName;
      tagEl.className = 'tag ' + (product.group === 'cooling' ? 'tag-cooling' : 'tag-heating');
    }

    const titleEl = document.getElementById('pdp-title');
    if (titleEl) titleEl.textContent = product.title;

    const descEl = document.getElementById('pdp-desc');
    if (descEl) descEl.textContent = product.fullDesc;

    const tgBtn = document.getElementById('pdp-telegram-btn');
    if (tgBtn) tgBtn.href = buildSingleProductTelegramUrl(product);

    const addBtn = document.getElementById('pdp-add-inquiry-btn');
    if (addBtn) {
      addBtn.setAttribute('data-add-inquiry', product.id);
    }

    const specsWrap = document.getElementById('pdp-specs');
    if (specsWrap && product.specs) {
      specsWrap.innerHTML = Object.keys(product.specs).map(function (key) {
        return (
          '<div class="specs-row">' +
            '<span class="specs-key">' + escapeHtml(key) + '</span>' +
            '<span class="specs-val">' + escapeHtml(product.specs[key]) + '</span>' +
          '</div>'
        );
      }).join('');
    }

    const relatedGrid = document.getElementById('pdp-related-grid');
    if (relatedGrid) {
      const sameCat = PRODUCTS.filter(function (p) { return p.id !== product.id && p.categoryId === product.categoryId; });
      const others = PRODUCTS.filter(function (p) { return p.id !== product.id && p.categoryId !== product.categoryId; });
      const related = sameCat.concat(others).slice(0, 3);
      relatedGrid.innerHTML = related.map(function (p) { return renderProductCard(p); }).join('');
      bindImageFallbacks(relatedGrid);
    }

    bindImageFallbacks(root);
  }

  function initSearchPage() {
    const grid = document.getElementById('search-results-grid');
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const input = document.getElementById('search-page-input');
    const queryLabel = document.getElementById('search-query-label');
    const countLabel = document.getElementById('search-results-count');
    const emptyEl = document.getElementById('search-empty-state');

    let q = (params.get('q') || 'هیتر').trim();
    if (input) input.value = q;

    function run(query) {
      const trimmed = (query || '').trim();
      const lower = trimmed.toLowerCase();
      if (queryLabel) queryLabel.textContent = trimmed || 'همه محصولات';

      const matches = PRODUCTS.filter(function (p) {
        if (!lower) return true;
        const text = (p.title + ' ' + p.categoryName + ' ' + p.tag + ' ' + p.shortDesc).toLowerCase();
        return text.indexOf(lower) !== -1;
      });

      if (countLabel) countLabel.textContent = toFaDigits(matches.length);

      if (matches.length === 0) {
        grid.classList.add('hidden');
        if (emptyEl) emptyEl.classList.remove('hidden');
      } else {
        if (emptyEl) emptyEl.classList.add('hidden');
        grid.classList.remove('hidden');
        grid.innerHTML = matches.map(function (p) { return renderProductCard(p); }).join('');
        bindImageFallbacks(grid);
      }

      const url = new URL(window.location.href);
      if (trimmed) {
        url.searchParams.set('q', trimmed);
      } else {
        url.searchParams.delete('q');
      }
      window.history.replaceState({}, '', url.toString());
    }

    const searchForm = document.getElementById('search-page-form');
    if (searchForm && input) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        run(input.value);
      });
    }

    document.querySelectorAll('[data-quick-query]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const val = btn.getAttribute('data-quick-query') || '';
        if (input) input.value = val;
        run(val);
      });
    });

    run(q);
  }

  function initContactPage() {
    const form = document.getElementById('contact-inquiry-form');
    if (!form) return;

    const successBox = document.getElementById('contact-success');
    const tgSendLink = document.getElementById('contact-telegram-send');
    const copyBtn = document.getElementById('contact-copy-btn');
    let lastMsg = '';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = (document.getElementById('full-name').value || '').trim();
      const phone = (document.getElementById('phone').value || '').trim();
      const category = (document.getElementById('category').value || '').trim();
      const message = (document.getElementById('message').value || '').trim();

      lastMsg = [
        'سلام، درخواست مشاوره و استعلام قیمت از فرم تماس سایت salimihvac:',
        '',
        'نام: ' + name,
        'شماره تماس: ' + phone,
        'دسته‌بندی تجهیزات: ' + category,
        message ? 'توضیحات: ' + message : ''
      ].filter(Boolean).join('\n');

      if (tgSendLink) tgSendLink.href = buildTelegramUrl(lastMsg);
      if (successBox) successBox.classList.remove('hidden');
      showToast('درخواست شما آماده ارسال در تلگرام یا تماس مستقیم است.');
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!lastMsg) return;
        copyText(lastMsg, 'متن پیام مشاوره کپی شد.');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Global Header, Drawer, Search, and Scroll Reveal Setup
     ------------------------------------------------------------------------ */
  function initGlobalUI() {
    // Sticky glass scroll state
    const header = document.querySelector('.site-header');
    if (header) {
      const onScroll = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    // Mobile drawer toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const navDrawer = document.getElementById('mobile-nav-drawer');
    if (menuBtn && navDrawer) {
      menuBtn.addEventListener('click', function () {
        const isOpen = navDrawer.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
        menuBtn.innerHTML = getIconSvg(isOpen ? 'close' : 'menu', 'icon-lg');
      });
      navDrawer.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          navDrawer.classList.remove('is-open');
          menuBtn.setAttribute('aria-expanded', 'false');
          menuBtn.innerHTML = getIconSvg('menu', 'icon-lg');
        });
      });
    }

    // Delegated clicks for cart/drawer actions
    document.addEventListener('click', function (e) {
      const addTrigger = e.target.closest('[data-add-inquiry]');
      if (addTrigger) {
        e.preventDefault();
        addToCart(addTrigger.getAttribute('data-add-inquiry'), true);
        return;
      }
      if (e.target.closest('[data-open-drawer]')) {
        e.preventDefault();
        openDrawer();
        return;
      }
      if (e.target.closest('[data-close-drawer]')) {
        e.preventDefault();
        closeDrawer();
      }
    });

    // Escape closes drawer / mobile nav
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeDrawer();
        if (navDrawer && navDrawer.classList.contains('is-open')) {
          navDrawer.classList.remove('is-open');
          if (menuBtn) {
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.innerHTML = getIconSvg('menu', 'icon-lg');
          }
        }
      }
    });

    // Header search forms redirect safely to search.html
    document.querySelectorAll('form[data-global-search]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const input = form.querySelector('input[type="search"]');
        const q = (input ? input.value : '').trim();
        window.location.href = './search.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      });
    });

    // Scroll reveal animation
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length > 0) {
      if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
        reveals.forEach(function (el) { observer.observe(el); });
      } else {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
      }
    }

    updateCartBadges();
    bindImageFallbacks(document);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initGlobalUI();
    initHomePage();
    initCatalogPage();
    initProductDetailPage();
    initSearchPage();
    initContactPage();
  });
})();
