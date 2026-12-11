import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDKuVDHPV1eMI9d_8J2KQhBCHjO0zlnwfM",
  authDomain: "hon-140.firebaseapp.com",
  projectId: "hon-140",
  storageBucket: "hon-140.firebasestorage.app",
  messagingSenderId: "221382760467",
  appId: "1:221382760467:web:84d48329789e73f55287e6",
  measurementId: "G-JJR9WWLZXR"
};

const PAGE_SIZE = 6;

// Each department is an aisle: its number, name and the staples its sign lists (matches server CATEGORY_TERMS).
const AISLES = {
  food: { no: 1, name: 'Food', terms: ['Milk', 'Eggs', 'Bread', 'Rice', 'Pasta', 'Chicken breast', 'Bananas', 'Peanut butter', 'Cereal'] },
  household: { no: 2, name: 'Household', terms: ['Toilet paper', 'Paper towels', 'Trash bags', 'Aluminum foil', 'Storage bags', 'Light bulbs', 'Batteries'] },
  cleaning: { no: 3, name: 'Cleaning', terms: ['Dish soap', 'Laundry detergent', 'All purpose cleaner', 'Bleach', 'Disinfecting wipes', 'Sponges', 'Glass cleaner'] },
  hygiene: { no: 4, name: 'Hygiene', terms: ['Toothpaste', 'Body wash', 'Shampoo', 'Deodorant', 'Bar soap', 'Toothbrush', 'Hand soap'] }
};

