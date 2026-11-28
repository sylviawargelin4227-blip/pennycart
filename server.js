import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (process.env.NODE_ENV !== 'production') {
  try {
    const gitignorePath = path.join(__dirname, '.gitignore');
    if (!fs.existsSync(gitignorePath)) {
      fs.writeFileSync(gitignorePath, 'node_modules/\n.env\n.DS_Store\n', 'utf8');
    }
  } catch {
    // Ignore on read-only hosting filesystems
  }
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const cache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;

let krogerTokenCache = { token: null, expiresAt: 0 };

const CATEGORY_TERMS = {
  food: ['milk', 'eggs', 'bread', 'rice', 'pasta', 'chicken breast', 'bananas', 'peanut butter', 'cereal'],
  household: ['toilet paper', 'paper towels', 'trash bags', 'aluminum foil', 'food storage bags', 'light bulbs', 'batteries'],
  cleaning: ['dish soap', 'laundry detergent', 'all purpose cleaner', 'bleach', 'disinfecting wipes', 'sponges', 'glass cleaner'],
  hygiene: ['toothpaste', 'body wash', 'shampoo', 'deodorant', 'bar soap', 'toothbrush', 'hand soap']
};

const DEMO_CATALOG = [
  // FOOD
  { id: 'f1', category: 'food', title: 'Great Value Large White Eggs, 12 Count', size: '12 ct', price: 2.12, retailer: 'Walmart', wikiTopic: 'Chicken_egg', url: 'https://www.walmart.com/search?q=Great+Value+Large+White+Eggs+12+Count' },
  { id: 'f2', category: 'food', title: 'Kroger Enriched White Sandwich Bread', size: '20 oz', price: 1.49, retailer: 'Kroger', wikiTopic: 'White_bread', url: 'https://www.kroger.com/search?query=Kroger+White+Sandwich+Bread' },
  { id: 'f3', category: 'food', title: 'Good & Gather Long Grain White Rice', size: '32 oz', price: 1.79, retailer: 'Target', wikiTopic: 'White_rice', url: 'https://www.target.com/s?searchTerm=Good+Gather+White+Rice+32+oz' },
  { id: 'f4', category: 'food', title: 'Meijer Whole Vitamin D Milk, 1 Gallon', size: '1 gal', price: 2.89, retailer: 'Meijer', wikiTopic: 'Milk', url: 'https://www.meijer.com/shopping/search.html?text=Meijer+Whole+Milk+Gallon' },
  { id: 'f5', category: 'food', title: 'Amazon Saver Spaghetti Pasta, 16 oz', size: '16 oz', price: 0.99, retailer: 'Amazon', wikiTopic: 'Spaghetti', url: 'https://www.amazon.com/s?k=spaghetti+pasta+16+oz' },
  { id: 'f6', category: 'food', title: 'Great Value Creamy Peanut Butter', size: '16 oz', price: 1.94, retailer: 'Walmart', wikiTopic: 'Peanut_butter', url: 'https://www.walmart.com/search?q=Great+Value+Creamy+Peanut+Butter+16+oz' },
  { id: 'f7', category: 'food', title: 'Fresh Bananas (Approx. 2 lb Bunch)', size: '2 lb', price: 1.18, retailer: 'Walmart', wikiTopic: 'Banana', url: 'https://www.walmart.com/search?q=fresh+bananas' },
  { id: 'f8', category: 'food', title: 'Kroger Classic Yellow Mustard', size: '20 oz', price: 1.29, retailer: 'Kroger', wikiTopic: 'Mustard_(condiment)', url: 'https://www.kroger.com/search?query=Kroger+Yellow+Mustard' },
  { id: 'f9', category: 'food', title: 'Market Pantry Old Fashioned Oats', size: '42 oz', price: 3.49, retailer: 'Target', wikiTopic: 'Oatmeal', url: 'https://www.target.com/s?searchTerm=Market+Pantry+Old+Fashioned+Oats' },
  { id: 'f10', category: 'food', title: 'Meijer Black Beans, Canned', size: '15 oz', price: 0.85, retailer: 'Meijer', wikiTopic: 'Black_turtle_bean', url: 'https://www.meijer.com/shopping/search.html?text=Meijer+Black+Beans' },
  { id: 'f11', category: 'food', title: 'Amazon Brand Happy Belly Marinara Sauce', size: '24 oz', price: 1.89, retailer: 'Amazon', wikiTopic: 'Marinara_sauce', url: 'https://www.amazon.com/s?k=marinara+sauce+24+oz' },
  { id: 'f12', category: 'food', title: 'Kroger Russet Potatoes, 5 lb Bag', size: '5 lb', price: 2.99, retailer: 'Kroger', wikiTopic: 'Potato', url: 'https://www.kroger.com/search?query=Russet+Potatoes+5+lb' },
  { id: 'f13', category: 'food', title: 'Great Value Frozen Sweet Peas', size: '12 oz', price: 0.98, retailer: 'Walmart', wikiTopic: 'Pea', url: 'https://www.walmart.com/search?q=Great+Value+Frozen+Sweet+Peas' },
  { id: 'f14', category: 'food', title: 'Good & Gather Shredded Cheddar Cheese', size: '8 oz', price: 2.19, retailer: 'Target', wikiTopic: 'Cheddar_cheese', url: 'https://www.target.com/s?searchTerm=Shredded+Cheddar+Cheese+8+oz' },
  { id: 'f15', category: 'food', title: 'Meijer Unsalted Butter Quarters', size: '16 oz', price: 3.49, retailer: 'Meijer', wikiTopic: 'Butter', url: 'https://www.meijer.com/shopping/search.html?text=Meijer+Unsalted+Butter' },

  // HOUSEHOLD
  { id: 'h1', category: 'household', title: 'Great Value Everyday Strong Paper Towels, 6 Rolls', size: '6 rolls', price: 5.98, retailer: 'Walmart', wikiTopic: 'Paper_towel', url: 'https://www.walmart.com/search?q=Great+Value+Paper+Towels+6+Rolls' },
  { id: 'h2', category: 'household', title: 'Up & Up Soft & Strong Toilet Paper, 12 Mega Rolls', size: '12 rolls', price: 8.99, retailer: 'Target', wikiTopic: 'Toilet_paper', url: 'https://www.target.com/s?searchTerm=Up+and+Up+Toilet+Paper+12+Mega+Rolls' },
  { id: 'h3', category: 'household', title: 'Amazon Basics Tall Kitchen Trash Bags, 13 Gal', size: '120 ct', price: 14.49, retailer: 'Amazon', wikiTopic: 'Bin_bag', url: 'https://www.amazon.com/s?k=Amazon+Basics+Tall+Kitchen+Trash+Bags' },
  { id: 'h4', category: 'household', title: 'Kroger Everyday Aluminum Foil, 75 sq ft', size: '75 sq ft', price: 2.99, retailer: 'Kroger', wikiTopic: 'Aluminium_foil', url: 'https://www.kroger.com/search?query=Kroger+Aluminum+Foil' },
  { id: 'h5', category: 'household', title: 'Meijer Resealable Quart Storage Bags', size: '50 ct', price: 2.39, retailer: 'Meijer', wikiTopic: 'Zipper_storage_bag', url: 'https://www.meijer.com/shopping/search.html?text=Meijer+Quart+Storage+Bags' },
  { id: 'h6', category: 'household', title: 'Great Value LED Light Bulbs, 60W Equiv, 4-Pack', size: '4 pack', price: 3.97, retailer: 'Walmart', wikiTopic: 'LED_lamp', url: 'https://www.walmart.com/search?q=Great+Value+LED+Light+Bulbs+4+pack' },
  { id: 'h7', category: 'household', title: 'Amazon Basics AA Alkaline Batteries, 20-Pack', size: '20 ct', price: 7.49, retailer: 'Amazon', wikiTopic: 'AA_battery', url: 'https://www.amazon.com/s?k=Amazon+Basics+AA+Batteries+20+pack' },
  { id: 'h8', category: 'household', title: 'Up & Up Facial Tissues, 4 Flat Boxes', size: '4 boxes', price: 4.99, retailer: 'Target', wikiTopic: 'Facial_tissue', url: 'https://www.target.com/s?searchTerm=Up+and+Up+Facial+Tissues' },
  { id: 'h9', category: 'household', title: 'Kroger Heavy Duty Paper Plates, 100 Count', size: '100 ct', price: 4.79, retailer: 'Kroger', wikiTopic: 'Paper_plate', url: 'https://www.kroger.com/search?query=Kroger+Paper+Plates' },
  { id: 'h10', category: 'household', title: 'Meijer Wax Paper / Parchment Baking Sheets', size: '30 sq ft', price: 2.49, retailer: 'Meijer', wikiTopic: 'Parchment_paper', url: 'https://www.meijer.com/shopping/search.html?text=Parchment+Paper' },
  { id: 'h11', category: 'household', title: 'Great Value Plastic Wrap, 200 sq ft', size: '200 sq ft', price: 2.24, retailer: 'Walmart', wikiTopic: 'Plastic_wrap', url: 'https://www.walmart.com/search?q=Great+Value+Plastic+Wrap' },
  { id: 'h12', category: 'household', title: 'Up & Up Reusable Food Storage Containers, 5-Pack', size: '5 ct', price: 3.29, retailer: 'Target', wikiTopic: 'Food_storage_container', url: 'https://www.target.com/s?searchTerm=Food+Storage+Containers' },
  { id: 'h13', category: 'household', title: 'Amazon Basics Microfiber Cleaning Cloths, 12-Pack', size: '12 ct', price: 8.99, retailer: 'Amazon', wikiTopic: 'Microfiber', url: 'https://www.amazon.com/s?k=Amazon+Basics+Microfiber+Cloths' },
  { id: 'h14', category: 'household', title: 'Kroger White Paper Napkins, 250 Count', size: '250 ct', price: 2.29, retailer: 'Kroger', wikiTopic: 'Napkin', url: 'https://www.kroger.com/search?query=Paper+Napkins' },
  { id: 'h15', category: 'household', title: 'Meijer AAA Alkaline Batteries, 8-Pack', size: '8 ct', price: 4.49, retailer: 'Meijer', wikiTopic: 'AAA_battery', url: 'https://www.meijer.com/shopping/search.html?text=AAA+Batteries' },

  // CLEANING SUPPLIES
  { id: 'c1', category: 'cleaning', title: 'Great Value Liquid Dish Soap, Original Scent', size: '24 oz', price: 1.98, retailer: 'Walmart', wikiTopic: 'Dishwashing_liquid', url: 'https://www.walmart.com/search?q=Great+Value+Dish+Soap' },
  { id: 'c2', category: 'cleaning', title: 'Up & Up Disinfecting Wipes, Fresh Scent, 75 ct', size: '75 ct', price: 3.49, retailer: 'Target', wikiTopic: 'Wet_wipe', url: 'https://www.target.com/s?searchTerm=Up+and+Up+Disinfecting+Wipes' },
  { id: 'c3', category: 'cleaning', title: 'Arm & Hammer Liquid Laundry Detergent, 105 Loads', size: '100.5 oz', price: 7.99, retailer: 'Amazon', wikiTopic: 'Laundry_detergent', url: 'https://www.amazon.com/s?k=Arm+and+Hammer+Liquid+Laundry+Detergent' },
  { id: 'c4', category: 'cleaning', title: 'Kroger Home Sense Concentrated Bleach, 81 oz', size: '81 oz', price: 3.49, retailer: 'Kroger', wikiTopic: 'Bleach', url: 'https://www.kroger.com/search?query=Kroger+Bleach' },
  { id: 'c5', category: 'cleaning', title: 'Meijer All-Purpose Cleaner Spray, Lemon', size: '32 oz', price: 2.19, retailer: 'Meijer', wikiTopic: 'Cleaning_agent', url: 'https://www.meijer.com/shopping/search.html?text=Meijer+All+Purpose+Cleaner' },
  { id: 'c6', category: 'cleaning', title: 'Great Value Heavy Duty Scrub Sponges, 6-Pack', size: '6 ct', price: 2.78, retailer: 'Walmart', wikiTopic: 'Sponge_(tool)', url: 'https://www.walmart.com/search?q=Great+Value+Scrub+Sponges' },
  { id: 'c7', category: 'cleaning', title: 'Up & Up Ammonia-Free Glass Cleaner', size: '32 oz', price: 2.29, retailer: 'Target', wikiTopic: 'Glass', url: 'https://www.target.com/s?searchTerm=Up+and+Up+Glass+Cleaner' },
  { id: 'c8', category: 'cleaning', title: 'Amazon Basics Dishwasher Detergent Pacs, 60 ct', size: '60 ct', price: 9.49, retailer: 'Amazon', wikiTopic: 'Dishwasher_detergent', url: 'https://www.amazon.com/s?k=Amazon+Basics+Dishwasher+Detergent+Pacs' },
  { id: 'c9', category: 'cleaning', title: 'Kroger Home Sense Toilet Bowl Cleaner Gel', size: '24 oz', price: 1.79, retailer: 'Kroger', wikiTopic: 'Toilet_cleaner', url: 'https://www.kroger.com/search?query=Toilet+Bowl+Cleaner' },
  { id: 'c10', category: 'cleaning', title: 'Meijer Dryer Sheets, Fresh Linen, 120 ct', size: '120 ct', price: 2.99, retailer: 'Meijer', wikiTopic: 'Clothes_dryer', url: 'https://www.meijer.com/shopping/search.html?text=Dryer+Sheets' },
  { id: 'c11', category: 'cleaning', title: 'Arm & Hammer Pure Baking Soda, 16 oz', size: '16 oz', price: 1.12, retailer: 'Walmart', wikiTopic: 'Sodium_bicarbonate', url: 'https://www.walmart.com/search?q=Arm+Hammer+Baking+Soda' },
  { id: 'c12', category: 'cleaning', title: 'Heinz Distilled White Vinegar, 64 oz', size: '64 oz', price: 2.99, retailer: 'Target', wikiTopic: 'Vinegar', url: 'https://www.target.com/s?searchTerm=Distilled+White+Vinegar+64+oz' },
  { id: 'c13', category: 'cleaning', title: 'Kroger Rubber Household Cleaning Gloves', size: '1 pair', price: 1.99, retailer: 'Kroger', wikiTopic: 'Rubber_glove', url: 'https://www.kroger.com/search?query=Cleaning+Gloves' },
  { id: 'c14', category: 'cleaning', title: 'Meijer Stainless Steel Scouring Pads, 3-Pack', size: '3 ct', price: 1.49, retailer: 'Meijer', wikiTopic: 'Scouring_pad', url: 'https://www.meijer.com/shopping/search.html?text=Scouring+Pads' },

  // HYGIENE
  { id: 'y1', category: 'hygiene', title: 'Colgate Cavity Protection Fluoride Toothpaste, 6 oz', size: '6 oz', price: 1.67, retailer: 'Walmart', wikiTopic: 'Toothpaste', url: 'https://www.walmart.com/search?q=Colgate+Cavity+Protection+Toothpaste' },
  { id: 'y2', category: 'hygiene', title: 'Suave Essentials Ocean Breeze Shampoo, 22.5 oz', size: '22.5 oz', price: 1.99, retailer: 'Target', wikiTopic: 'Shampoo', url: 'https://www.target.com/s?searchTerm=Suave+Essentials+Shampoo' },
  { id: 'y3', category: 'hygiene', title: 'Dial Antibacterial Bar Soap, Gold, 3-Pack', size: '3 bars', price: 2.49, retailer: 'Kroger', wikiTopic: 'Soap', url: 'https://www.kroger.com/search?query=Dial+Bar+Soap+3+Pack' },
  { id: 'y4', category: 'hygiene', title: 'Speed Stick Regular Antiperspirant Deodorant', size: '2.7 oz', price: 2.28, retailer: 'Walmart', wikiTopic: 'Deodorant', url: 'https://www.walmart.com/search?q=Speed+Stick+Deodorant' },
  { id: 'y5', category: 'hygiene', title: 'Amazon Basics Liquid Hand Soap Refill, 56 oz', size: '56 oz', price: 4.99, retailer: 'Amazon', wikiTopic: 'Liquid_soap', url: 'https://www.amazon.com/s?k=Liquid+Hand+Soap+Refill+56+oz' },
  { id: 'y6', category: 'hygiene', title: 'Meijer Soft Bristle Toothbrushes, 4-Pack', size: '4 ct', price: 2.49, retailer: 'Meijer', wikiTopic: 'Toothbrush', url: 'https://www.meijer.com/shopping/search.html?text=Toothbrushes+4+pack' },
  { id: 'y7', category: 'hygiene', title: 'Suave Essentials Refreshing Body Wash, 18 oz', size: '18 oz', price: 2.19, retailer: 'Target', wikiTopic: 'Shower_gel', url: 'https://www.target.com/s?searchTerm=Suave+Body+Wash' },
  { id: 'y8', category: 'hygiene', title: 'Equate Mint Waxed Dental Floss, 2-Pack', size: '200 yds', price: 1.98, retailer: 'Walmart', wikiTopic: 'Dental_floss', url: 'https://www.walmart.com/search?q=Equate+Dental+Floss' },
  { id: 'y9', category: 'hygiene', title: 'Kroger Cotton Swabs, 500 Count', size: '500 ct', price: 2.29, retailer: 'Kroger', wikiTopic: 'Cotton_swab', url: 'https://www.kroger.com/search?query=Cotton+Swabs+500' },
  { id: 'y10', category: 'hygiene', title: 'Up & Up Antiseptic Mouthwash, Blue Mint, 1 Liter', size: '33.8 oz', price: 2.99, retailer: 'Target', wikiTopic: 'Mouthwash', url: 'https://www.target.com/s?searchTerm=Up+and+Up+Mouthwash' },
  { id: 'y11', category: 'hygiene', title: 'Meijer Disposable Twin-Blade Razors, 12-Pack', size: '12 ct', price: 2.99, retailer: 'Meijer', wikiTopic: 'Safety_razor', url: 'https://www.meijer.com/shopping/search.html?text=Disposable+Razors' },
  { id: 'y12', category: 'hygiene', title: 'Amazon Basics Daily Moisturizing Lotion, 18 oz', size: '18 oz', price: 5.49, retailer: 'Amazon', wikiTopic: 'Lotion', url: 'https://www.amazon.com/s?k=Daily+Moisturizing+Lotion+18+oz' },
  { id: 'y13', category: 'hygiene', title: 'Equate 70% Isopropyl Rubbing Alcohol, 32 oz', size: '32 oz', price: 2.48, retailer: 'Walmart', wikiTopic: 'Isopropyl_alcohol', url: 'https://www.walmart.com/search?q=Isopropyl+Alcohol+32+oz' },
  { id: 'y14', category: 'hygiene', title: 'Kroger Original Shave Foam, 11 oz', size: '11 oz', price: 1.79, retailer: 'Kroger', wikiTopic: 'Shaving_cream', url: 'https://www.kroger.com/search?query=Shave+Foam' },
  { id: 'y15', category: 'hygiene', title: 'Meijer Ultra Thin Sanitary Pads, 36 Count', size: '36 ct', price: 4.29, retailer: 'Meijer', wikiTopic: 'Menstrual_pad', url: 'https://www.meijer.com/shopping/search.html?text=Sanitary+Pads' }
];

app.get('/api/reverse-geocode', async (req, res) => {
  const { lat, lon } = req.query;
  if (!lat || !lon || isNaN(Number(lat)) || isNaN(Number(lon))) {
    return res.status(400).json({ error: 'Valid lat and lon parameters are required.' });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&format=jsonv2&addressdetails=1`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'PennyCartPriceFinder/1.0 (contact@example.com)' }
    });
    if (!response.ok) throw new Error(`Nominatim HTTP ${response.status}`);
    const data = await response.json();
    const addr = data.address || {};
    const zip = (addr.postcode || '').slice(0, 5);
    const city = addr.city || addr.town || addr.village || addr.county || '';
    const state = addr.state || '';

    res.json({ zip, city, state });
  } catch (err) {
    console.error('Reverse geocode error:', err.message);
    res.status(500).json({ error: 'Could not determine ZIP code from coordinates.' });
  }
});

async function getKrogerToken() {
  const clientId = process.env.KROGER_CLIENT_ID;
  const clientSecret = process.env.KROGER_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  if (krogerTokenCache.token && Date.now() < krogerTokenCache.expiresAt) {
    return krogerTokenCache.token;
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const resp = await fetch('https://api.kroger.com/v1/connect/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`
    },
    body: 'grant_type=client_credentials&scope=product.compact'
  });

  if (!resp.ok) throw new Error(`Kroger auth failed: ${resp.status}`);
  const data = await resp.json();
  krogerTokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000
  };
  return krogerTokenCache.token;
}

