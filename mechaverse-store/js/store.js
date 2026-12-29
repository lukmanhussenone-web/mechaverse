(() => {
  const $ = s => document.querySelector(s);
  const money = n => '£' + n.toFixed(2);
  const find = id => PRODUCTS.find(p => p.id === id);
  let cart = {}, filter = 'All';
  try { cart = JSON.parse(localStorage.getItem('mv-cart')) || {}; } catch (e) {}

  let wished = [];
  function renderProducts() {
    const q = $('#search').value.trim().toLowerCase();
    const list = PRODUCTS.filter(p => (filter === 'All' || p.category === filter) && p.name.toLowerCase().includes(q));
    $('#products').innerHTML = list.map(p => `
      <article class="card">
        <button class="photo" data-view="${p.id}" aria-label="View ${p.name}"><img src="${p.image}" alt="${p.name}"></button>
        <h3>${p.name}</h3>
        <button class="wish" data-wish="${p.id}" aria-label="Save ${p.name}" aria-pressed="${wished.includes(p.id)}">♥</button>
        <div class="row"><span>${money(p.price)}</span><button class="btn small" data-add="${p.id}">Add</button></div>
      </article>`).join('') || '<p>No products match your search.</p>';
  }

  function renderCart() {
    const items = Object.entries(cart).filter(([id]) => find(id));
    const count = items.reduce((n, [, q]) => n + q, 0);
    const sub = items.reduce((n, [id, q]) => n + find(id).price * q, 0);
    const delivery = !count || sub >= 75 || $('#method').value === 'collect' ? 0 : 3.95;
    $('#count').textContent = 'Basket ' + count;
    $('#cart').innerHTML = items.map(([id, q]) => `
      <li><img src="${find(id).image}" alt="">
        <div><b>${find(id).name}</b><br>${money(find(id).price)}</div>
        <div class="qty"><button data-qty="${id}" data-d="-1" aria-label="Remove one">−</button>${q}<button data-qty="${id}" data-d="1" aria-label="Add one">+</button></div>
      </li>`).join('') || '<li>Your basket is empty.</li>';
    $('#totals').innerHTML = `<dt>Subtotal</dt><dd>${money(sub)}</dd><dt>Delivery</dt><dd>${money(delivery)}</dd><dt>Total (inc. VAT)</dt><dd>${money(sub + delivery)}</dd>`;
    try { localStorage.setItem('mv-cart', JSON.stringify(cart)); } catch (e) {}
  }

  const change = (id, d) => {
    cart[id] = (cart[id] || 0) + d;
    if (cart[id] <= 0) delete cart[id];
    renderCart();
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { add, qty, d, view, cat, wish } = b.dataset;
    if (wish) API.toggleWish(wish).then(loadWishes);
    if (add) { change(add, 1); b.textContent = 'Added'; setTimeout(() => (b.textContent = 'Add'), 900); }
    if (qty) change(qty, +d);
    if (view) {
      const p = find(view);
      $('#view div').innerHTML = `<img src="${p.image}" alt="${p.name}"><h3>${p.name}</h3><p>${p.text}</p><p><b>${money(p.price)}</b></p><button class="btn" data-add="${p.id}">Add</button>`;
      $('#view').showModal();
    }
    if (cat) {
      filter = cat;
      document.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b));
      renderProducts();
    }
  });
  $('#search').oninput = renderProducts;
  $('#method').onchange = renderCart;
  $('#order').onsubmit = async e => {
    e.preventDefault();
    const empty = !Object.keys(cart).length;
    $('#done').textContent = empty ? 'Add an item to your basket first.' : 'Demo order complete. Nothing was sent or charged.';
    if (!empty) {
      const items = Object.entries(cart).filter(([id]) => find(id)).map(([id, qty]) => ({ id, qty, name: find(id).name, price: find(id).price }));
      const sub = items.reduce((n, i) => n + i.price * i.qty, 0), method = $('#method').value;
      await API.placeOrder({ items, method, address: $('#address').value, total: sub + (sub >= 75 || method === 'collect' ? 0 : 3.95) });
      cart = {}; e.target.reset(); renderCart();
      $('#done').innerHTML = 'Demo order saved. <a href="account.html#orders">View your orders</a>.';
    }
  };
  async function loadWishes() { wished = await API.wishlist(); renderProducts(); }
  loadWishes();
  renderCart();
  API.user().then(u => { if (u) { $('#order [autocomplete=name]').value = u.name; $('#order [type=email]').value = u.email; } });
})();
