/* ArtHub - Sign-In (register) & Login dalam satu halaman */
const $ = (id) => document.getElementById(id);

const hero = $('hero');
const heroTitle = $('heroTitle');
const tabRegister = $('tabRegister');
const tabLogin = $('tabLogin');
const registerForm = $('registerForm');
const loginForm = $('loginForm');

const TITLES = {
  register: '<span class="l1">Welcome Mate!</span><span class="l2">Lets start to new experience!</span>',
  login: '<span class="l1">Welcome Back!</span><span class="l2">Glad to see you, again!</span>',
};

/* ---------- Pindah tab ---------- */
function setMode(mode, updateHash = true) {
  const isLogin = mode === 'login';
  hero.dataset.mode = mode;
  heroTitle.innerHTML = TITLES[mode];
  tabRegister.setAttribute('aria-selected', String(!isLogin));
  tabLogin.setAttribute('aria-selected', String(isLogin));
  registerForm.hidden = isLogin;
  loginForm.hidden = !isLogin;
  if (updateHash) history.replaceState(null, '', isLogin ? '#login' : '#signin');
}

tabRegister.addEventListener('click', () => setMode('register'));
tabLogin.addEventListener('click', () => setMode('login'));
document.querySelectorAll('[data-go]').forEach((el) =>
  el.addEventListener('click', (e) => { e.preventDefault(); setMode(el.dataset.go); })
);
$('backBtn').addEventListener('click', () => {
  if (document.referrer && document.referrer.startsWith(location.origin) && history.length > 1) {
    history.back();
  } else {
    window.location.href = 'index.php';
  }
});
setMode(location.hash === '#login' ? 'login' : 'register', false);

// Font judul (Bebas Neue) dari Google Fonts; kalau tidak termuat pakai ukuran cadangan
if (document.fonts && document.fonts.load) {
  document.fonts.load('40px "Bebas Neue"').then((f) => {
    if (!f.length) hero.classList.add('fallback');
  }).catch(() => hero.classList.add('fallback'));
}

/* ---------- Tampilkan / sembunyikan password ---------- */
document.querySelectorAll('.eye').forEach((btn) =>
  btn.addEventListener('click', () => {
    const input = $(btn.dataset.target);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
  })
);

/* ---------- Tombol sosial (belum diimplementasi) ---------- */
document.querySelectorAll('[data-social]').forEach((btn) =>
  btn.addEventListener('click', () =>
    setMsg('l_msg', `Login dengan ${btn.dataset.social} belum tersedia.`, 'error')
  )
);

/* ---------- Helper ---------- */
function setMsg(id, text, type = 'error') {
  const el = $(id);
  el.textContent = text;
  el.className = 'msg ' + (text ? type : '');
}

async function post(url, data) {
  const res = await fetch(url, { method: 'POST', body: new URLSearchParams(data) });
  let json;
  try { json = await res.json(); } catch (_) { json = null; }
  if (!json) throw new Error('bad-response');
  return json;
}

const NETWORK_ERR = 'Tidak bisa terhubung ke server. Pastikan Apache & MySQL XAMPP menyala dan halaman dibuka lewat http://localhost/arthub/login.html';

/* ---------- Sign-In (Register) ---------- */
const rFields = ['r_nama', 'r_dd', 'r_mm', 'r_yyyy', 'r_email', 'r_pass', 'r_hp'];
const rBtn = $('r_btn');

function refreshRegisterBtn() {
  rBtn.disabled = !rFields.every((id) => $(id).value.trim() !== '');
}
rFields.forEach((id) => $(id).addEventListener('input', () => { refreshRegisterBtn(); setMsg('r_msg', ''); }));

// hanya angka di tanggal lahir & HP, lompat otomatis antar kolom tanggal
['r_dd', 'r_mm', 'r_yyyy', 'r_hp'].forEach((id) =>
  $(id).addEventListener('input', (e) => {
    const keepPlus = id === 'r_hp' && e.target.value.startsWith('+');
    e.target.value = (keepPlus ? '+' : '') + e.target.value.replace(/\D/g, '');
  })
);
$('r_dd').addEventListener('input', (e) => { if (e.target.value.length === 2) $('r_mm').focus(); });
$('r_mm').addEventListener('input', (e) => { if (e.target.value.length === 2) $('r_yyyy').focus(); });

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setMsg('r_msg', '');

  const dd = $('r_dd').value.padStart(2, '0');
  const mm = $('r_mm').value.padStart(2, '0');
  const yyyy = $('r_yyyy').value;
  if (yyyy.length !== 4) { setMsg('r_msg', 'Tahun lahir harus 4 digit (contoh: 2000)'); return; }
  if ($('r_pass').value.length < 8) { setMsg('r_msg', 'Password minimal 8 karakter'); return; }

  rBtn.disabled = true;
  rBtn.textContent = 'Memproses...';
  try {
    const data = await post('api/register.php', {
      nama_lengkap: $('r_nama').value.trim(),
      tgl_lahir: `${yyyy}-${mm}-${dd}`,
      email: $('r_email').value.trim(),
      password: $('r_pass').value,
      no_hp: $('r_hp').value.trim(),
    });
    if (data.success) {
      // pindah ke tab Login dengan email terisi
      $('l_email').value = $('r_email').value.trim();
      $('l_pass').value = '';
      registerForm.reset();
      setMode('login');
      refreshLoginBtn();
      setMsg('l_msg', data.message, 'ok');
      $('l_pass').focus();
      return;
    }
    setMsg('r_msg', data.message || 'Pendaftaran gagal');
  } catch (err) {
    setMsg('r_msg', NETWORK_ERR);
  } finally {
    rBtn.textContent = 'Sign-In';
    refreshRegisterBtn();
  }
});

/* ---------- Login ---------- */
const lBtn = $('l_btn');
function refreshLoginBtn() {
  lBtn.disabled = !($('l_email').value.trim() && $('l_pass').value);
}
['l_email', 'l_pass'].forEach((id) =>
  $(id).addEventListener('input', () => { refreshLoginBtn(); setMsg('l_msg', ''); })
);

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setMsg('l_msg', '');
  lBtn.disabled = true;
  lBtn.textContent = 'Memproses...';
  try {
    const data = await post('api/login.php', {
      email: $('l_email').value.trim(),
      password: $('l_pass').value,
    });
    if (data.success) {
      window.location.href = data.redirect;
      return;
    }
    setMsg('l_msg', data.message || 'Login gagal');
  } catch (err) {
    setMsg('l_msg', NETWORK_ERR);
  } finally {
    lBtn.textContent = 'Login';
    refreshLoginBtn();
  }
});
