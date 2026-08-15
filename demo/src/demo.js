/* ============================================================
   StoreRate — offline demo build
   Same screens and same rules as the real React + Express app,
   but the "database" is an in-memory array so the whole thing
   runs from a single HTML file with no server and no MySQL.
   ============================================================ */

/* ---------------------------------------------------------
   1. Demo database
   --------------------------------------------------------- */
const DB = {
  users: [],
  stores: [],
  ratings: [],
};

const PASSWORD = 'Admin@123';

const seedUsers = [
  ['System Administrator Master Account', 'admin@storerate.com', '4th Floor, Tech Park One, Baner Road, Pune, Maharashtra 411045', 'ADMIN'],
  ['Rajesh Kumar Deshmukh Patil', 'rajesh.owner@storerate.com', 'Shop 12, FC Road, Shivajinagar, Pune 411005', 'OWNER'],
  ['Anitha Krishnan Venkatesan', 'anitha.owner@storerate.com', '221 Brigade Road, Bengaluru, Karnataka 560001', 'OWNER'],
  ['Mohammed Faizal Abdul Rahman', 'faizal.owner@storerate.com', '18 Park Street, Kolkata, West Bengal 700016', 'OWNER'],
  ['Priyanka Suresh Chandrashekar', 'priyanka.owner@storerate.com', 'Plot 7, Banjara Hills, Hyderabad 500034', 'OWNER'],
  ['Gurpreet Singh Bhatia Ahluwalia', 'gurpreet.owner@storerate.com', 'A-14 Connaught Place, New Delhi 110001', 'OWNER'],
  ['Vikram Aditya Ramachandran', 'vikram.user@storerate.com', 'Flat 302, Green Valley, Kothrud, Pune 411038', 'USER'],
  ['Sneha Balasubramanian Iyer', 'sneha.user@storerate.com', '55 Marine Drive, Mumbai, Maharashtra 400020', 'USER'],
  ['Arjun Nandakumar Chatterjee', 'arjun.user@storerate.com', '9 Salt Lake Sector V, Kolkata 700091', 'USER'],
  ['Meera Lakshmi Narayanaswamy', 'meera.user@storerate.com', '78 Anna Salai, Chennai, Tamil Nadu 600002', 'USER'],
  ['Kartik Raghavendra Joshi Rao', 'kartik.user@storerate.com', '12 MG Road, Indore, Madhya Pradesh 452001', 'USER'],
  ['Fatima Zahra Sheikh Qureshi', 'fatima.user@storerate.com', '44 Charminar Road, Hyderabad 500002', 'USER'],
  ['Nikhil Prakash Wadhwa Malhotra', 'nikhil.user@storerate.com', '101 Sector 62, Noida, Uttar Pradesh 201301', 'USER'],
  ['Divya Shankar Mukhopadhyay', 'divya.user@storerate.com', '23 Jubilee Hills, Hyderabad, Telangana 500033', 'USER'],
];

const seedStores = [
  ['The Daily Grind Coffee Roasters', 'hello@dailygrind.com', '21 Koregaon Park, Pune, Maharashtra 411001', 2],
  ['Sunrise Organic Grocery Market', 'contact@sunriseorganic.com', '88 Indiranagar 100ft Road, Bengaluru 560038', 3],
  ['Pixel Point Electronics Emporium', 'support@pixelpoint.in', '5 Nehru Place, New Delhi 110019', 4],
  ['Bella Vista Italian Restaurant', 'book@bellavista.co.in', '17 Colaba Causeway, Mumbai 400005', 5],
  ['Urban Thread Clothing Boutique', 'care@urbanthread.com', '9 Commercial Street, Bengaluru 560001', 6],
  ['Green Leaf Ayurvedic Pharmacy', 'info@greenleafayur.com', '33 Sarojini Nagar, New Delhi 110023', null],
  ['Chapter One Books And Stationery', 'hello@chapterone.in', '14 Church Street, Bengaluru 560001', null],
  ['Wheels Express Auto Service Hub', 'service@wheelsexpress.in', '62 GST Road, Chennai 600045', null],
];

function seed() {
  DB.users = seedUsers.map(([name, email, address, role], i) => ({
    id: i + 1, name, email, address, role, password: PASSWORD,
  }));

  DB.stores = seedStores.map(([name, email, address, ownerId], i) => ({
    id: i + 1, name, email, address, ownerId,
  }));

  // A fixed pseudo-random spread so the charts always look believable.
  let s = 7;
  const next = () => ((s = (s * 9301 + 49297) % 233280) / 233280);

  DB.ratings = [];
  const normalUsers = DB.users.filter((u) => u.role === 'USER');
  for (const store of DB.stores) {
    for (const user of normalUsers) {
      if (next() < 0.22) continue; // not everyone rates every store
      const bias = [4, 5, 3, 5, 4, 3, 4, 2][store.id % 8];
      const value = Math.max(1, Math.min(5, Math.round(bias + (next() - 0.5) * 2.4)));
      DB.ratings.push({ userId: user.id, storeId: store.id, value });
    }
  }
}
seed();

/* ---------------------------------------------------------
   2. "Query layer" — the same shape the API returns
   --------------------------------------------------------- */
