# MechaVerse (GenVerse concept project)
Static front end: HTML, CSS, JavaScript and Three.js. Open index.html or upload the folder to any host.

- Products, prices, photos: js/products.js (photos go in images/)
- Colours: the variables at the top of css/styles.css
- Shop details: index.html
- 3D runner and clothes: js/agent.js

The shop, address, phone number and email are fictional. Checkout is a demo.

## Pages
index.html (shop, basket, checkout), login.html, account.html (dashboard, orders, profile, addresses, wishlist)

## Adding the backend
All data goes through js/api.js. Replace each function body with a fetch() call to your Laravel routes.
On the server: check the password, hash it, and recalculate prices and totals. Never trust the browser's values.
