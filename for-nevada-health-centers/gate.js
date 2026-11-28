/* Password gate for the Nevada Health Centers concept (password: health).
   Unlocking once unlocks every /for-nevada-health-centers page, and the browser remembers it. */
(function () {
  var KEY = 'nvhc-unlocked';
  var PW = 'health';
  var unlocked = false;
  try { unlocked = localStorage.getItem(KEY) === 'true'; } catch (e) {}
  if (unlocked) return;

  var root = document.documentElement;
  root.classList.add('nvhc-locked');
  var style = document.createElement('style');
  style.textContent =
    'html.nvhc-locked body > *:not(#nvhcGate){display:none !important;}' +
    '#nvhcGate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;' +
      'background:#f4f6f5;font-family:"Source Sans 3","Segoe UI",system-ui,sans-serif;}' +
    '#nvhcGate form{width:100%;max-width:400px;text-align:left;background:#fff;padding:32px 28px;border:1px solid #d3dad6;border-top:4px solid #1d4b3d;}' +
    '#nvhcGate img{width:160px;height:auto;margin:0 0 20px;display:block;}' +
    '#nvhcGate h1{margin:0 0 6px;font-size:22px;line-height:1.2;color:#1c2622;}' +
    '#nvhcGate p{margin:0 0 18px;color:#55625d;font-size:16px;line-height:1.5;}' +
    '#nvhcGate label{display:block;font-weight:700;font-size:14px;margin-bottom:5px;color:#1c2622;}' +
    '#nvhcGate input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #9aa6a0;font:inherit;font-size:16px;margin-bottom:14px;}' +
    '#nvhcGate input:focus{outline:3px solid #e0a400;outline-offset:1px;}' +
    '#nvhcGate button{width:100%;padding:13px;border:0;background:#1d4b3d;color:#fff;font-family:inherit;font-weight:700;font-size:16px;cursor:pointer;}' +
    '#nvhcGate button:hover{background:#12332a;}' +
    '#nvhcGate .err{display:none;color:#b3261e;font-size:14px;margin:-6px 0 14px;}';
  document.head.appendChild(style);

  function mount() {
    var gate = document.createElement('div');
    gate.id = 'nvhcGate';
    gate.innerHTML =
      '<form autocomplete="off">' +
      '<img src="/for-nevada-health-centers/assets/logo.png" alt="Nevada Health Centers">' +
      '<h1>Website redesign concept</h1>' +
      '<p>Prepared for Nevada Health Centers by Meaningful Marketing. Please enter the password to continue.</p>' +
      '<label for="nvhcPw">Password</label>' +
      '<input id="nvhcPw" type="password">' +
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
        root.classList.remove('nvhc-locked');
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