const q = {
  storeRatings: (storeId) => DB.ratings.filter((r) => r.storeId === storeId),

  storeAverage(storeId) {
    const rs = q.storeRatings(storeId);
    if (!rs.length) return 0;
    return rs.reduce((a, r) => a + r.value, 0) / rs.length;
  },

  myRating: (storeId, userId) =>
    DB.ratings.find((r) => r.storeId === storeId && r.userId === userId)?.value || 0,

  storeOf: (ownerId) => DB.stores.find((s) => s.ownerId === ownerId),

  ownerAverage(ownerId) {
    const store = q.storeOf(ownerId);
    return store ? q.storeAverage(store.id) : 0;
  },

  distribution(storeId) {
    const rs = storeId ? q.storeRatings(storeId) : DB.ratings;
    return [1, 2, 3, 4, 5].map((star) => ({
      star,
      count: rs.filter((r) => r.value === star).length,
    }));
  },

  /** Submit or modify — exactly like the PUT /api/ratings/:storeId upsert. */
  upsertRating(userId, storeId, value) {
    const existing = DB.ratings.find((r) => r.userId === userId && r.storeId === storeId);
    if (existing) existing.value = value;
    else DB.ratings.push({ userId, storeId, value });
  },
};

/* ---------------------------------------------------------
   3. Validation — identical rules to the backend
   --------------------------------------------------------- */
