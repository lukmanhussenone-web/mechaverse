(async () => {
  const $ = s => document.querySelector(s), view = $('#panel'), money = n => '£' + n.toFixed(2);
  let user = await API.user();
  if (!user) return location.replace('login.html');

  const orderList = list => list.map(o => `<details><summary>${esc(o.id)} · ${money(o.total)} · ${esc(o.status)}</summary>
    <p>${esc(o.date)}, ${o.method === 'collect' ? 'collect in store' : 'UK delivery to ' + esc(o.address)}</p>
    <ul>${o.items.map(i => `<li>${i.qty} × ${esc(i.name)}</li>`).join('')}</ul></details>`).join('') || '<p>No orders yet. <a href="index.html#shop">Browse the shop</a>.</p>';

  const pages = {
    async dashboard() {
      const [o, w, a] = [await API.orders(), await API.wishlist(), await API.addresses()];
      return `<h2>Hi, ${esc(user.name)}</h2><div class="stats"><a href="#orders"><b>${o.length}</b>Orders</a><a href="#wishlist"><b>${w.length}</b>Saved items</a><a href="#addresses"><b>${a.length}</b>Addresses</a></div><h3>Recent orders</h3>${orderList(o.slice(0, 3))}`;
    },
    async orders() { return '<h2>Orders</h2>' + orderList(await API.orders()); },
    async profile() {
      return `<h2>Profile</h2><form data-form="profile"><label>Name<input name="name" required value="${esc(user.name)}"></label><label>Email<input name="email" type="email" required value="${esc(user.email)}"></label><label>Phone<input name="phone" type="tel" value="${esc(user.phone)}"></label><button class="btn">Save profile</button></form>`;
    },
    async addresses() {
      const list = await API.addresses();
      return `<h2>Addresses</h2>${list.map((a, i) => `<p class="line">${esc(a)}<button data-remove="${i}">Remove</button></p>`).join('') || '<p>No saved addresses.</p>'}<form data-form="address"><label>New address with postcode<input name="address" required></label><button class="btn">Save address</button></form>`;
    },
    async wishlist() {
      const ids = await API.wishlist();
      return '<h2>Wishlist</h2>' + (PRODUCTS.filter(p => ids.includes(p.id)).map(p => `<p class="line"><img src="${p.image}" alt="">${p.name}, ${money(p.price)}<button data-unwish="${p.id}">Remove</button></p>`).join('') || '<p>Nothing saved. Tap the heart on a product to save it.</p>');
    }
  };
  async function render(note = '') {
    const tab = pages[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard';
    view.innerHTML = await pages[tab]() + `<p role="status">${note}</p>`;
    document.querySelectorAll('.tabs a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + tab));
  }
  view.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (e.target.dataset.form === 'profile') { await API.saveProfile(data); user = await API.user(); render('Profile saved.'); }
    else { await API.saveAddresses([...await API.addresses(), data.address]); render('Address saved.'); }
  });
  view.addEventListener('click', async e => {
    const { remove, unwish } = e.target.dataset;
    if (remove) { await API.saveAddresses((await API.addresses()).filter((_, i) => i !== +remove)); render(); }
    if (unwish) { await API.toggleWish(unwish); render(); }
  });
  $('#logout').onclick = async () => { await API.logout(); location.href = 'login.html'; };
  addEventListener('hashchange', () => render());
  render();
})();
