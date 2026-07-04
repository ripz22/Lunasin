/* ==========================================================================
   LUNASIN — utils.js
   Helper umum: format angka, toast notification, modal, localStorage, loading
   ========================================================================== */

const Utils = (() => {
  function formatRupiah(num) {
    return "Rp" + Math.round(num).toLocaleString("id-ID");
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  }

  function formatDateTime(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) +
      ", " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }

  function uid(prefix = "TRX") {
    return `${prefix}${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 900 + 100)}`;
  }

  function randomDigits(n) {
    let s = "";
    for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 10);
    return s;
  }

  /* ---------------- Toast ---------------- */
  function toast(message, type = "info", duration = 3500) {
    const wrap = document.getElementById("toast-wrap");
    const icons = { success: "fa-circle-check", error: "fa-circle-exclamation", info: "fa-circle-info", warning: "fa-triangle-exclamation" };
    const el = document.createElement("div");
    el.className = `toast toast-${type}`;
    el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${message}</span>`;
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 300);
    }, duration);
  }

  /* ---------------- Modal ---------------- */
  function openModal(html, opts = {}) {
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-box ${opts.size === "lg" ? "modal-lg" : ""}" role="dialog" aria-modal="true">
          ${opts.closable === false ? "" : `<button class="modal-close" id="modal-close-btn" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>`}
          <div class="modal-content">${html}</div>
        </div>
      </div>`;
    root.classList.add("active");
    const backdrop = document.getElementById("modal-backdrop");
    const closeBtn = document.getElementById("modal-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (opts.closable !== false) {
      backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
      document.addEventListener("keydown", escHandler);
    }
  }

  function escHandler(e) {
    if (e.key === "Escape") closeModal();
  }

  function closeModal() {
    const root = document.getElementById("modal-root");
    root.classList.remove("active");
    document.removeEventListener("keydown", escHandler);
    setTimeout(() => { root.innerHTML = ""; }, 200);
  }

  /* ---------------- Loading overlay ---------------- */
  function showLoading(text = "Memproses...") {
    const el = document.getElementById("loading-overlay");
    el.querySelector("span").textContent = text;
    el.classList.add("active");
  }
  function hideLoading() {
    document.getElementById("loading-overlay").classList.remove("active");
  }

  /* ---------------- Simulated async delay (fake API call) ---------------- */
  function delay(ms) {
    return new Promise((res) => setTimeout(res, ms));
  }

  /* ---------------- LocalStorage ---------------- */
  const LS_KEYS = { TRX: "lunasin_transactions", BALANCE: "lunasin_balance", THEME: "lunasin_theme", USER: "lunasin_user" };

  function getTransactions() {
    try { return JSON.parse(localStorage.getItem(LS_KEYS.TRX)) || []; } catch { return []; }
  }
  function saveTransaction(trx) {
    const list = getTransactions();
    list.unshift(trx);
    localStorage.setItem(LS_KEYS.TRX, JSON.stringify(list));
  }
  function clearTransactions() {
    localStorage.removeItem(LS_KEYS.TRX);
  }

  function getBalance() {
    const v = localStorage.getItem(LS_KEYS.BALANCE);
    if (v === null) { setBalance(5000000); return 5000000; }
    return Number(v);
  }
  function setBalance(v) {
    localStorage.setItem(LS_KEYS.BALANCE, String(Math.max(0, Math.round(v))));
  }

  function getTheme() {
    return localStorage.getItem(LS_KEYS.THEME) || "light";
  }
  function setTheme(t) {
    localStorage.setItem(LS_KEYS.THEME, t);
  }

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(LS_KEYS.USER)) || { name: "Mahasiswa Lunasin", email: "user@lunasin.id", nim: "202310001" };
    } catch { return { name: "Mahasiswa Lunasin", email: "user@lunasin.id", nim: "202310001" }; }
  }
  function setUser(u) {
    localStorage.setItem(LS_KEYS.USER, JSON.stringify(u));
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  return {
    formatRupiah, formatDate, formatDateTime, uid, randomDigits,
    toast, openModal, closeModal, showLoading, hideLoading, delay,
    getTransactions, saveTransaction, clearTransactions,
    getBalance, setBalance, getTheme, setTheme, getUser, setUser, escapeHtml,
  };
})();