const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/~`';])[\s\S]{8,16}$/;
const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const RULES = {
  name: (v = '') =>
    v.trim().length < 20 || v.trim().length > 60
      ? 'Name must be between 20 and 60 characters.' : '',
  email: (v = '') => (EMAIL_RULE.test(v.trim()) ? '' : 'Please enter a valid email address.'),
  address: (v = '') => (v.length > 400 ? 'Address cannot be longer than 400 characters.' : ''),
  password: (v = '') =>
    PASSWORD_RULE.test(v) ? ''
      : 'Password must be 8-16 characters with at least one uppercase letter and one special character.',
};

const validate = (values, schema) => {
  const errors = {};
  for (const [field, rule] of Object.entries(schema)) {
    const msg = rule(values[field] ?? '');
    if (msg) errors[field] = msg;
  }
  return errors;
};

/* ---------------------------------------------------------
   4. App state
   --------------------------------------------------------- */
const state = {
  user: null,
  view: 'login',
  toasts: [],
  modal: null,
  formErrors: {},
  formError: '',
  filters: { name: '', email: '', address: '', role: '' },
  search: { name: '', address: '' },
  sort: { key: 'name', dir: 'asc' },
  signup: { name: '', email: '', address: '', password: '' },
  login: { email: '', password: '' },
  draft: {},
  password: { currentPassword: '', newPassword: '', confirm: '' },
  passwordOk: '',
};

const HOME_FOR = { ADMIN: 'admin', USER: 'stores', OWNER: 'owner' };
const ROLE_LABEL = { ADMIN: 'Administrator', USER: 'Normal User', OWNER: 'Store Owner' };
const ROLE_SHORT = { ADMIN: 'Admin', USER: 'Normal User', OWNER: 'Store Owner' };
const ROLE_CLASS = { ADMIN: 'badge-admin', USER: 'badge-user', OWNER: 'badge-owner' };

/* ---------------------------------------------------------
   5. Tiny helpers
   --------------------------------------------------------- */
const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

function toast(message, kind = 'ok') {
  const id = Date.now() + Math.random();
  state.toasts.push({ id, message, kind });
  render();
  setTimeout(() => {
    state.toasts = state.toasts.filter((t) => t.id !== id);
    render();
  }, 3000);
}

function go(view) {
  state.view = view;
  state.formErrors = {};
  state.formError = '';
  state.passwordOk = '';
  state.sort = { key: 'name', dir: 'asc' };
  render();
  window.scrollTo({ top: 0 });
}

function sortRows(rows) {
  const { key, dir } = state.sort;
  return [...rows].sort((a, b) => {
    const av = a[key], bv = b[key];
    if (av === null || av === undefined) return 1;
    if (bv === null || bv === undefined) return -1;
    const cmp = typeof av === 'number' && typeof bv === 'number'
      ? av - bv
      : String(av).localeCompare(String(bv), undefined, { sensitivity: 'base' });
    return dir === 'asc' ? cmp : -cmp;
  });
}

window.setSort = (key) => {
  state.sort = { key, dir: state.sort.key === key && state.sort.dir === 'asc' ? 'desc' : 'asc' };
  render();
};

const th = (label, key, align = 'left') => `
  <th class="sortable" style="text-align:${align}" onclick="setSort('${key}')">
    ${label}
    <span class="sort-arrow${state.sort.key === key ? ' on' : ''}">
      ${state.sort.key === key ? (state.sort.dir === 'asc' ? '▲' : '▼') : '↕'}
    </span>
  </th>`;

const stars = (value) =>
  `<span class="star-static">${[1, 2, 3, 4, 5]
    .map((s) => `<span class="${s <= Math.round(value) ? 'on' : ''}">★</span>`).join('')}</span>`;

const starPicker = (storeId, value) =>
  `<span class="stars">${[1, 2, 3, 4, 5]
    .map((s) => `<button type="button" class="star-btn${s <= value ? ' filled' : ''}"
        onclick="rateStore(${storeId}, ${s})" aria-label="${s} stars">★</button>`).join('')}</span>`;

const chart = (data, gold = true) => {
  const max = Math.max(1, ...data.map((d) => d.value));
  return `<div class="chart">${data.map((d) => `
    <div class="chart-row">
      <span class="chart-label">${esc(d.label)}</span>
      <div class="chart-track"><div class="chart-fill${gold ? ' gold' : ''}" style="width:${(d.value / max) * 100}%"></div></div>
      <span class="chart-value">${d.value}</span>
    </div>`).join('')}</div>`;
};

const stat = ({ label, value, icon, tint = 'var(--primary-soft)', color = 'var(--primary-dark)', foot }) => `
  <div class="stat">
    <div class="stat-top">
      <span class="stat-label">${esc(label)}</span>
      <span class="stat-icon" style="background:${tint};color:${color}">${icon}</span>
    </div>
    <div class="stat-value">${esc(value)}</div>
    ${foot ? `<div class="stat-foot">${esc(foot)}</div>` : ''}
  </div>`;

const empty = (emoji, title, text = '') => `
  <div class="empty"><div class="empty-emoji">${emoji}</div>
  <div style="font-weight:600;color:var(--text)">${esc(title)}</div>
  ${text ? `<div style="font-size:13px;margin-top:4px">${esc(text)}</div>` : ''}</div>`;

const alertBox = (type, msg) => (msg ? `<div class="alert alert-${type}">${esc(msg)}</div>` : '');

const field = (label, control, error, hint) => `
  <div class="field">
    ${label ? `<label class="label">${esc(label)}</label>` : ''}
    ${control}
    ${error ? `<div class="error-text">${esc(error)}</div>`
      : hint ? `<div class="hint">${esc(hint)}</div>` : ''}
  </div>`;

/* Keeps typed values in `state` so a re-render never wipes the form. */
window.bind = (path, key, value) => { state[path][key] = value; };
window.bindLive = (path, key, value) => { state[path][key] = value; render(); };

/* ---------------------------------------------------------
   6. Actions
   --------------------------------------------------------- */
window.doLogin = (event, email, password) => {
  event?.preventDefault();
  const creds = email
    ? { email, password }
    : { email: state.login.email.trim(), password: state.login.password };

  const user = DB.users.find((u) => u.email.toLowerCase() === creds.email.toLowerCase());
  if (!user || user.password !== creds.password) {
    state.formError = 'Incorrect email or password.';
    return render();
  }

  state.user = user;
  state.formError = '';
  state.login = { email: '', password: '' };
  go(HOME_FOR[user.role]);
  toast(`Signed in as ${ROLE_LABEL[user.role]}.`);
};

window.doSignup = (event) => {
  event.preventDefault();
  const form = state.signup;
  const errors = validate(form, {
    name: RULES.name, email: RULES.email, address: RULES.address, password: RULES.password,
  });

  if (DB.users.some((u) => u.email.toLowerCase() === form.email.trim().toLowerCase())) {
    errors.email = 'That email is already registered.';
  }

  state.formErrors = errors;
  if (Object.keys(errors).length) return render();

  const user = {
    id: Math.max(...DB.users.map((u) => u.id)) + 1,
    name: form.name.trim(), email: form.email.trim(),
    address: form.address.trim(), password: form.password, role: 'USER',
  };
  DB.users.push(user);
  state.user = user;
  state.signup = { name: '', email: '', address: '', password: '' };
  go('stores');
  toast('Account created. Welcome to StoreRate!');
};

window.doLogout = () => {
  state.user = null;
  state.filters = { name: '', email: '', address: '', role: '' };
  state.search = { name: '', address: '' };
  go('login');
};

window.rateStore = (storeId, value) => {
  const had = q.myRating(storeId, state.user.id);
  q.upsertRating(state.user.id, storeId, value);
  render();
  toast(had ? `Rating updated to ${value} stars.` : `Thanks! You rated this store ${value} stars.`);
};

window.openModal = (kind) => {
  state.modal = kind;
  state.draft = kind === 'user'
    ? { name: '', email: '', password: '', address: '', role: 'USER' }
    : { name: '', email: '', address: '', ownerId: '' };
  state.formErrors = {};
  state.formError = '';
  render();
};

window.closeModal = () => { state.modal = null; state.formErrors = {}; render(); };

window.viewUser = (id) => { state.modal = 'detail:' + id; render(); };

window.saveUser = () => {
  const d = state.draft;
  const errors = validate(d, {
    name: RULES.name, email: RULES.email, address: RULES.address, password: RULES.password,
  });
  if (DB.users.some((u) => u.email.toLowerCase() === (d.email || '').trim().toLowerCase())) {
    errors.email = 'That email is already registered.';
  }
  state.formErrors = errors;
  if (Object.keys(errors).length) return render();

  DB.users.push({
    id: Math.max(...DB.users.map((u) => u.id)) + 1,
    name: d.name.trim(), email: d.email.trim(), address: d.address.trim(),
    password: d.password, role: d.role,
  });
  state.modal = null;
  render();
  toast('User created successfully.');
};

window.saveStore = () => {
  const d = state.draft;
  const errors = validate(d, { name: RULES.name, email: RULES.email, address: RULES.address });
  if (DB.stores.some((s) => s.email.toLowerCase() === (d.email || '').trim().toLowerCase())) {
    errors.email = 'A store with that email already exists.';
  }
  state.formErrors = errors;
  if (Object.keys(errors).length) return render();

  DB.stores.push({
    id: Math.max(...DB.stores.map((s) => s.id)) + 1,
    name: d.name.trim(), email: d.email.trim(), address: d.address.trim(),
    ownerId: d.ownerId ? Number(d.ownerId) : null,
  });
  state.modal = null;
  render();
  toast('Store added successfully.');
};

window.savePassword = (event) => {
  event.preventDefault();
  const f = state.password;
  const errors = {};
  if (f.currentPassword !== state.user.password) errors.currentPassword = 'Your current password is incorrect.';
  const pw = RULES.password(f.newPassword);
  if (pw) errors.newPassword = pw;
  if (f.newPassword !== f.confirm) errors.confirm = 'The two passwords do not match.';

  state.formErrors = errors;
  state.passwordOk = '';
  if (Object.keys(errors).length) return render();

  state.user.password = f.newPassword;
  state.password = { currentPassword: '', newPassword: '', confirm: '' };
  state.passwordOk = 'Your password has been updated.';
  render();
  toast('Password updated successfully.');
};

window.resetDemo = () => {
  seed();
  state.user = null;
  go('login');
  toast('Demo data reset.');
};

/* ---------------------------------------------------------
   7. Views
   --------------------------------------------------------- */
function viewLogin() {
  return `
  <div class="auth-wrap">
    <aside class="auth-side">
      <h1>Every store.<br>Every honest rating.</h1>
      <p>One login, three experiences. Administrators manage the platform, customers rate
      the stores they visit, and owners see exactly what their customers think.</p>
      <div class="auth-points">
        <div class="auth-point"><span>🛡️</span><span><b>Role-based access</b><small>Admin, Normal User and Store Owner, from a single sign-in.</small></span></div>
        <div class="auth-point"><span>⭐</span><span><b>1-5 star ratings</b><small>Submit once, change it any time you like.</small></span></div>
        <div class="auth-point"><span>📊</span><span><b>Live insights</b><small>Averages and rating spread update the moment someone rates.</small></span></div>
      </div>
    </aside>
    <main class="auth-main">
      <div class="auth-card">
        <h2 class="auth-title">Welcome back</h2>
        <p class="auth-sub">Sign in to continue to StoreRate.</p>
        ${alertBox('error', state.formError)}
        <form onsubmit="doLogin(event)">
          ${field('Email address',
            `<input class="input" type="email" required value="${esc(state.login.email)}"
              oninput="bind('login','email',this.value)" placeholder="you@example.com">`)}
          ${field('Password',
            `<input class="input" type="password" required value="${esc(state.login.password)}"
              oninput="bind('login','password',this.value)" placeholder="••••••••">`)}
          <button class="btn btn-primary btn-block">Sign in</button>
        </form>
        <p style="margin-top:18px;font-size:14px;color:var(--text-muted)">
          New here? <a href="#" onclick="go('signup');return false">Create an account</a>
        </p>
        <div class="demo-box">
          <h4>Try it instantly — password: Admin@123</h4>
          <div class="demo-btns">
            <button class="btn btn-ghost btn-sm" onclick="doLogin(event,'admin@storerate.com','Admin@123')">Sign in as Administrator</button>
            <button class="btn btn-ghost btn-sm" onclick="doLogin(event,'vikram.user@storerate.com','Admin@123')">Sign in as Normal User</button>
            <button class="btn btn-ghost btn-sm" onclick="doLogin(event,'rajesh.owner@storerate.com','Admin@123')">Sign in as Store Owner</button>
          </div>
        </div>
      </div>
    </main>
  </div>`;
}

function viewSignup() {
  const f = state.signup, e = state.formErrors;
  return `
  <div class="auth-wrap">
    <aside class="auth-side">
      <h1>Join in under<br>a minute.</h1>
      <p>Create a free account to rate the stores you visit and see what everyone else thinks before you go.</p>
      <div class="auth-points">
        <div class="auth-point"><span>✍️</span><span><b>Rate any store</b><small>One rating per store, editable whenever you change your mind.</small></span></div>
        <div class="auth-point"><span>🔎</span><span><b>Search fast</b><small>Find stores by name or address instantly.</small></span></div>
        <div class="auth-point"><span>🔒</span><span><b>Your data is safe</b><small>Passwords are hashed with bcrypt, never stored as text.</small></span></div>
      </div>
    </aside>
    <main class="auth-main">
      <div class="auth-card">
        <h2 class="auth-title">Create your account</h2>
        <p class="auth-sub">Signing up creates a Normal User account.</p>
        <form onsubmit="doSignup(event)" novalidate>
          ${field('Full name',
            `<input class="input${e.name ? ' invalid' : ''}" maxlength="60" value="${esc(f.name)}"
              oninput="bindLive('signup','name',this.value)" placeholder="e.g. Vikram Aditya Ramachandran">`,
            e.name, `Between 20 and 60 characters (${f.name.trim().length}/60).`)}
          ${field('Email address',
            `<input class="input${e.email ? ' invalid' : ''}" type="email" value="${esc(f.email)}"
              oninput="bind('signup','email',this.value)" placeholder="you@example.com">`, e.email)}
          ${field('Address',
            `<textarea class="textarea${e.address ? ' invalid' : ''}" maxlength="400"
              oninput="bindLive('signup','address',this.value)"
              placeholder="Street, city, state and postcode">${esc(f.address)}</textarea>`,
            e.address, `Maximum 400 characters (${f.address.length}/400).`)}
          ${field('Password',
            `<input class="input${e.password ? ' invalid' : ''}" type="password" value="${esc(f.password)}"
              oninput="bind('signup','password',this.value)" placeholder="••••••••">`,
            e.password, '8-16 characters, at least one uppercase letter and one special character.')}
          <button class="btn btn-primary btn-block">Create account</button>
        </form>
        <p style="margin-top:18px;font-size:14px;color:var(--text-muted)">
          Already have an account? <a href="#" onclick="go('login');return false">Sign in</a>
        </p>
      </div>
    </main>
  </div>`;
}

function navbar() {
  const links = {
    ADMIN: [['admin', 'Dashboard'], ['admin-stores', 'Stores'], ['admin-users', 'Users']],
    USER: [['stores', 'Browse Stores']],
    OWNER: [['owner', 'My Store']],
  }[state.user.role];

  return `
  <header class="navbar">
    <div class="navbar-inner">
      <span class="brand"><span class="brand-mark">★</span> StoreRate</span>
      <nav class="nav-links">
        ${links.map(([v, label]) =>
          `<a href="#" class="nav-link${state.view === v ? ' active' : ''}"
             onclick="go('${v}');return false">${label}</a>`).join('')}
        <a href="#" class="nav-link${state.view === 'password' ? ' active' : ''}"
           onclick="go('password');return false">Password</a>
      </nav>
      <div class="nav-right">
        <div class="who">
          <strong>${esc(state.user.name)}</strong>
          <span>${ROLE_LABEL[state.user.role]}</span>
        </div>
        <div class="avatar">${initials(state.user.name)}</div>
        <button class="btn btn-ghost btn-sm" onclick="doLogout()">Log out</button>
      </div>
    </div>
  </header>`;
}

function viewAdminDashboard() {
  const totalRatings = DB.ratings.length;
  const platformAvg = totalRatings
    ? (DB.ratings.reduce((a, r) => a + r.value, 0) / totalRatings).toFixed(2) : '—';
  const byRole = DB.users.reduce((acc, u) => ({ ...acc, [u.role]: (acc[u.role] || 0) + 1 }), {});

  const top = DB.stores
    .map((s) => ({ ...s, avg: q.storeAverage(s.id), count: q.storeRatings(s.id).length }))
    .filter((s) => s.count > 0)
    .sort((a, b) => b.avg - a.avg || b.count - a.count)
    .slice(0, 5);

  return `
  <div class="page">
    <div class="page-head">
      <h1 class="page-title">Platform overview</h1>
      <p class="page-sub">Everything happening across StoreRate, at a glance.</p>
    </div>

    <div class="grid grid-4" style="margin-bottom:20px">
      ${stat({ label: 'Total users', value: DB.users.length, icon: '👥',
        foot: `${byRole.USER || 0} normal · ${byRole.OWNER || 0} owners · ${byRole.ADMIN || 0} admin` })}
      ${stat({ label: 'Total stores', value: DB.stores.length, icon: '🏪',
        tint: 'var(--success-soft)', color: '#047857', foot: 'Registered on the platform' })}
      ${stat({ label: 'Total ratings', value: totalRatings, icon: '⭐',
        tint: 'var(--warning-soft)', color: '#b45309', foot: 'Submitted by customers' })}
      ${stat({ label: 'Platform average', value: platformAvg, icon: '📈',
        tint: '#f3e8ff', color: '#7e22ce', foot: 'Mean of every rating' })}
    </div>

    <div class="grid grid-2">
      <section class="card">
        <div class="card-head"><div>
          <div class="card-title">Rating distribution</div>
          <div class="card-sub">How customers are scoring stores overall</div>
        </div></div>
        <div class="card-pad">
          ${chart(q.distribution().map((d) => ({ label: `${d.star} star${d.star > 1 ? 's' : ''}`, value: d.count })))}
          <div class="chart-foot">
            <div><span class="chart-foot-value">${platformAvg}</span><span class="chart-foot-label">average score</span></div>
            <div><span class="chart-foot-value">${totalRatings}</span><span class="chart-foot-label">ratings collected</span></div>
            <div><span class="chart-foot-value">${DB.stores.filter((s) => q.storeRatings(s.id).length).length}</span><span class="chart-foot-label">stores rated</span></div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div>
          <div class="card-title">Top rated stores</div>
          <div class="card-sub">Highest average rating first</div>
        </div></div>
        ${top.length === 0 ? empty('🏪', 'No ratings yet') : `
        <div class="table-wrap"><table class="data">
          <thead><tr><th>Store</th><th>Rating</th><th style="text-align:right">Reviews</th></tr></thead>
          <tbody>${top.map((s) => `
            <tr>
              <td class="cell-strong cell-clip">${esc(s.name)}</td>
              <td><div class="row" style="gap:8px">${stars(s.avg)}<strong>${s.avg.toFixed(2)}</strong></div></td>
              <td style="text-align:right" class="cell-muted">${s.count}</td>
            </tr>`).join('')}</tbody>
        </table></div>`}
      </section>
    </div>
  </div>`;
}

function viewAdminStores() {
  const f = state.filters;
  const rows = sortRows(DB.stores
    .filter((s) =>
      s.name.toLowerCase().includes(f.name.toLowerCase()) &&
      s.email.toLowerCase().includes(f.email.toLowerCase()) &&
      (s.address || '').toLowerCase().includes(f.address.toLowerCase()))
    .map((s) => ({
      ...s,
      owner: DB.users.find((u) => u.id === s.ownerId)?.name || 'Unassigned',
      average_rating: q.storeAverage(s.id),
      total: q.storeRatings(s.id).length,
    })));

  return `
  <div class="page">
    <div class="page-head row-between">
      <div>
        <h1 class="page-title">Stores</h1>
        <p class="page-sub">${DB.stores.length} stores registered · showing ${rows.length}.</p>
      </div>
      <button class="btn btn-primary" onclick="openModal('store')">+ Add store</button>
    </div>

    <section class="card">
      <div class="filters">
        <input class="input" placeholder="Filter by name" value="${esc(f.name)}" oninput="bindLive('filters','name',this.value)">
        <input class="input" placeholder="Filter by email" value="${esc(f.email)}" oninput="bindLive('filters','email',this.value)">
        <input class="input" placeholder="Filter by address" value="${esc(f.address)}" oninput="bindLive('filters','address',this.value)">
      </div>
      ${rows.length === 0 ? empty('🏪', 'No stores match those filters') : `
      <div class="table-wrap"><table class="data">
        <thead><tr>
          ${th('Name', 'name')}${th('Email', 'email')}${th('Address', 'address')}
          ${th('Owner', 'owner')}${th('Rating', 'average_rating', 'right')}
        </tr></thead>
        <tbody>${rows.map((s) => `
          <tr>
            <td class="cell-strong">${esc(s.name)}</td>
            <td class="cell-muted">${esc(s.email)}</td>
            <td class="cell-muted cell-clip">${esc(s.address)}</td>
            <td class="cell-muted cell-clip">${esc(s.owner)}</td>
            <td style="text-align:right">${s.average_rating
              ? `<div class="row" style="justify-content:flex-end;gap:8px">${stars(s.average_rating)}
                 <strong>${s.average_rating.toFixed(2)}</strong>
                 <span class="cell-muted">(${s.total})</span></div>`
              : '<span class="cell-muted">Not rated</span>'}</td>
          </tr>`).join('')}</tbody>
      </table></div>`}
    </section>
  </div>`;
}

function viewAdminUsers() {
  const f = state.filters;
  const rows = sortRows(DB.users
    .filter((u) =>
      u.name.toLowerCase().includes(f.name.toLowerCase()) &&
      u.email.toLowerCase().includes(f.email.toLowerCase()) &&
      (u.address || '').toLowerCase().includes(f.address.toLowerCase()) &&
      (!f.role || u.role === f.role))
    .map((u) => ({ ...u, roleLabel: ROLE_SHORT[u.role], rating: q.ownerAverage(u.id) })));

  return `
  <div class="page">
    <div class="page-head row-between">
      <div>
        <h1 class="page-title">Users</h1>
        <p class="page-sub">${DB.users.length} accounts on the platform · showing ${rows.length}.</p>
      </div>
      <button class="btn btn-primary" onclick="openModal('user')">+ Add user</button>
    </div>

    <section class="card">
      <div class="filters">
        <input class="input" placeholder="Filter by name" value="${esc(f.name)}" oninput="bindLive('filters','name',this.value)">
        <input class="input" placeholder="Filter by email" value="${esc(f.email)}" oninput="bindLive('filters','email',this.value)">
        <input class="input" placeholder="Filter by address" value="${esc(f.address)}" oninput="bindLive('filters','address',this.value)">
        <select class="select" onchange="bindLive('filters','role',this.value)">
          ${[['', 'All roles'], ['ADMIN', 'Admin'], ['USER', 'Normal User'], ['OWNER', 'Store Owner']]
            .map(([v, l]) => `<option value="${v}"${f.role === v ? ' selected' : ''}>${l}</option>`).join('')}
        </select>
      </div>
      ${rows.length === 0 ? empty('🔍', 'No users match those filters', 'Try clearing one of the filters above.') : `
      <div class="table-wrap"><table class="data">
        <thead><tr>
          ${th('Name', 'name')}${th('Email', 'email')}${th('Address', 'address')}${th('Role', 'roleLabel')}
          <th style="text-align:right">Rating</th><th></th>
        </tr></thead>
        <tbody>${rows.map((u) => `
          <tr>
            <td class="cell-strong">${esc(u.name)}</td>
            <td class="cell-muted">${esc(u.email)}</td>
            <td class="cell-muted cell-clip">${esc(u.address)}</td>
            <td><span class="badge ${ROLE_CLASS[u.role]}">${ROLE_SHORT[u.role]}</span></td>
            <td style="text-align:right">${u.role === 'OWNER' && u.rating
              ? `<span class="rating-pill">★ ${u.rating.toFixed(2)}</span>`
              : '<span class="cell-muted">—</span>'}</td>
            <td style="text-align:right"><button class="btn btn-soft btn-sm" onclick="viewUser(${u.id})">View</button></td>
          </tr>`).join('')}</tbody>
      </table></div>`}
    </section>
  </div>`;
}

function viewUserStores() {
  const s = state.search;
  const rows = sortRows(DB.stores
    .filter((st) =>
      st.name.toLowerCase().includes(s.name.toLowerCase()) &&
      (st.address || '').toLowerCase().includes(s.address.toLowerCase()))
    .map((st) => ({
      ...st,
      average_rating: q.storeAverage(st.id),
      total: q.storeRatings(st.id).length,
      mine: q.myRating(st.id, state.user.id),
    })));

  const ratedCount = DB.stores.filter((st) => q.myRating(st.id, state.user.id)).length;

  return `
  <div class="page">
    <div class="page-head">
      <h1 class="page-title">Browse stores</h1>
      <p class="page-sub">${DB.stores.length} stores available · you have rated ${ratedCount} of them.</p>
    </div>

    <section class="card">
      <div class="filters" style="grid-template-columns:1fr 1fr">
        <input class="input" placeholder="🔍  Search by store name" value="${esc(s.name)}" oninput="bindLive('search','name',this.value)">
        <input class="input" placeholder="📍  Search by address" value="${esc(s.address)}" oninput="bindLive('search','address',this.value)">
      </div>
      ${rows.length === 0 ? empty('🏪', 'No stores found', 'Try a different name or address.') : `
      <div class="table-wrap"><table class="data">
        <thead><tr>
          ${th('Store', 'name')}${th('Address', 'address')}${th('Overall rating', 'average_rating')}
          <th>Your rating</th><th>Rate this store</th>
        </tr></thead>
        <tbody>${rows.map((st) => `
          <tr>
            <td class="cell-strong">${esc(st.name)}</td>
            <td class="cell-muted cell-clip">${esc(st.address)}</td>
            <td>${st.average_rating
              ? `<div class="row" style="gap:8px">${stars(st.average_rating)}
                 <strong>${st.average_rating.toFixed(2)}</strong>
                 <span class="cell-muted">(${st.total})</span></div>`
              : '<span class="cell-muted">Not rated yet</span>'}</td>
            <td>${st.mine
              ? `<span class="rating-pill">★ ${st.mine}</span>`
              : '<span class="rating-pill none">Not rated</span>'}</td>
            <td><div class="row" style="gap:10px">
              ${starPicker(st.id, st.mine)}
              ${st.mine ? '<span class="cell-muted" style="font-size:12px">click to change</span>' : ''}
            </div></td>
          </tr>`).join('')}</tbody>
      </table></div>`}
    </section>
  </div>`;
}

function viewOwner() {
  const store = q.storeOf(state.user.id);
  if (!store) {
    return `<div class="page"><div class="card card-pad">
      ${empty('🏪', 'No store linked to your account', 'An administrator can assign a store to you.')}
    </div></div>`;
  }

  const avg = q.storeAverage(store.id);
  const dist = q.distribution(store.id);
  const raters = sortRows(q.storeRatings(store.id).map((r) => {
    const u = DB.users.find((x) => x.id === r.userId);
    return { id: r.userId, name: u.name, email: u.email, rating: r.value };
  }));

  return `
  <div class="page">
    <div class="page-head">
      <h1 class="page-title">${esc(store.name)}</h1>
      <p class="page-sub">${esc(store.address)}</p>
    </div>

    <div class="grid grid-4" style="margin-bottom:20px">
      ${stat({ label: 'Average rating', value: avg ? avg.toFixed(2) : '—', icon: '⭐',
        tint: 'var(--warning-soft)', color: '#b45309', foot: avg ? 'Out of 5.00' : 'No ratings yet' })}
      ${stat({ label: 'Total ratings', value: raters.length, icon: '🧾', foot: 'Customers who rated you' })}
      ${stat({ label: '5-star reviews', value: dist.find((d) => d.star === 5).count, icon: '🏆',
        tint: 'var(--success-soft)', color: '#047857', foot: 'Your happiest customers' })}
      ${stat({ label: 'Needs attention', value: dist.filter((d) => d.star <= 2).reduce((a, d) => a + d.count, 0),
        icon: '⚠️', tint: 'var(--danger-soft)', color: '#b91c1c', foot: 'Ratings of 1 or 2 stars' })}
    </div>

    <div class="grid grid-2">
      <section class="card">
        <div class="card-head"><div>
          <div class="card-title">Rating breakdown</div>
          <div class="card-sub">How your customers scored you</div>
        </div></div>
        <div class="card-pad">
          ${chart(dist.map((d) => ({ label: `${d.star} star${d.star > 1 ? 's' : ''}`, value: d.count })))}
          <div class="chart-foot">
            <div><span class="chart-foot-value">${avg ? avg.toFixed(2) : '—'}</span><span class="chart-foot-label">average score</span></div>
            <div><span class="chart-foot-value">${raters.length}</span><span class="chart-foot-label">customers rated</span></div>
            <div><span class="chart-foot-value">${raters.length ? Math.round((dist.filter((d) => d.star >= 4).reduce((a, d) => a + d.count, 0) / raters.length) * 100) + '%' : '—'}</span><span class="chart-foot-label">rated 4 or 5</span></div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div>
          <div class="card-title">Who rated your store</div>
          <div class="card-sub">${raters.length} customer${raters.length === 1 ? '' : 's'}</div>
        </div></div>
        ${raters.length === 0 ? empty('📭', 'No ratings yet') : `
        <div class="table-wrap"><table class="data">
          <thead><tr>${th('Customer', 'name')}${th('Email', 'email')}${th('Rating', 'rating')}</tr></thead>
          <tbody>${raters.map((r) => `
            <tr>
              <td class="cell-strong">${esc(r.name)}</td>
              <td class="cell-muted cell-clip">${esc(r.email)}</td>
              <td><div class="row" style="gap:8px">${stars(r.rating)}<strong>${r.rating}</strong></div></td>
            </tr>`).join('')}</tbody>
        </table></div>`}
      </section>
    </div>
  </div>`;
}

function viewPassword() {
  const e = state.formErrors, f = state.password;
  return `
  <div class="page" style="max-width:620px">
    <div class="page-head">
      <h1 class="page-title">Update password</h1>
      <p class="page-sub">Signed in as ${esc(state.user.email)}</p>
    </div>
    <section class="card card-pad">
      ${alertBox('success', state.passwordOk)}
      <form onsubmit="savePassword(event)" novalidate>
        ${field('Current password',
          `<input class="input${e.currentPassword ? ' invalid' : ''}" type="password" value="${esc(f.currentPassword)}"
            oninput="bind('password','currentPassword',this.value)">`, e.currentPassword)}
        ${field('New password',
          `<input class="input${e.newPassword ? ' invalid' : ''}" type="password" value="${esc(f.newPassword)}"
            oninput="bind('password','newPassword',this.value)">`, e.newPassword,
          '8-16 characters, at least one uppercase letter and one special character.')}
        ${field('Confirm new password',
          `<input class="input${e.confirm ? ' invalid' : ''}" type="password" value="${esc(f.confirm)}"
            oninput="bind('password','confirm',this.value)">`, e.confirm)}
        <button class="btn btn-primary">Update password</button>
      </form>
    </section>
  </div>`;
}

/* ---------------- Modals ---------------- */
function modalHtml() {
  if (!state.modal) return '';
  const d = state.draft, e = state.formErrors;

  if (state.modal.startsWith('detail:')) {
    const u = DB.users.find((x) => x.id === Number(state.modal.split(':')[1]));
    const rating = q.ownerAverage(u.id);
    const row = (label, value) => `
      <div style="display:grid;grid-template-columns:110px 1fr;gap:12px;padding:10px 0;border-bottom:1px solid var(--border)">
        <span class="cell-muted">${label}</span><span>${value}</span></div>`;
    return shellModal('User details', `
      ${row('Name', `<strong>${esc(u.name)}</strong>`)}
      ${row('Email', esc(u.email))}
      ${row('Address', esc(u.address || '—'))}
      ${row('Role', `<span class="badge ${ROLE_CLASS[u.role]}">${ROLE_SHORT[u.role]}</span>`)}
      ${u.role === 'OWNER' ? row('Store rating', rating
        ? `<span class="row" style="gap:8px">${stars(rating)}<strong>${rating.toFixed(2)}</strong>
           <span class="cell-muted">(${q.storeRatings(q.storeOf(u.id).id).length} ratings)</span></span>`
        : 'No ratings yet') : ''}
    `, `<button class="btn btn-ghost" onclick="closeModal()">Close</button>`);
  }

  if (state.modal === 'user') {
    return shellModal('Add a new user', `
      ${field('Name', `<input class="input${e.name ? ' invalid' : ''}" maxlength="60" value="${esc(d.name)}"
          oninput="bindLive('draft','name',this.value)">`, e.name,
        `20-60 characters (${(d.name || '').trim().length}/60).`)}
      ${field('Email', `<input class="input${e.email ? ' invalid' : ''}" type="email" value="${esc(d.email)}"
          oninput="bind('draft','email',this.value)">`, e.email)}
      ${field('Password', `<input class="input${e.password ? ' invalid' : ''}" type="password" value="${esc(d.password)}"
          oninput="bind('draft','password',this.value)">`, e.password,
        '8-16 chars, 1 uppercase, 1 special character.')}
      ${field('Address', `<textarea class="textarea${e.address ? ' invalid' : ''}" maxlength="400"
          oninput="bindLive('draft','address',this.value)">${esc(d.address)}</textarea>`, e.address,
        `Max 400 characters (${(d.address || '').length}/400).`)}
      ${field('Role', `<select class="select" onchange="bind('draft','role',this.value)">
          ${[['USER', 'Normal User'], ['OWNER', 'Store Owner'], ['ADMIN', 'Administrator']]
            .map(([v, l]) => `<option value="${v}"${d.role === v ? ' selected' : ''}>${l}</option>`).join('')}
        </select>`)}
    `, `<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveUser()">Create user</button>`);
  }

  if (state.modal === 'store') {
    const owners = DB.users.filter((u) => u.role === 'OWNER');
    return shellModal('Add a new store', `
      ${field('Store name', `<input class="input${e.name ? ' invalid' : ''}" maxlength="60" value="${esc(d.name)}"
          oninput="bindLive('draft','name',this.value)">`, e.name,
        `20-60 characters (${(d.name || '').trim().length}/60).`)}
      ${field('Store email', `<input class="input${e.email ? ' invalid' : ''}" type="email" value="${esc(d.email)}"
          oninput="bind('draft','email',this.value)">`, e.email)}
      ${field('Address', `<textarea class="textarea${e.address ? ' invalid' : ''}" maxlength="400"
          oninput="bindLive('draft','address',this.value)">${esc(d.address)}</textarea>`, e.address,
        `Max 400 characters (${(d.address || '').length}/400).`)}
      ${field('Store owner', `<select class="select" onchange="bind('draft','ownerId',this.value)">
          <option value="">No owner assigned</option>
          ${owners.map((o) => `<option value="${o.id}">${esc(o.name)} — ${esc(o.email)}</option>`).join('')}
        </select>`, '', 'Optional — links the store to a Store Owner account.')}
    `, `<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveStore()">Create store</button>`);
  }

  return '';
}

