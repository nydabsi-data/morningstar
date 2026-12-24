/* MORNING STAR - login page.
   Sign up: phone number + password. The phone (0XXXXXXXXX) becomes the username and the
   account gets a placeholder email on the site's own domain, which has no mail server (no email / SMS is sent).
   Sign in: phone number (or, for older accounts, username / email) + password. A username
   is turned into its email with the RPC public.email_for_username (see database/schema.sql). */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const APP = new URL('./', location.href).href;
  const USER_RE = /^[a-z0-9._-]{3,20}$/;
  // Phone sign-up: the phone number (0XXXXXXXXX) is the username; the account gets a
  // placeholder email on nydabsi-data.github.io: it resolves (Supabase rejects .invalid/.local/.test and
  // domains with no DNS) but has no MX record, so nothing is ever delivered. No email or SMS is sent.
  // Needs "Confirm email" switched off in Supabase (Authentication > Sign In / Providers > Email).
  const PHONE_DOMAIN = '@nydabsi-data.github.io';
  const phoneOf = (s) => {
    let d = String(s || '').replace(/[\s\-().]/g, '');
    if (/^\+?66\d{8,9}$/.test(d)) d = '0' + d.replace(/^\+?66/, '');
    return /^0\d{8,9}$/.test(d) ? d : '';
  };

  const CFG = window.PE_SUPABASE || {};
  const sb = CFG.url && CFG.key && window.supabase ? window.supabase.createClient(CFG.url, CFG.key) : null;

  const ERR = {
    'Invalid login credentials': 'เบอร์โทร หรือรหัสผ่านไม่ถูกต้อง',
    'User already registered': 'เบอร์นี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทน',
    'Email not confirmed': 'ยังไม่ได้ยืนยันอีเมล กรุณากดลิงก์ในอีเมลที่เราส่งไปก่อน',
    'Password should be at least 6 characters.': 'รหัสผ่านต้องมีอย่างน้อย 6 ตัว',
    'Email rate limit exceeded': 'ส่งอีเมลบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่'
  };
  let mode = 'in';
  const REMEMBER = 'ms_login_id';

  function say(text, kind) { const m = $('#msg'); m.textContent = text || ''; m.className = 'form-msg' + (kind ? ' ' + kind : ''); }
  const go = () => location.replace(APP);

  function setMode(m) {
    mode = m;
    const up = m === 'up';
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
    $('#email-wrap').classList.add('hidden');
    $('#pw2-wrap').classList.toggle('hidden', !up);
    $('#user-hint').classList.add('hidden');
    $('#remember-wrap').classList.toggle('hidden', up);
    $('#user-label').textContent = 'เบอร์โทรศัพท์';
    $('#user').placeholder = 'เช่น 0812345678';
    $('#user').setAttribute('inputmode', up ? 'tel' : 'text');
    $('#user').autocomplete = up ? 'tel' : 'username';
    $('#pw').autocomplete = up ? 'new-password' : 'current-password';
    $('#pw').placeholder = up ? 'อย่างน้อย 6 ตัว' : 'รหัสผ่านของคุณ';
    $('#submit').textContent = up ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ';
    say('');
    $('#user').focus();
  }

  async function signIn() {
    const raw = $('#user').value.trim(), pw = $('#pw').value;
    if (!raw) return say('กรุณากรอกเบอร์โทรศัพท์', 'err');
    if (pw.length < 6) return say('รหัสผ่านต้องมีอย่างน้อย 6 ตัว', 'err');
    // A phone number, or (older accounts) a username or an email
    const id = phoneOf(raw) || raw;
    let email = id;
    if (!id.includes('@')) {
      const { data, error } = await sb.rpc('email_for_username', { p_username: id.toLowerCase() });
      if (error) return say('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง', 'err');
      if (!data) return say('ไม่พบบัญชีของเบอร์นี้ ลองสมัครสมาชิกก่อน', 'err');
      email = data;
    }
    const { error } = await sb.auth.signInWithPassword({ email, password: pw });
    if (error) return say(ERR[error.message] || error.message, 'err');
    try { if ($('#remember').checked) localStorage.setItem(REMEMBER, id); else localStorage.removeItem(REMEMBER); } catch (e) { /* ignore */ }
    try { localStorage.removeItem('ohh_guest'); } catch (e) { /* ignore */ }
    go();
  }

  async function signUp() {
    const phone = phoneOf($('#user').value), pw = $('#pw').value, pw2 = $('#pw2').value;
    if (!phone || !USER_RE.test(phone)) return say('กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง เช่น 0812345678', 'err');
    if (pw.length < 6) return say('รหัสผ่านต้องมีอย่างน้อย 6 ตัว', 'err');
    if (pw !== pw2) return say('รหัสผ่านทั้งสองช่องไม่ตรงกัน', 'err');
    const avail = await sb.rpc('username_available', { p_username: phone });
    if (avail.error) return say('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง', 'err');
    if (!avail.data) return say('เบอร์นี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทน', 'err');
    const { data, error } = await sb.auth.signUp({ email: phone + PHONE_DOMAIN, password: pw, options: { data: { username: phone, phone } } });
    if (error) return say(ERR[error.message] || error.message, 'err');
    if (data && data.session) {
      try { localStorage.removeItem('ohh_guest'); localStorage.setItem(REMEMBER, phone); } catch (e) { /* ignore */ }
      return go();
    }
    $('#pw').value = ''; $('#pw2').value = '';
    say('สร้างบัญชีแล้ว แต่ยังเข้าใช้ไม่ได้: ผู้ดูแลต้องปิด "Confirm email" ใน Supabase ก่อน', 'err');
  }

  async function submit(e) {
    e.preventDefault();
    if (!sb) return say('ระบบบัญชียังไม่เปิดใช้งาน (กำลังเชื่อมต่อฐานข้อมูล) ระหว่างนี้กด "ลองใช้งานโดยไม่ต้องสมัคร" ได้เลย', 'err');
    const btn = $('#submit'); btn.disabled = true; say('กำลังดำเนินการ...');
    try { await (mode === 'in' ? signIn() : signUp()); }
    catch (err) { say('เชื่อมต่อไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่', 'err'); }
    btn.disabled = false;
  }

  document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $('#f').addEventListener('submit', submit);
  $('#eye').addEventListener('click', () => {
    const vis = $('#pw').type === 'password';
    $('#pw').type = $('#pw2').type = vis ? 'text' : 'password';
    $('#eye').textContent = vis ? 'ซ่อน' : 'แสดง';
  });
  $('#guest').addEventListener('click', () => { try { localStorage.setItem('ohh_guest', '1'); } catch (e) { /* ignore */ } go(); });

  // Coming back from the confirmation email → signed in → into the app
  if (sb) {
    sb.auth.onAuthStateChange((ev, session) => {
      if (session && (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION')) {
        try { localStorage.removeItem('ohh_guest'); } catch (e) { /* ignore */ }
        go();
      }
    });
  }

  setMode('in');
  // Fill in the email / username saved last time, then go straight to the password
  try { const saved = localStorage.getItem(REMEMBER); if (saved) { $('#user').value = saved; $('#pw').focus(); } else $('#remember').checked = true; } catch (e) { /* ignore */ }
})();
