
/* ============================================================
   RUANG BACA — auth.js (register.html & login.html)
============================================================ */
(function () {
  function bindRegister() {
    const form = document.getElementById('registerForm');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const err = document.getElementById('formError');
      err.textContent = '';
      const nama = form.nama.value.trim();
      const hp = form.hp.value.trim();
      const email = form.email.value.trim();
      const pass = form.password.value;
      const pass2 = form.password2.value;

      if (nama.length < 3) { err.textContent = 'Nama lengkap minimal 3 karakter.'; return; }
      if (!RB.isHpValid(hp)) { err.textContent = 'Nomor HP tidak valid. Gunakan format Indonesia, misal 081234567890.'; return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Format email tidak valid.'; return; }
      if (pass.length < 6) { err.textContent = 'Kata sandi minimal 6 karakter.'; return; }
      if (pass !== pass2) { err.textContent = 'Konfirmasi kata sandi tidak sama.'; return; }

      const res = RB.register({ nama, hp, email, password: pass });
      if (!res.ok) { err.textContent = res.msg; return; }
      RB.toast('Pendaftaran berhasil! Silakan masuk.');
      setTimeout(() => location.href = 'login.html', 900);
    });
  }

  function bindLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const err = document.getElementById('formError');
      err.textContent = '';
      const res = RB.login(form.hp.value.trim(), form.password.value);
      if (!res.ok) { err.textContent = res.msg; return; }
      RB.toast('Selamat datang, ' + res.user.nama.split(' ')[0] + '!');
      const back = sessionStorage.getItem('rb_after_login');
      sessionStorage.removeItem('rb_after_login');
      setTimeout(() => location.href = back || 'index.html', 700);
    });
  }

  document.addEventListener('DOMContentLoaded', () => { bindRegister(); bindLogin(); });
})();