async function fetchKrogerProducts(term, zip, category) {
  const token = await getKrogerToken();
  if (!token) return { items: [], storeLabel: null };

  let locationId = '';
  let storeLabel = null;

  if (zip) {
    const locResp = await fetch(
      `https://api.kroger.com/v1/locations?filter.zipCode.near=${encodeURIComponent(zip)}&filter.limit=1`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (locResp.ok) {
      const locData = await locResp.json();
      const store = locData.data?.[0];
      if (store) {
        locationId = store.locationId;
        storeLabel = `${store.name} (${store.address?.city || zip})`;
      }
    }
  }

  const params = new URLSearchParams({
    'filter.term': term,
    'filter.limit': '15'
  });
  if (locationId) params.set('filter.locationId', locationId);

  const prodResp = await fetch(`https://api.kroger.com/v1/products?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!prodResp.ok) return { items: [], storeLabel };

  const prodData = await prodResp.json();
  const items = (prodData.data || [])
    .map((p) => {
      const itemInfo = p.items?.[0] || {};
      const priceObj = itemInfo.price || itemInfo.nationalPrice || {};
      const price = priceObj.promo && priceObj.promo > 0 ? priceObj.promo : priceObj.regular;
      if (!price || price <= 0) return null;

      const frontImg = p.images?.find((img) => img.perspective === 'front') || p.images?.[0];
      const thumb =
        frontImg?.sizes?.find((s) => s.size === 'medium' || s.size === 'large')?.url ||
        frontImg?.sizes?.[0]?.url ||
        '';

      return {
        id: `kroger-${p.productId}`,
        category,
        title: p.description || 'Kroger Item',
        size: itemInfo.size || '',
        price: Number(price),
        retailer: 'Kroger',
        image: thumb,
        url: `https://www.kroger.com/p/${encodeURIComponent((p.description || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-'))}/${p.productId}`,
        locationNote: storeLabel || (zip ? `Near ${zip}` : 'National')
      };
    })
    .filter(Boolean);

  return { items, storeLabel };
}