const shellModal = (title, body, footer) => `
  <div class="modal-backdrop" onclick="closeModal()">
    <div class="modal" onclick="event.stopPropagation()">
      <div class="modal-head"><h3 class="card-title">${esc(title)}</h3>
        <button class="icon-btn" onclick="closeModal()">×</button></div>
      <div class="modal-body">${body}</div>
      <div class="modal-foot">${footer}</div>
    </div>
  </div>`;

/* ---------------------------------------------------------
   8. Render
   --------------------------------------------------------- */
const VIEWS = {
  login: viewLogin,
  signup: viewSignup,
  admin: viewAdminDashboard,
  'admin-stores': viewAdminStores,
  'admin-users': viewAdminUsers,
  stores: viewUserStores,
  owner: viewOwner,
  password: viewPassword,
};

function render() {
  const active = document.activeElement;
  const activeKey = active?.getAttribute?.('oninput') || active?.getAttribute?.('onchange');
  const caret = active?.selectionStart;

  const signedIn = !!state.user;
  const body = (VIEWS[state.view] || viewLogin)();

  document.getElementById('app').innerHTML = `
    ${signedIn ? `<div class="app-shell">${navbar()}${body}</div>` : body}
    ${modalHtml()}
    <div class="toast-stack">
      ${state.toasts.map((t) => `<div class="toast ${t.kind}">${esc(t.message)}</div>`).join('')}
    </div>
    ${signedIn ? `<button class="reset-btn" onclick="resetDemo()" title="Reset all demo data">↻ Reset demo</button>` : ''}
  `;

  // Put the cursor back where it was so typing in a filter feels native.
  if (activeKey) {
    const el = document.querySelector(`[oninput="${activeKey}"], [onchange="${activeKey}"]`);
    if (el) {
      el.focus();
      if (caret !== undefined && el.setSelectionRange) {
        try { el.setSelectionRange(caret, caret); } catch (_) { /* number/date inputs */ }
      }
    }
  }
}

render();