const HEART_SVG = (filled) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-9.6-9C.9 8.2 3 4.5 6.7 4.5c2 0 3.6 1.1 4.6 2.7l.7 1.1.7-1.1c1-1.6 2.6-2.7 4.6-2.7 3.7 0 5.8 3.7 4.3 7-2.1 4.4-9.6 9-9.6 9z"/></svg>`;
const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#eef1f5"/>
      <path d="M38 50h44l-4 38H42z" fill="none" stroke="#8b95a7" stroke-width="4" stroke-linejoin="round"/>
      <path d="M50 50v-6a10 10 0 0 1 20 0v6" fill="none" stroke="#8b95a7" stroke-width="4" stroke-linecap="round"/>
    </svg>`
  );

const state = {
  category: 'food',
  page: 1,
  query: '',
  zip: localStorage.getItem('pennycart_zip') || '',
  cityLabel: localStorage.getItem('pennycart_city') || '',
  favorites: JSON.parse(localStorage.getItem('pennycart_favorites') || '[]'),
  user: null,
  wikiImageCache: {}
};

const productListEl = document.getElementById('productList');
const paginationEl = document.getElementById('pagination');
const statusBannerEl = document.getElementById('statusBanner');
const statusTextEl = document.getElementById('statusText');
const favCountEl = document.getElementById('favCount');
const locationDisplayEl = document.getElementById('locationDisplay');
const locationModalEl = document.getElementById('locationModal');
const locationErrorEl = document.getElementById('locationError');

let auth = null;
let db = null;
const isFirebaseConfigured = !FIREBASE_CONFIG.apiKey.startsWith('YOUR_');

if (isFirebaseConfigured) {
  const fbApp = initializeApp(FIREBASE_CONFIG);
  auth = getAuth(fbApp);
  db = getFirestore(fbApp);

  onAuthStateChanged(auth, async (user) => {
    state.user = user;
    updateAuthUI();
    if (user) {
      await loadUserCloudData(user.uid);
      await loadProducts();
    }
  });
}

function updateAuthUI() {
  const signInBtn = document.getElementById('googleSignInBtn');
  const userChip = document.getElementById('userChip');
  if (state.user) {
    signInBtn.classList.add('hidden');
    userChip.classList.remove('hidden');
    const avatarSlot = document.getElementById('userAvatar');
    avatarSlot.innerHTML = '';
    const avatarImg = document.createElement('img');
    avatarImg.alt = '';
    avatarImg.src = state.user.photoURL || FALLBACK_SVG;
    avatarSlot.appendChild(avatarImg);
    document.getElementById('userName').textContent = state.user.displayName || state.user.email;
  } else {
    signInBtn.classList.remove('hidden');
    userChip.classList.add('hidden');
  }
}

async function loadUserCloudData(uid) {
  if (!db) return;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data();
      if (Array.isArray(data.favorites)) {
        state.favorites = data.favorites;
        localStorage.setItem('pennycart_favorites', JSON.stringify(state.favorites));
      }
      if (data.zip) {
        state.zip = data.zip;
        state.cityLabel = data.cityLabel || `ZIP ${data.zip}`;
        localStorage.setItem('pennycart_zip', state.zip);
        localStorage.setItem('pennycart_city', state.cityLabel);
        updateLocationLabel();
      }
      updateFavCount();
    } else {
      await saveUserCloudData();
    }
  } catch (err) {
    console.error('Could not load Firestore profile:', err);
  }
}

async function saveUserCloudData() {
  localStorage.setItem('pennycart_favorites', JSON.stringify(state.favorites));
  if (state.zip) localStorage.setItem('pennycart_zip', state.zip);
  if (state.cityLabel) localStorage.setItem('pennycart_city', state.cityLabel);

  if (db && state.user) {
    try {
      await setDoc(
        doc(db, 'users', state.user.uid),
        {
          favorites: state.favorites,
          zip: state.zip,
          cityLabel: state.cityLabel,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
    } catch (err) {
      console.error('Could not save Firestore profile:', err);
    }
  }
}

document.getElementById('googleSignInBtn').addEventListener('click', async () => {
  if (!isFirebaseConfigured || !auth) {
    alert(
      'Google Sign-In requires a free Firebase project.\n\nPaste your FIREBASE_CONFIG in public/app.js and enable Google Sign-In in Firebase Console.'
    );
    return;
  }
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (err) {
    console.error('Sign-in failed:', err);
  }
});

document.getElementById('signOutBtn').addEventListener('click', async () => {
  if (auth) await signOut(auth);
});

async function resolveStockImages(items) {
  const topicsNeeded = items
    .filter((item) => !item.image && item.wikiTopic && !state.wikiImageCache[item.wikiTopic])
    .map((item) => item.wikiTopic);

  if (topicsNeeded.length === 0) return;

  const uniqueTopics = [...new Set(topicsNeeded)].slice(0, 20);
  try {
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2` +
      `&prop=pageimages&pithumbsize=300&redirects=1&origin=*&titles=${encodeURIComponent(uniqueTopics.join('|'))}`;
    const resp = await fetch(url);
    if (!resp.ok) return;
    const data = await resp.json();

    const normalizedMap = {};
    (data.query?.normalized || []).forEach((n) => (normalizedMap[n.to] = n.from));
    const redirectMap = {};
    (data.query?.redirects || []).forEach((r) => (redirectMap[r.to] = r.from));

    for (const page of data.query?.pages || []) {
      const thumb = page.thumbnail?.source;
      if (!thumb) continue;
      const origTitle = redirectMap[page.title] || normalizedMap[page.title] || page.title;
      state.wikiImageCache[origTitle] = thumb;
      state.wikiImageCache[origTitle.replace(/ /g, '_')] = thumb;
      state.wikiImageCache[page.title] = thumb;
      state.wikiImageCache[page.title.replace(/ /g, '_')] = thumb;
    }
  } catch (err) {
    console.warn('Stock photo lookup skipped:', err.message);
  }
}

function isFavorited(id) {
  return state.favorites.some((fav) => fav.id === id);
}

function updateFavCount() {
  favCountEl.textContent = state.favorites.length;
}