async function fetchSerpApiProducts(term, zip, category) {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) return [];

  const results = [];

  try {
    const wmParams = new URLSearchParams({
      engine: 'walmart',
      query: term,
      sort: 'price_low',
      api_key: apiKey
    });
    if (zip) wmParams.set('postal_code', zip);

    const wmResp = await fetch(`https://serpapi.com/search.json?${wmParams.toString()}`);
    if (wmResp.ok) {
      const wmData = await wmResp.json();
      for (const item of (wmData.organic_results || []).slice(0, 8)) {
        const price = item.primary_offer?.offer_price;
        if (!price || price <= 0) continue;
        results.push({
          id: `wm-${item.us_item_id || item.product_id}`,
          category,
          title: item.title,
          size: '',
          price: Number(price),
          retailer: 'Walmart',
          image: item.thumbnail || '',
          url: item.product_page_url || `https://www.walmart.com/search?q=${encodeURIComponent(item.title)}`,
          locationNote: zip ? `ZIP ${zip}` : 'Online'
        });
      }
    }
  } catch (err) {
    console.error('SerpApi Walmart error:', err.message);
  }

  try {
    const gsParams = new URLSearchParams({
      engine: 'google_shopping',
      q: term,
      tbs: 'mr:1,p_ord:p',
      api_key: apiKey
    });
    if (zip) gsParams.set('location', `${zip}, United States`);

    const gsResp = await fetch(`https://serpapi.com/search.json?${gsParams.toString()}`);
    if (gsResp.ok) {
      const gsData = await gsResp.json();
      const credibleRegex = /walmart|target|amazon|meijer|kroger|costco|cvs|walgreens/i;
      for (const item of (gsData.shopping_results || []).slice(0, 15)) {
        const price = item.extracted_price;
        if (!price || price <= 0) continue;
        const source = item.source || 'Retailer';
        if (!credibleRegex.test(source)) continue;

        results.push({
          id: `gs-${item.product_id || Math.random().toString(36).slice(2)}`,
          category,
          title: item.title,
          size: '',
          price: Number(price),
          retailer: source,
          image: item.thumbnail || '',
          url: item.link || item.product_link || `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(item.title)}`,
          locationNote: zip ? `Near ${zip}` : 'Online'
        });
      }
    }
  } catch (err) {
    console.error('SerpApi Shopping error:', err.message);
  }

  return results;
}

