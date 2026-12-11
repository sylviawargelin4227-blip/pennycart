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
const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="#f1f5f9"/>
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="36">🛍️</text>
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
    document.getElementById('userAvatar').src = state.user.photoURL || FALLBACK_SVG;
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
    renderFavoritesView();
  } else {
    document.querySelectorAll(`.fav-btn[data-id="${CSS.escape(item.id)}"]`).forEach((btn) => {
      const active = isFavorited(item.id);
      btn.classList.toggle('favorited', active);
      btn.classList.remove('pop');
      void btn.offsetWidth;
      if (active) btn.classList.add('pop');
      btn.textContent = active ? '♥' : '♡';
      btn.setAttribute('aria-pressed', String(active));
    });
  }
}

function renderSkeletons(count = 4) {
  productListEl.innerHTML = Array.from({ length: count })
    .map(
      () => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="sk-box sk-circle"></div>
        <div class="sk-box sk-thumb"></div>
        <div class="sk-body">
          <div class="sk-line short"></div>
          <div class="sk-line long"></div>
          <div class="sk-line med"></div>
        </div>
        <div class="sk-box sk-price"></div>
      </div>`
    )
    .join('');
}

async function loadProducts() {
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
      setStatus(`${data.totalItems} live prices${state.zip ? ` near ${state.cityLabel || 'ZIP ' + state.zip}` : ''}${storeInfo}`);
    } else {
      statusBannerEl.classList.add('demo');
      // Setup hint is for the site owner, so it goes to the console instead of the page.
      console.info('PennyCart is in demo mode. Add KROGER / SERPAPI keys in the hosting environment for live local prices.');
      setStatus(`Showing sample prices for ${data.totalItems} everyday essentials`);
    }

    renderProductList(data.items || []);
    renderPagination(data.page, data.totalPages);
  } catch (err) {
    console.error(err);
    productListEl.innerHTML = '<div class="empty-state">Unable to load products right now. Please try again.</div>';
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
  setStatus(`${sorted.length} saved favorite${sorted.length === 1 ? '' : 's'}`, { offerZip: false });

  if (sorted.length === 0) {
    productListEl.innerHTML =
      '<div class="empty-state">You have no saved favorites yet. Click the ❤️ next to any product photo to save it here!</div>';
    paginationEl.innerHTML = '';
    return;
  }

  renderProductList(pageItems);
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

function renderProductList(items) {
  if (!items.length) {
    productListEl.innerHTML = '<div class="empty-state">No matching products found. Try another search term.</div>';
    return;
  }

  productListEl.innerHTML = '';
  for (const item of items) {
    const imgSrc = item.image || (item.wikiTopic && state.wikiImageCache[item.wikiTopic]) || FALLBACK_SVG;
    const itemWithResolvedImg = { ...item, image: imgSrc === FALLBACK_SVG ? item.image : imgSrc };
    const favored = isFavorited(item.id);
    const showCategory = state.category === 'all' || state.category === 'favorites' || Boolean(state.query);
    const retailerCls = getRetailerClass(item.retailer);
    const { whole, cents } = formatPriceParts(item.price);

    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="media-left">
        <button
          class="fav-btn ${favored ? 'favorited' : ''}"
          type="button"
          data-id="${escapeHtml(item.id)}"
          aria-label="Save ${escapeHtml(item.title)} to favorites"
          aria-pressed="${favored}"
        >${favored ? '♥' : '♡'}</button>

        <a class="thumb-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">
          <img src="${escapeHtml(imgSrc)}" alt="" loading="lazy" />
        </a>
      </div>

      <div class="product-info">
        <div class="meta-row">
          <span class="retailer-badge ${retailerCls}">${escapeHtml(item.retailer)}</span>
          ${showCategory ? `<span class="category-badge">${escapeHtml(item.category)}</span>` : ''}
        </div>
        <a class="product-title" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
          ${escapeHtml(item.title)}
        </a>
        <div class="product-sub">
          ${item.size ? `<span>Size: ${escapeHtml(item.size)}</span><span>•</span>` : ''}
          <span>${escapeHtml(item.locationNote || (state.zip ? `Near ZIP ${state.zip}` : 'Direct store link'))}</span>
        </div>
      </div>

      <div class="price-col">
        <div class="price" aria-label="$${whole}.${cents}">
          <span class="price-currency">$</span>
          <span class="price-whole">${whole}</span>
          <span class="price-cents">.${cents}</span>
        </div>
        <a class="shop-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
          View at ${escapeHtml(item.retailer)} <span aria-hidden="true">↗</span><span class="sr-only">(opens in new tab)</span>
        </a>
      </div>
    `;

    const imgEl = card.querySelector('img');
    imgEl.addEventListener('error', () => {
      imgEl.src = FALLBACK_SVG;
    });

    card.querySelector('.fav-btn').addEventListener('click', () => {
      toggleFavorite(itemWithResolvedImg);
    });

    productListEl.appendChild(card);
  }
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

  paginationEl.appendChild(createBtn('« Prev', currentPage - 1, currentPage === 1));

  for (let p = 1; p <= totalPages; p++) {
    paginationEl.appendChild(createBtn(String(p), p, false, p === currentPage));
  }

  paginationEl.appendChild(createBtn('Next »', currentPage + 1, currentPage === totalPages));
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
    statusTextEl.append(' · ', btn);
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
        btn.textContent = '📡 Use My Current Location';
        btn.disabled = false;
      }
    },
    () => {
      locationErrorEl.textContent = 'Location permission denied. Please enter your 5-digit ZIP code below.';
      locationErrorEl.classList.remove('hidden');
      btn.textContent = '📡 Use My Current Location';
      btn.disabled = false;
    }
  );
});

document.querySelectorAll('.cat-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.cat-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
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

updateFavCount();
updateLocationLabel();
loadProducts();
