# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Plain HTML, CSS and JavaScript served by a small Express server (`server.js`, `public/`). Confirmed: keep this stack, no framework.

## Users

Not pinned down. The owner said the audience "doesn't really matter" for this round; the work is an aesthetic pass. Repository copy speaks to shoppers looking for the cheapest everyday essentials (food, household, cleaning, hygiene) across Walmart, Kroger, Target, Meijer and Amazon.

## Product Purpose

A price finder for everyday essentials: browse or search items, see them sorted cheapest first, open the item on the retailer's site, save favorites. It is a class project (Firebase project `hon-140`), so success means it looks and works well when shown.

## Positioning

Undecided. Repository copy claims "real-time lowest prices across Walmart, Kroger, Target, Meijer & Amazon".

## Capabilities and Constraints

- Categories: Food, Household, Cleaning Supplies, Hygiene, All Items, Favorites.
- Search, cheapest-first sorting, pagination (12 per page), ZIP or GPS location, Google sign-in (Firebase), favorites synced to Firestore and localStorage.
- Runs in demo mode with a 15-item-per-category reference catalog unless Kroger / SerpApi keys are set; then it fetches live prices. Each item carries one retailer and one price; there is no per-item comparison data.
- Product photos come from Wikipedia page images, so they show the food or object, not the packaged product.
- Hosted on Render: https://penny-cart.onrender.com

## Brand Commitments

- The name PennyCart is kept (confirmed). Logo, colors and type are open.

## Evidence on Hand

- No testimonials, user counts, savings figures or press. Do not invent any.
- Prices in demo mode are reference values, not live; copy must not present them as live.

## Product Principles

- Price is the point: the cheapest option should be the first thing the eye finds.
- Honest data: never imply live or local prices the site is not showing.
- Fast to scan: a shopper should compare a page of items at a glance.