app.get('/api/products', async (req, res) => {
  const category = (req.query.category || 'food').toLowerCase();
  const zip = (req.query.zip || '').replace(/[^0-9]/g, '').slice(0, 5);
  const query = (req.query.q || '').trim();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 6));

  const hasLiveKroger = Boolean(process.env.KROGER_CLIENT_ID && process.env.KROGER_CLIENT_SECRET);
  const hasLiveSerp = Boolean(process.env.SERPAPI_KEY);
  const liveEnabled = hasLiveKroger || hasLiveSerp;

  const cacheKey = `${category}|${zip}|${query}|${liveEnabled}`;
  let compiled = null;
  let storeLabel = null;
  let mode = liveEnabled ? 'live' : 'demo';

  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    compiled = cached.items;
    storeLabel = cached.storeLabel;
    mode = cached.mode;
  } else if (liveEnabled) {
    try {
      const targetCategories =
        category === 'all' ? Object.keys(CATEGORY_TERMS) : [CATEGORY_TERMS[category] ? category : 'food'];

      const allLiveItems = [];
      for (const cat of targetCategories) {
        const terms = query ? [query] : CATEGORY_TERMS[cat].slice(0, 3);
        const batchPromises = terms.map(async (term) => {
          const [krogerRes, serpItems] = await Promise.all([
            hasLiveKroger ? fetchKrogerProducts(term, zip, cat) : Promise.resolve({ items: [], storeLabel: null }),
            hasLiveSerp ? fetchSerpApiProducts(term, zip, cat) : Promise.resolve([])
          ]);
          if (krogerRes.storeLabel) storeLabel = krogerRes.storeLabel;
          return [...krogerRes.items, ...serpItems];
        });

        const batches = await Promise.all(batchPromises);
        batches.forEach((arr) => allLiveItems.push(...arr));
      }

      if (allLiveItems.length > 0) {
        const seen = new Set();
        compiled = allLiveItems
          .filter((item) => {
            const key = `${item.retailer}:${item.title.toLowerCase().slice(0, 40)}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .sort((a, b) => a.price - b.price);
      }
    } catch (err) {
      console.error('Live fetch error, falling back to demo catalog:', err.message);
    }
  }

  if (!compiled || compiled.length === 0) {
    mode = 'demo';
    compiled = DEMO_CATALOG.filter((item) => {
      const catMatch = category === 'all' || item.category === category;
      const qMatch =
        !query ||
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.retailer.toLowerCase().includes(query.toLowerCase());
      return catMatch && qMatch;
    }).sort((a, b) => a.price - b.price);
  }

  const totalItems = compiled.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * limit;
  const paginatedItems = compiled.slice(startIdx, startIdx + limit);

  cache.set(cacheKey, { items: compiled, storeLabel, mode, timestamp: Date.now() });

  res.json({
    mode,
    zip: zip || null,
    storeLabel,
    category,
    page: safePage,
    limit,
    totalItems,
    totalPages,
    items: paginatedItems
  });
});

app.listen(PORT, () => {
  console.log(`PennyCart server running at http://localhost:${PORT}`);
});
