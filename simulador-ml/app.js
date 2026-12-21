
(function(){
  "use strict";

  // Puerta de acceso sencilla para GitHub Pages (no sustituye autenticación real).
  const ACCESS_PASSWORD = "fabio";
  const ACCESS_SESSION_KEY = "ml_simulator_access";
  const gate = document.getElementById("accessGate");
  const accessForm = document.getElementById("accessForm");
  const accessInput = document.getElementById("accessPassword");
  const accessError = document.getElementById("accessError");

  function unlockAccess(){
    document.body.classList.remove("app-locked");
    if (gate) gate.hidden = true;
  }

  try {
    if (sessionStorage.getItem(ACCESS_SESSION_KEY) === "ok") unlockAccess();
  } catch (_) {}

  if (accessForm) {
    accessForm.addEventListener("submit", function(event){
      event.preventDefault();
      if (accessInput.value === ACCESS_PASSWORD) {
        try { sessionStorage.setItem(ACCESS_SESSION_KEY, "ok"); } catch (_) {}
        accessError.textContent = "";
        unlockAccess();
      } else {
        accessError.textContent = "Contraseña incorrecta. Inténtalo de nuevo.";
        accessInput.select();
      }
    });
  }
  const COM = 0.20;
  const IVA = 0.16;
  const SHIP = 30;
  const THRESHOLD = 299;
  const CARGO = 0.12;
  const REFUND = 0.055;

  const $ = (id) => document.getElementById(id);
  const money = (n) => '$' + (isFinite(n) ? Math.abs(n).toFixed(2) : '0.00');
  const dot = (n) => (isFinite(n) ? n.toFixed(2) : '0.00');
  const num = (el) => {
    const v = parseFloat(String(el.value).replace(',', '.'));
    return isFinite(v) && v >= 0 ? v : 0;
  };

  const mlPriceEl = $('mlPrice');
  const baseEl = $('baseInput');
  let syncing = false;

  function baseFromPrice(p){
    const afterCom = p * (1 - COM);
    const shipped = afterCom < THRESHOLD;
    const afterShip = shipped ? Math.max(afterCom - SHIP, 0) : afterCom;
    return { afterCom, shipped, afterShip, base: afterShip / (1 + IVA) };
  }

  function priceFromBase(b){
    const preTax = b * (1 + IVA);
    return preTax < (THRESHOLD - SHIP) ? (preTax + SHIP) / (1 - COM) : preTax / (1 - COM);
  }

  function render(){
    const base = num(baseEl);
    const p = num(mlPriceEl);
    const st = baseFromPrice(p);
    $('s1').textContent = '− ' + money(p * COM);
    if (st.shipped){
      $('s2').textContent = '− ' + money(SHIP);
      $('s2').className = 'v neg';
      $('s2note').textContent = 'se resta porque ' + dot(st.afterCom) + ' < $299';
    } else {
      $('s2').textContent = 'no aplica';
      $('s2').className = 'v off';
      $('s2note').textContent = dot(st.afterCom) + ' ≥ $299 · no se descuenta envío';
    }
    $('s3').textContent = dot(st.afterShip) + ' ÷ 1.16';
    $('baseOut').textContent = money(st.base);

    const cargo = base * CARGO;
    const iva = (base + cargo) * IVA;
    const sale = base + cargo + iva;
    const refund = (base + cargo) * REFUND;

    $('heroOut').textContent = money(base);
    $('strikeShip').textContent = money(SHIP);
    $('errEq').textContent = dot(base) + ' − ' + dot(SHIP) + ' = ' + dot(Math.max(base - SHIP, 0));
    const honest = base + refund;
    const wrong = Math.max(base - SHIP, 0);
    const diff = honest - wrong;
    const pct = honest > 0 ? (diff / honest) * 100 : 0;
    $('errWarn').textContent = 'Crees que te faltan ' + money(diff) + ' (' + pct.toFixed(0) + '%), cuando en realidad ese envío ya se descontó antes.';

    $('refundOut').textContent = '+' + money(refund);
    $('totalOut').textContent = '≈ ' + money(honest);
    $('refundSum').textContent = '+' + money(refund);
    $('desgRefund').textContent = '≈ ' + money(refund);

    const cost = num($('cost'));
    const log = num($('log'));
    const profit = honest - cost - log;
    const pEl = $('profitOut');
    pEl.textContent = (profit < 0 ? '−' : '') + money(profit);
    pEl.className = 'v ' + (profit < 0 ? 'neg' : 'pos');

    $('saleOut').textContent = money(sale);
    $('lgBase').textContent = money(base);
    $('lgCargo').textContent = money(cargo);
    $('lgIva').textContent = money(iva);

    const w = (x) => sale > 0 ? (x / sale) * 100 : 0;
    $('barBase').style.width = w(base) + '%';
    $('barCargo').style.width = w(cargo) + '%';
    $('barIva').style.width = w(iva) + '%';
  }

  mlPriceEl.addEventListener('input', function(){
    if (syncing) return;
    syncing = true;
    baseEl.value = baseFromPrice(num(mlPriceEl)).base.toFixed(2);
    syncing = false;
    render();
  });

  baseEl.addEventListener('input', function(){
    if (syncing) return;
    syncing = true;
    mlPriceEl.value = priceFromBase(num(baseEl)).toFixed(2);
    syncing = false;
    render();
  });

  $('cost').addEventListener('input', render);
  $('log').addEventListener('input', render);

  function bindToggle(btnId, bodyId){
    const btn = $(btnId), body = $(bodyId);
    btn.addEventListener('click', function(){
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      body.classList.toggle('open', !open);
    });
  }
  bindToggle('errToggle', 'errBody');
  bindToggle('desgToggle', 'desgBody');

  render();

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  document.querySelectorAll('.sc').forEach(function(el){
    const target = el.getAttribute('data-scramble') || '';
    if (reduce || !fine){ el.textContent = target; return; }
    const glyphs = '!<>-_\\/[]{}—=+*^?#$%&@';
    const startAt = performance.now();
    const perChar = 24;
    const lead = 180;
    function frame(now){
      const t = now - startAt;
      let out = '';
      let done = true;
      for (let i = 0; i < target.length; i++){
        const lockAt = lead + i * perChar;
        const ch = target[i];
        if (t >= lockAt) out += ch;
        else {
          done = false;
          out += (ch === ' ') ? ' ' : glyphs[Math.floor(Math.random() * glyphs.length)];
        }
      }
      el.textContent = out;
      if (!done) requestAnimationFrame(frame);
      else el.textContent = target;
    }
    requestAnimationFrame(frame);
  });
})();
