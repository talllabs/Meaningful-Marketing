/* Password gate for the CDCPDA mockup pages (password: CDCPDA, any capitalization).
   Unlocking once unlocks every /for-CDCPDA page, and the browser remembers it. */
(function () {
  var KEY = 'cdcpda-unlocked';
  var PW = 'cdcpda';
  var unlocked = false;
  try { unlocked = localStorage.getItem(KEY) === 'true'; } catch (e) {}
  if (unlocked) return;

  var root = document.documentElement;
  root.classList.add('cdcpda-locked');
  var style = document.createElement('style');
  style.textContent =
    'html.cdcpda-locked body > *:not(#cdcpdaGate){display:none !important;}' +
    '#cdcpdaGate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;' +
      'background:#ece7de;font-family:"Source Sans 3","Helvetica Neue",Arial,sans-serif;}' +
    '#cdcpdaGate form{width:100%;max-width:400px;text-align:center;background:#fff;border-radius:8px;padding:40px 32px;box-shadow:0 20px 50px rgba(23,51,34,.14);border-top:6px solid #2d5a3a;}' +
    '#cdcpdaGate img{width:170px;height:auto;margin:0 auto 20px;display:block;}' +
    '#cdcpdaGate h1{margin:0 0 8px;font:800 24px/1.2 Montserrat,"Helvetica Neue",Arial,sans-serif;color:#173322;}' +
    '#cdcpdaGate p{margin:0 0 20px;color:#5d6a63;font-size:16px;line-height:1.5;}' +
    '#cdcpdaGate input{width:100%;box-sizing:border-box;padding:13px 16px;border-radius:4px;border:1px solid #dcd8cf;font:inherit;font-size:16px;margin-bottom:14px;}' +
    '#cdcpdaGate input:focus{outline:2px solid #e3a64f;border-color:transparent;}' +
    '#cdcpdaGate button{width:100%;padding:14px;border:0;border-radius:4px;background:#2d5a3a;color:#fff;font-family:inherit;font-weight:600;font-size:16px;cursor:pointer;}' +
    '#cdcpdaGate button:hover{background:#173322;}' +
    '#cdcpdaGate .err{display:none;color:#b3261e;font-size:14px;margin:-6px 0 14px;}';
  document.head.appendChild(style);

  function mount() {
    var gate = document.createElement('div');
    gate.id = 'cdcpdaGate';
    gate.innerHTML =
      '<form autocomplete="off">' +
      '<img src="/for-CDCPDA/assets/logo-green.png" alt="CDCPDA">' +
      '<h1>Website mockup</h1>' +
      '<p>Prepared by Meaningful Marketing. Please enter the password to continue.</p>' +
      '<input type="password" placeholder="Password" aria-label="Password">' +
      '<p class="err" role="alert">That password isn’t quite right. Please try again.</p>' +
      '<button type="submit">Continue</button>' +
      '</form>';
    document.body.appendChild(gate);
    var form = gate.querySelector('form');
    var input = gate.querySelector('input');
    var err = gate.querySelector('.err');
    input.focus();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if ((input.value || '').trim().toLowerCase() === PW) {
        try { localStorage.setItem(KEY, 'true'); } catch (x) {}
        root.classList.remove('cdcpda-locked');
        gate.remove();
      } else {
        err.style.display = 'block';
        input.value = '';
        input.focus();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
