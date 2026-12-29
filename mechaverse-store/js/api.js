// Mock backend. To connect Laravel/PHP later, replace each function body with a fetch() call.
// Passwords are never read or saved in this demo.
const API = (() => {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('mv-' + k)) ?? d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem('mv-' + k, JSON.stringify(v)); } catch (e) {} };
  return {
    user: async () => get('user', null),                                   // GET  /api/me
    login: async email => set('user', { name: email.split('@')[0], ...get('profile', {}), email }),   // POST /api/login
    register: async (name, email) => { set('profile', { name }); set('user', { name, email }); },     // POST /api/register
    logout: async () => set('user', null),                                 // POST /api/logout
    saveProfile: async data => { set('profile', data); set('user', { ...get('user', {}), ...data }); }, // PUT /api/me
    orders: async () => get('orders', []),                                 // GET  /api/orders
    placeOrder: async order => set('orders', [{ id: 'MV-' + Date.now().toString().slice(-6), date: new Date().toLocaleDateString('en-GB'), status: 'Processing', ...order }, ...get('orders', [])]),
    addresses: async () => get('addresses', []),                           // GET  /api/addresses
    saveAddresses: async list => set('addresses', list),
    wishlist: async () => get('wishlist', []),                             // GET  /api/wishlist
    toggleWish: async id => { const w = get('wishlist', []); set('wishlist', w.includes(id) ? w.filter(x => x !== id) : [...w, id]); }
  };
})();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