async function toggleFavorite(item) {
  if (isFavorited(item.id)) {
    state.favorites = state.favorites.filter((fav) => fav.id !== item.id);
  } else {
    state.favorites.push(item);
  }
  updateFavCount();
  await saveUserCloudData();

  if (state.category === 'favorites') {
    renderAisleSign();
    renderFavoritesView();
  } else {
    document.querySelectorAll(`.fav-btn[data-id="${CSS.escape(item.id)}"]`).forEach((btn) => {
      const active = isFavorited(item.id);
      btn.classList.toggle('favorited', active);
      btn.classList.remove('pop');
      void btn.offsetWidth;
      if (active) btn.classList.add('pop');
      btn.innerHTML = HEART_SVG(active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }
}

function renderSkeletons(count = 4) {
  productListEl.innerHTML = Array.from({ length: count })
    .map(
      () => `
      <div class="product-card skeleton" aria-hidden="true">
        <div class="sk sk-thumb"></div>
        <div class="sk-body"><div class="sk sk-line long"></div><div class="sk sk-line short"></div></div>
        <div class="sk sk-price"></div>
      </div>`
    )
    .join('');
}

async function loadProducts() {
  renderAisleSign();
  if (state.category === 'favorites') {
    renderFavoritesView();
    return;
  }

  renderSkeletons(4);
  paginationEl.innerHTML = '';

  const params = new URLSearchParams({
    category: state.category,
    page: String(state.page),
    limit: String(PAGE_SIZE)
  });
  if (state.zip) params.set('zip', state.zip);
  if (state.query) params.set('q', state.query);

  try {
    const resp = await fetch(`/api/products?${params.toString()}`);
    const data = await resp.json();

    await resolveStockImages(data.items || []);

    if (data.mode === 'live') {
      statusBannerEl.classList.remove('demo');
      const storeInfo = data.storeLabel ? ` · Nearest Kroger: ${data.storeLabel}` : '';
      setStatus(`${data.totalItems} live prices, cheapest first${state.zip ? ` near ${state.cityLabel || 'ZIP ' + state.zip}` : ''}${storeInfo}`);
    } else {
      statusBannerEl.classList.add('demo');
      // Setup hint is for the site owner, so it goes to the console instead of the page.
      console.info('PennyCart is in demo mode. Add KROGER / SERPAPI keys in the hosting environment for live local prices.');
      if (!data.totalItems && state.query) setStatus(`No matches for "${state.query}"`, { offerZip: false });
      else setStatus(`Sample prices for ${data.totalItems} everyday essential${data.totalItems === 1 ? '' : 's'}, cheapest first`);
    }

    renderProductList(data.items || [], { markCheapest: data.page === 1 && !state.query && data.totalItems > 1 });
    renderPagination(data.page, data.totalPages);
  } catch (err) {
    console.error(err);
    productListEl.innerHTML = `<div class="empty-state"><p>Prices could not load. Check your connection and try again.</p><button type="button" class="ghost-btn" id="retryBtn">Try again</button></div>`;
    document.getElementById('retryBtn').addEventListener('click', loadProducts);
  }
}

async function renderFavoritesView() {
  const sorted = [...state.favorites].sort((a, b) => a.price - b.price);
  await resolveStockImages(sorted);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  state.page = Math.min(state.page, totalPages);
  const start = (state.page - 1) * PAGE_SIZE;
  const pageItems = sorted.slice(start, start + PAGE_SIZE);

  statusBannerEl.classList.remove('demo');
  setStatus(sorted.length > 1 ? `${sorted.length} saved favorites, cheapest first` : sorted.length ? '1 saved favorite' : '', { offerZip: false });

  if (sorted.length === 0) {
    productListEl.innerHTML =
      '<div class="empty-state"><p>Nothing saved yet. Tap the heart on any item to keep it here.</p></div>';
    paginationEl.innerHTML = '';
    return;
  }

  renderProductList(pageItems, { markCheapest: state.page === 1 && sorted.length > 1 });
  renderPagination(state.page, totalPages);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getRetailerClass(retailer = '') {
  const r = retailer.toLowerCase();
  if (r.includes('walmart')) return 'retailer-walmart';
  if (r.includes('kroger')) return 'retailer-kroger';
  if (r.includes('target')) return 'retailer-target';
  if (r.includes('meijer')) return 'retailer-meijer';
  if (r.includes('amazon')) return 'retailer-amazon';
  return 'retailer-default';
}

function formatPriceParts(price) {
  const fixed = Number(price || 0).toFixed(2);
  const [whole, cents] = fixed.split('.');
  return { whole, cents };
}

// "15 oz" -> 5.7¢ / oz. Returns '' when the size has no countable unit.
function unitPrice(price, size = '') {
  const m = String(size).toLowerCase().match(/([\d.]+)\s*(fl oz|oz|lb|gal|ct|rolls?|bars?|pack|boxes|sq ft|yds|pair)/);
  if (!m || !price) return '';
  const qty = parseFloat(m[1]);
  if (!qty) return '';
  const unit = m[2].replace(/s$/, '').replace('boxe', 'box').replace('yd', 'yd');
  const per = price / qty;
  return per < 1 ? `${(per * 100).toFixed(per < 0.1 ? 1 : 0)}¢ / ${unit}` : `$${per.toFixed(2)} / ${unit}`;
}

function renderEmptySearch() {
  const aisle = AISLES[state.category];
  const where = aisle ? `in ${aisle.name}` : 'in any aisle';
  productListEl.innerHTML = `<div class="empty-state"><p>No items match "${escapeHtml(state.query)}" ${where}.</p>
    <div class="empty-actions">${aisle ? '<button type="button" class="ghost-btn" data-act="all">Search all aisles</button>' : ''}<button type="button" class="ghost-btn" data-act="clear">Clear search</button></div></div>`;
  productListEl.querySelector('[data-act="clear"]').addEventListener('click', clearSearch);
  const allBtn = productListEl.querySelector('[data-act="all"]');
  if (allBtn) allBtn.addEventListener('click', () => document.querySelector('.cat-tab[data-category="all"]').click());
}

function clearSearch() {
  state.query = '';
  document.getElementById('searchInput').value = '';
  state.page = 1;
  loadProducts();
}

function renderProductList(items, { markCheapest = false } = {}) {
  if (!items.length) {
    if (state.query) renderEmptySearch();
    else productListEl.innerHTML = '<div class="empty-state"><p>No items here yet.</p></div>';
    return;
  }

  productListEl.innerHTML = '';
  items.forEach((item, index) => {
    const imgSrc = item.image || (item.wikiTopic && state.wikiImageCache[item.wikiTopic]) || FALLBACK_SVG;
    const itemWithResolvedImg = { ...item, image: imgSrc === FALLBACK_SVG ? item.image : imgSrc };
    const favored = isFavorited(item.id);
    const showCategory = state.category === 'all' || state.category === 'favorites' || Boolean(state.query);
    const retailerCls = getRetailerClass(item.retailer);
    const { whole, cents } = formatPriceParts(item.price);

    const card = document.createElement('article');
    card.className = 'product-card';
    const lowest = markCheapest && index === 0;
    const unit = unitPrice(item.price, item.size);
    card.classList.toggle('is-lowest', lowest);
    card.innerHTML = `
      <img class="row-thumb" src="${escapeHtml(imgSrc)}" alt="" loading="lazy" />

      <div class="product-info">
        <a class="product-title" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
          ${escapeHtml(item.title)}<span class="sr-only"> at ${escapeHtml(item.retailer)}, opens in new tab</span>
        </a>
        <p class="product-sub">
          <span class="retailer-name ${retailerCls}">${escapeHtml(item.retailer)}</span>
          ${item.size ? `<span>${escapeHtml(item.size)}</span>` : ''}
          ${unit ? `<span class="unit-price">${unit}</span>` : ''}
          ${showCategory && AISLES[item.category] ? `<span class="aisle-no aisle-${item.category} row-aisle"><span class="sr-only">Aisle </span>${AISLES[item.category].no}</span>` : ''}
        </p>
      </div>

      <div class="price-tag">
        ${lowest ? '<span class="lowest-label">Lowest</span>' : ''}
        <span class="price" aria-label="$${whole}.${cents}${lowest ? ', lowest price' : ''}"><span class="price-currency">$</span>${whole}<span class="price-cents">.${cents}</span></span>
      </div>

      <button
        class="fav-btn ${favored ? 'favorited' : ''}"
        type="button"
        data-id="${escapeHtml(item.id)}"
        aria-label="Save ${escapeHtml(item.title)} to favorites"
        aria-pressed="${favored}"
      >${HEART_SVG(favored)}</button>
    `;

    const imgEl = card.querySelector('img');
    imgEl.addEventListener('error', () => {
      imgEl.src = FALLBACK_SVG;
    });

    card.querySelector('.fav-btn').addEventListener('click', () => {
      toggleFavorite(itemWithResolvedImg);
    });

    productListEl.appendChild(card);
  });
}

function renderPagination(currentPage, totalPages) {
  paginationEl.innerHTML = '';
  if (totalPages <= 1) return;

  const createBtn = (label, targetPage, disabled = false, active = false) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `page-btn ${active ? 'active' : ''}`;
    btn.textContent = label;
    btn.disabled = disabled;
    btn.addEventListener('click', () => {
      state.page = targetPage;
      loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    return btn;
  };

  if (totalPages <= 1) return;
  paginationEl.appendChild(createBtn('Previous', currentPage - 1, currentPage === 1));

  for (let p = 1; p <= totalPages; p++) {
    paginationEl.appendChild(createBtn(String(p), p, false, p === currentPage));
  }

  paginationEl.appendChild(createBtn('Next', currentPage + 1, currentPage === totalPages));
}

// The hanging sign over the list: which aisle you are in and what it stocks.
function renderAisleSign() {
  const signEl = document.getElementById('aisleSign');
  document.body.dataset.aisle = state.category;
  const aisle = AISLES[state.category];
  let html;
  if (aisle) {
    html = `<div class="sign-panel"><span class="sign-no">${aisle.no}</span><h2 class="sign-name">${aisle.name}</h2>
      <ul class="sign-terms">${aisle.terms.map((t) => `<li><button type="button" data-term="${escapeHtml(t)}">${escapeHtml(t)}</button></li>`).join('')}</ul></div>`;
  } else if (state.category === 'all') {
    html = `<div class="sign-panel"><h2 class="sign-name">All aisles</h2>
      <ul class="sign-terms sign-aisles">${Object.entries(AISLES).map(([key, a]) => `<li><button type="button" data-aisle="${key}"><span class="aisle-no aisle-${key}">${a.no}</span>${a.name}</button></li>`).join('')}</ul></div>`;
  } else {
    const n = state.favorites.length;
    html = `<div class="sign-panel"><span class="sign-icon">${HEART_SVG(true)}</span><h2 class="sign-name">Favorites</h2>
      <p class="sign-note">${n ? 'Your shortlist across every aisle' : 'Tap a heart on any item to keep it here'}</p></div>`;
  }
  signEl.innerHTML = html;
  if (signEl.dataset.shown && signEl.dataset.shown !== state.category) {
    signEl.firstElementChild.classList.add('is-swapping');
  }
  signEl.dataset.shown = state.category;
  signEl.querySelectorAll('[data-term]').forEach((btn) =>
    btn.addEventListener('click', () => {
      document.getElementById('searchInput').value = btn.dataset.term;
      state.query = btn.dataset.term;
      state.page = 1;
      loadProducts();
    })
  );
  signEl.querySelectorAll('[data-aisle]').forEach((btn) =>
    btn.addEventListener('click', () => document.querySelector(`.cat-tab[data-category="${btn.dataset.aisle}"]`).click())
  );
}

// Status line, with a gentle ZIP prompt in place of the old pop-up on first visit.
function setStatus(text, { offerZip = true } = {}) {
  statusTextEl.textContent = text;
  const existing = document.getElementById('statusZipBtn');
  if (existing) existing.remove();
  if (offerZip && !state.zip) {
    const btn = document.createElement('button');
    btn.id = 'statusZipBtn';
    btn.type = 'button';
    btn.className = 'status-link';
    btn.textContent = 'Add your ZIP for local stores';
    btn.addEventListener('click', openLocationModal);
    const sep = document.createElement('span');
    sep.className = 'status-sep';
    sep.textContent = ' · ';
    statusTextEl.append(sep, btn);
  }
}

function updateLocationLabel() {
  if (state.cityLabel) {
    locationDisplayEl.textContent = state.cityLabel;
  } else if (state.zip) {
    locationDisplayEl.textContent = `ZIP ${state.zip}`;
  } else {
    locationDisplayEl.textContent = 'Set Location';
  }
}

let lastFocusBeforeModal = null;

function openLocationModal() {
  lastFocusBeforeModal = document.activeElement;
  locationErrorEl.classList.add('hidden');
  locationModalEl.classList.remove('hidden');
  document.getElementById('useGpsBtn').focus();
}

function closeLocationModal() {
  locationModalEl.classList.add('hidden');
  if (lastFocusBeforeModal && lastFocusBeforeModal.isConnected) lastFocusBeforeModal.focus();
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !locationModalEl.classList.contains('hidden')) closeLocationModal();
});

document.getElementById('locationBtn').addEventListener('click', openLocationModal);
document.getElementById('closeLocModalBtn').addEventListener('click', closeLocationModal);
locationModalEl.addEventListener('click', (e) => {
  if (e.target === locationModalEl) closeLocationModal();
});

document.getElementById('zipForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const zipVal = document.getElementById('zipInput').value.trim();
  if (!/^\d{5}$/.test(zipVal)) {
    locationErrorEl.textContent = 'Please enter a valid 5-digit US ZIP code.';
    locationErrorEl.classList.remove('hidden');
    return;
  }
  state.zip = zipVal;
  state.cityLabel = `ZIP ${zipVal}`;
  state.page = 1;
  updateLocationLabel();
  await saveUserCloudData();
  closeLocationModal();
  loadProducts();
});

document.getElementById('useGpsBtn').addEventListener('click', () => {
  if (!navigator.geolocation) {
    locationErrorEl.textContent = 'Geolocation is not supported by your browser. Enter a ZIP code below.';
    locationErrorEl.classList.remove('hidden');
    return;
  }

  const btn = document.getElementById('useGpsBtn');
  btn.textContent = 'Detecting location...';
  btn.disabled = true;

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      try {
        const resp = await fetch(
          `/api/reverse-geocode?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`
        );
        const data = await resp.json();
        if (!data.zip) throw new Error('ZIP not found');

        state.zip = data.zip;
        state.cityLabel = data.city ? `${data.city}, ${data.zip}` : `ZIP ${data.zip}`;
        state.page = 1;
        updateLocationLabel();
        await saveUserCloudData();
        closeLocationModal();
        loadProducts();
      } catch {
        locationErrorEl.textContent = 'Could not detect ZIP code automatically. Please enter it below.';
        locationErrorEl.classList.remove('hidden');
      } finally {
        btn.textContent = 'Use my current location';
        btn.disabled = false;
      }
    },
    () => {
      locationErrorEl.textContent = 'Location permission denied. Please enter your 5-digit ZIP code below.';
      locationErrorEl.classList.remove('hidden');
      btn.textContent = 'Use my current location';
      btn.disabled = false;
    }
  );
});

document.querySelectorAll('.cat-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.cat-tab').forEach((t) => {
      t.classList.remove('active');
      t.removeAttribute('aria-current');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-current', 'true');
    state.category = tab.dataset.category;
    state.page = 1;
    loadProducts();
  });
});

document.getElementById('searchForm').addEventListener('submit', (e) => {
  e.preventDefault();
  state.query = document.getElementById('searchInput').value.trim();
  state.page = 1;
  if (state.category === 'favorites') {
    document.querySelector('.cat-tab[data-category="all"]').click();
  } else {
    loadProducts();
  }
});

document.getElementById('searchInput').addEventListener('search', (e) => {
  if (!e.target.value && state.query) clearSearch();
});

updateFavCount();
updateLocationLabel();
loadProducts();
