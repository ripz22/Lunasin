/* ==========================================================================
   LUNASIN — app.js
   Router, state, validasi, dan seluruh alur interaktif aplikasi.
   ========================================================================== */

const App = (() => {
  const { formatRupiah, toast, openModal, closeModal, showLoading, hideLoading, delay, getTransactions, saveTransaction, clearTransactions, getBalance, setBalance, getTheme, setTheme, getUser, setUser, uid, randomDigits } = Utils;

  const viewEl = document.getElementById('view');
  const pageTitleEl = document.getElementById('page-title');

  const ROUTE_TITLES = {
    dashboard: 'Beranda',
    tagihan: 'Bayar Tagihan',
    spp: 'Biaya Kuliah',
    pulsa: 'Isi Pulsa & Paket Data',
    riwayat: 'Riwayat Transaksi',
    profil: 'Profil Saya',
    faq: 'Bantuan',
  };

  // ---- runtime state ----
  const state = {
    route: 'dashboard',
    tagihanCat: 'pln',
    currentBill: null, // { cat, id, data }
    paymentCtx: null, // { amount, detail, categoryLabel, icon, onSuccess }
    selectedMethod: null,
    selectedBank: null,
    qrisTimerId: null,
    spp: { nim: null, data: null },
    pulsa: { provider: null, phone: '', mode: 'pulsa', nominal: null, paket: null },
  };

  /* ===================== ROUTER ===================== */
  function updateActiveNav() {
    document.querySelectorAll('.nav-item, .tab-item').forEach((el) => {
      el.classList.toggle('active', el.dataset.route === state.route);
    });
    pageTitleEl.textContent = ROUTE_TITLES[state.route];
  }

  function renderRoute() {
    switch (state.route) {
      case 'dashboard':
        viewEl.innerHTML = Render.dashboard({ balance: getBalance(), transactions: getTransactions(), user: getUser() });
        break;
      case 'tagihan':
        viewEl.innerHTML = Render.tagihanForm(state.tagihanCat);
        break;
      case 'spp':
        viewEl.innerHTML = Render.sppSearch();
        break;
      case 'pulsa':
        viewEl.innerHTML = Render.pulsaView();
        resetPulsaState();
        break;
      case 'riwayat':
        viewEl.innerHTML = Render.riwayat(getTransactions());
        break;
      case 'profil':
        viewEl.innerHTML = Render.profil(getUser(), getTransactions().length);
        break;
      case 'faq':
        viewEl.innerHTML = Render.faq();
        break;
    }
    updateTopbarBalance();
  }

  function updateTopbarBalance() {
    document.getElementById('topbar-balance-amount').textContent = formatRupiah(getBalance());
  }

  function goTo(route, opts = {}) {
    if (opts.cat) state.tagihanCat = opts.cat;
    if (location.hash === `#${route}`) {
      renderRouteWrapped();
      updateActiveNav();
    } else location.hash = route;
  }

  /* ===================== VALIDATION HELPERS ===================== */
  function setFieldError(fieldId, hasError, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.toggle('has-error', hasError);
    if (message) field.querySelector('.error-msg span').textContent = message;
  }

  /* ===================== TAGIHAN (PLN/PDAM/Internet/Seminar) ===================== */
  function getPaidBillsStore() {
    try {
      return JSON.parse(localStorage.getItem('lunasin_paid_bills')) || {};
    } catch {
      return {};
    }
  }
  function markBillPaid(cat, id) {
    const store = getPaidBillsStore();
    store[`${cat}:${id}`] = true;
    localStorage.setItem('lunasin_paid_bills', JSON.stringify(store));
  }
  function isBillPaid(cat, id) {
    return !!getPaidBillsStore()[`${cat}:${id}`];
  }

  function initTagihanView() {
    document.querySelectorAll('.cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tagihanCat = btn.dataset.cat;
        viewEl.innerHTML = Render.tagihanForm(state.tagihanCat);
        bindDynamicHandlers();
      });
    });

    const form = document.getElementById('cek-tagihan-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('nopel');
      const val = input.value.trim();
      const meta = CATEGORY_META[state.tagihanCat];
      const data = billData[state.tagihanCat][val];

      if (!meta.pattern.test(val)) {
        setFieldError('field-nopel', true, 'Format tidak valid: ' + meta.help.toLowerCase());
        return;
      }
      if (!data) {
        setFieldError('field-nopel', true, 'Nomor pelanggan tidak ditemukan. Periksa kembali.');
        return;
      }
      setFieldError('field-nopel', false);

      const slot = document.getElementById('bill-result-slot');
      slot.innerHTML = `<div class="skeleton" style="height:220px;border-radius:24px;"></div>`;
      await delay(900);

      state.currentBill = { cat: state.tagihanCat, id: val, data };
      const paid = isBillPaid(state.tagihanCat, val);
      slot.innerHTML = Render.billResult(state.tagihanCat, val, data, paid);
      toast(paid ? 'Tagihan ini sudah lunas' : 'Tagihan ditemukan', paid ? 'info' : 'success');

      const payBtn = document.getElementById('btn-lanjut-bayar');
      if (payBtn)
        payBtn.addEventListener('click', () => {
          const meta2 = CATEGORY_META[state.tagihanCat];
          const total = data.amount + (data.fine || 0);
          openPaymentFlow({
            amount: total,
            detail: `${meta2.label} - ${data.name}`,
            categoryLabel: meta2.label,
            icon: meta2.icon,
            onSuccess: () => markBillPaid(state.tagihanCat, val),
          });
        });
    });
  }

  /* ===================== PAYMENT FLOW (shared: tagihan / spp / pulsa) ===================== */
  function openPaymentFlow(ctx) {
    state.paymentCtx = ctx;
    state.selectedMethod = null;
    state.selectedBank = null;
    openModal(Render.methodSelector(), { size: 'md' });
    bindMethodSelector();
  }

  function bindMethodSelector() {
    document.querySelectorAll('.method-card').forEach((card) => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.method-card').forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
        state.selectedMethod = card.dataset.method;
        const slot = document.getElementById('method-detail-slot');

        if (state.selectedMethod === 'va') {
          slot.innerHTML = Render.vaDetail();
          document.querySelectorAll('.bank-chip').forEach((chip) => {
            chip.addEventListener('click', () => {
              document.querySelectorAll('.bank-chip').forEach((c) => c.classList.remove('selected'));
              chip.classList.add('selected');
              const bank = BANKS.find((b) => b.code === chip.dataset.bank);
              state.selectedBank = bank;
              const va = bank.va_prefix + randomDigits(10);
              document.getElementById('va-number-slot').innerHTML = Render.vaNumberBox(bank, va, state.paymentCtx.amount);
              state.vaNumber = va;
              bindConfirmPay();
            });
          });
        } else if (state.selectedMethod === 'qris') {
          const canvasId = 'qris-canvas-' + Date.now();
          slot.innerHTML = Render.qrisDetail(canvasId, state.paymentCtx.amount);
          setTimeout(() => {
            const payload = `00020101021226610014ID.CO.LUNASIN0119${uid('QR')}5204581253033605802ID6304ABCD`;
            if (window.QRCode && document.getElementById(canvasId)) {
              QRCode.toCanvas(document.getElementById(canvasId), payload, { width: 180, margin: 1, color: { dark: '#0F5C4C' } }, () => {});
            }
          }, 30);
          startQrisTimer();
          bindConfirmPay();
        } else if (state.selectedMethod === 'teller') {
          const code = 'LNS-' + randomDigits(8);
          slot.innerHTML = Render.tellerDetail(code, state.paymentCtx.amount);
          bindConfirmPay();
        }
      });
    });
  }

  function startQrisTimer() {
    clearInterval(state.qrisTimerId);
    let secs = 300;
    const el = document.getElementById('qris-timer');
    state.qrisTimerId = setInterval(() => {
      secs--;
      if (!el || secs < 0) {
        clearInterval(state.qrisTimerId);
        return;
      }
      const m = String(Math.floor(secs / 60)).padStart(2, '0');
      const s = String(secs % 60).padStart(2, '0');
      el.textContent = `${m}:${s}`;
      if (secs === 0) {
        toast('Waktu pembayaran QRIS habis, silakan ulangi', 'warning');
        closeModal();
      }
    }, 1000);
  }

  function bindConfirmPay() {
    const btn = document.getElementById('btn-confirm-pay');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      if (state.selectedMethod === 'va' && !state.selectedBank) {
        toast('Pilih bank terlebih dahulu', 'error');
        return;
      }
      clearInterval(state.qrisTimerId);
      closeModal();
      showLoading('Memproses pembayaran...');
      await delay(1400);
      hideLoading();
      finalizePay();
    });
  }

  function finalizePay() {
    const ctx = state.paymentCtx;
    const methodLabel = { va: 'Virtual Account', qris: 'QRIS', teller: 'Bayar di Teller' }[state.selectedMethod];
    const trx = {
      id: uid('TRX'),
      date: Date.now(),
      amount: ctx.amount,
      detail: ctx.detail,
      categoryLabel: ctx.categoryLabel,
      icon: ctx.icon,
      methodLabel,
    };
    saveTransaction(trx);
    setBalance(getBalance() - ctx.amount >= 0 ? getBalance() - ctx.amount : 0);
    updateTopbarBalance();
    toast('Pembayaran berhasil!', 'success');
    if (typeof ctx.onSuccess === 'function') ctx.onSuccess();
    showReceipt(trx);
  }

  function showReceipt(trx) {
    openModal(Render.receipt(trx), { size: 'md', closable: false });
    document.getElementById('btn-print-receipt').addEventListener('click', () => window.print());
    document.getElementById('btn-pdf-receipt').addEventListener('click', () => exportReceiptPdf(trx));
    document.getElementById('btn-close-receipt').addEventListener('click', () => {
      closeModal();
      // Refresh the current view so updated balances/statuses (e.g. SPP paid items) are reflected.
      renderRouteWrapped();
    });
  }

  function exportReceiptPdf(trx) {
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: 'mm', format: [80, 150] });
      let y = 12;
      doc.setFont('courier', 'bold');
      doc.setFontSize(13);
      doc.text('LUNASIN', 40, y, { align: 'center' });
      y += 5;
      doc.setFontSize(8);
      doc.setFont('courier', 'normal');
      doc.text('Bukti Pembayaran', 40, y, { align: 'center' });
      y += 7;
      doc.text('--------------------------------', 40, y, { align: 'center' });
      y += 5;
      const rows = [
        ['ID Transaksi', trx.id],
        ['Tanggal', Utils.formatDateTime(trx.date)],
        ['Kategori', trx.categoryLabel],
        ['Detail', trx.detail],
        ['Metode', trx.methodLabel],
      ];
      rows.forEach(([k, v]) => {
        doc.text(k, 6, y);
        const lines = doc.splitTextToSize(String(v), 34);
        doc.text(lines, 74, y, { align: 'right' });
        y += 5 * lines.length;
      });
      y += 2;
      doc.text('--------------------------------', 40, y, { align: 'center' });
      y += 6;
      doc.setFont('courier', 'bold');
      doc.setFontSize(11);
      doc.text('TOTAL', 6, y);
      doc.text(formatRupiah(trx.amount), 74, y, { align: 'right' });
      y += 10;
      doc.setFont('courier', 'normal');
      doc.setFontSize(7.5);
      doc.text('Terima kasih telah menggunakan', 40, y, { align: 'center' });
      y += 4;
      doc.text('Lunasin - simulasi pembayaran', 40, y, { align: 'center' });
      doc.save(`struk-${trx.id}.pdf`);
      toast('Struk PDF berhasil diunduh', 'success');
    } catch (err) {
      toast('Gagal membuat PDF, coba cetak biasa', 'error');
    }
  }

  /* ===================== SPP ===================== */
  function getSppPaidOverrides() {
    try {
      return JSON.parse(localStorage.getItem('lunasin_spp_paid')) || {};
    } catch {
      return {};
    }
  }
  function markSppPaid(nim, ids) {
    const store = getSppPaidOverrides();
    store[nim] = [...new Set([...(store[nim] || []), ...ids])];
    localStorage.setItem('lunasin_spp_paid', JSON.stringify(store));
  }
  function getSppDataWithOverrides(nim) {
    const base = sppData[nim];
    if (!base) return null;
    const paidIds = getSppPaidOverrides()[nim] || [];
    return { ...base, items: base.items.map((i) => (paidIds.includes(i.id) ? { ...i, status: 'paid' } : i)) };
  }

  function initSppView() {
    const form = document.getElementById('cek-spp-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('nim');
      const val = input.value.trim();
      if (!/^\d{9,12}$/.test(val)) {
        setFieldError('field-nim', true, 'Format NIM salah, gunakan 9-12 digit angka.');
        return;
      }
      const data = getSppDataWithOverrides(val);
      if (!data) {
        setFieldError('field-nim', true, 'NIM tidak ditemukan dalam sistem.');
        return;
      }
      setFieldError('field-nim', false);

      const slot = document.getElementById('spp-result-slot');
      slot.innerHTML = `<div class="skeleton" style="height:260px;border-radius:24px;"></div>`;
      await delay(800);

      state.spp = { nim: val, data };
      slot.innerHTML = Render.sppResult(val, data);
      toast(`Ditemukan ${data.items.length} item tagihan`, 'success');
      bindSppTable();
    });
  }

  function bindSppTable() {
    const checks = () => Array.from(document.querySelectorAll('.spp-item-check'));
    function recalc() {
      const checked = checks().filter((c) => c.checked);
      const total = checked.reduce((s, c) => s + Number(c.dataset.amount), 0);
      document.getElementById('spp-count').textContent = checked.length;
      document.getElementById('spp-total').textContent = formatRupiah(total);
      document.getElementById('btn-bayar-spp').disabled = checked.length === 0;
    }
    checks().forEach((c) => c.addEventListener('change', recalc));
    const all = document.getElementById('spp-check-all');
    if (all)
      all.addEventListener('change', () => {
        checks().forEach((c) => (c.checked = all.checked));
        recalc();
      });

    document.getElementById('btn-bayar-spp').addEventListener('click', () => {
      const checked = checks().filter((c) => c.checked);
      const total = checked.reduce((s, c) => s + Number(c.dataset.amount), 0);
      const ids = checked.map((c) => Number(c.dataset.id));
      openPaymentFlow({
        amount: total,
        detail: `Pembayaran ${ids.length} item cicilan SPP - ${state.spp.data.name}`,
        categoryLabel: 'Biaya Kuliah',
        icon: 'fa-graduation-cap',
        onSuccess: () => {
          markSppPaid(state.spp.nim, ids);
          state.spp.data = getSppDataWithOverrides(state.spp.nim);
        },
      });
    });
  }

  /* ===================== PULSA ===================== */
  function resetPulsaState() {
    state.pulsa = { provider: null, phone: '', mode: 'pulsa', nominal: null, paket: null };
  }

  function detectProvider(phone) {
    const prefix = phone.slice(0, 4);
    return PROVIDERS_PHONE.find((p) => p.prefixes.includes(prefix)) || null;
  }

  function initPulsaView() {
    document.querySelectorAll('.provider-card').forEach((card) => {
      card.addEventListener('click', () => selectProvider(card.dataset.provider, false));
    });

    const hpInput = document.getElementById('hp-number');
    hpInput.addEventListener('input', () => {
      hpInput.value = hpInput.value.replace(/\D/g, '').slice(0, 13);
      state.pulsa.phone = hpInput.value;
      const detected = detectProvider(hpInput.value);
      if (detected && hpInput.value.length >= 4) {
        selectProvider(detected.id, true);
        document.getElementById('hp-hint').textContent = `Terdeteksi otomatis: ${detected.name}`;
      } else {
        document.getElementById('hp-hint').textContent = '10-13 digit, diawali 08';
      }
    });

    document.querySelectorAll('#pulsa-mode-switch button').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#pulsa-mode-switch button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.pulsa.mode = btn.dataset.mode;
        state.pulsa.nominal = null;
        state.pulsa.paket = null;
        const slot = document.getElementById('pulsa-nominal-slot');
        if (state.pulsa.mode === 'pulsa') {
          slot.innerHTML = `
            <div class="nominal-grid">${PULSA_NOMINAL.map((n) => `<button class="nominal-btn" data-nominal="${n}">${formatRupiah(n)}</button>`).join('')}</div>
            <div class="field"><label for="custom-nominal">Atau masukkan nominal custom</label>
              <div class="input-wrap"><i class="fa-solid fa-coins leading"></i><input type="number" id="custom-nominal" class="with-icon" placeholder="Minimal Rp5.000" min="5000" step="1000" /></div>
            </div>`;
          bindNominalButtons();
        } else {
          slot.innerHTML = Render.paketDataList();
          bindPaketButtons();
        }
      });
    });

    bindNominalButtons();
  }

  function selectProvider(id, auto) {
    state.pulsa.provider = PROVIDERS_PHONE.find((p) => p.id === id);
    document.querySelectorAll('.provider-card').forEach((c) => c.classList.toggle('selected', c.dataset.provider === id));
  }

  function bindNominalButtons() {
    document.querySelectorAll('.nominal-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.nominal-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        state.pulsa.nominal = Number(btn.dataset.nominal);
        const custom = document.getElementById('custom-nominal');
        if (custom) custom.value = '';
      });
    });
    const custom = document.getElementById('custom-nominal');
    if (custom)
      custom.addEventListener('input', () => {
        document.querySelectorAll('.nominal-btn').forEach((b) => b.classList.remove('selected'));
        state.pulsa.nominal = Number(custom.value) || null;
      });
  }

  function bindPaketButtons() {
    document.querySelectorAll('.paket-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.paket-item').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        state.pulsa.paket = { id: btn.dataset.paket, name: btn.dataset.name, price: Number(btn.dataset.price) };
      });
    });
  }

  function initPulsaPreviewButton() {
    document.getElementById('btn-preview-pulsa').addEventListener('click', () => {
      const { provider, phone, mode, nominal, paket } = state.pulsa;
      let valid = true;
      if (!/^08\d{8,11}$/.test(phone)) {
        setFieldError('field-hp', true, 'Nomor HP harus 10-13 digit dan diawali 08.');
        valid = false;
      } else setFieldError('field-hp', false);
      if (!provider) {
        toast('Provider belum terdeteksi, periksa nomor HP', 'error');
        valid = false;
      }
      if (mode === 'pulsa' && (!nominal || nominal < 5000)) {
        toast('Pilih atau masukkan nominal pulsa (min. Rp5.000)', 'error');
        valid = false;
      }
      if (mode === 'paket' && !paket) {
        toast('Pilih paket data terlebih dahulu', 'error');
        valid = false;
      }
      if (!valid) return;

      const itemName = mode === 'pulsa' ? `Pulsa ${formatRupiah(nominal)}` : paket.name;
      const price = mode === 'pulsa' ? nominal : paket.price;
      const slot = document.getElementById('pulsa-preview-slot');
      slot.innerHTML = Render.pulsaPreview({ providerName: provider.name, phone, itemName, price });
      document.getElementById('btn-lanjut-bayar-pulsa').addEventListener('click', () => {
        openPaymentFlow({
          amount: price,
          detail: `${itemName} - ${provider.name} (${phone})`,
          categoryLabel: 'Pulsa & Paket Data',
          icon: 'fa-signal',
        });
      });
    });
  }

  /* ===================== RIWAYAT ===================== */
  function initRiwayatView() {
    const applyFilter = () => {
      const cat = document.getElementById('filter-category').value;
      const method = document.getElementById('filter-method').value;
      let list = getTransactions();
      if (cat !== 'all') list = list.filter((t) => t.categoryLabel === cat);
      if (method !== 'all') list = list.filter((t) => t.methodLabel === method);
      document.getElementById('riwayat-table-slot').innerHTML = Render.riwayatTable(list);
      bindReceiptViewButtons();
    };
    document.getElementById('filter-category').addEventListener('change', applyFilter);
    document.getElementById('filter-method').addEventListener('change', applyFilter);
    bindReceiptViewButtons();

    const clearBtn = document.getElementById('btn-clear-history');
    if (clearBtn)
      clearBtn.addEventListener('click', () => {
        openModal(`
        <h3>Hapus semua riwayat?</h3>
        <p class="text-muted mt-8" style="font-size:13.5px;">Tindakan ini tidak dapat dibatalkan. Seluruh riwayat transaksi akan dihapus permanen dari perangkat ini.</p>
        <div style="display:flex;gap:10px;margin-top:22px;">
          <button class="btn btn-secondary" style="flex:1" id="cancel-clear">Batal</button>
          <button class="btn btn-danger" style="flex:1" id="confirm-clear"><i class="fa-solid fa-trash"></i> Hapus</button>
        </div>`);
        document.getElementById('cancel-clear').addEventListener('click', closeModal);
        document.getElementById('confirm-clear').addEventListener('click', () => {
          clearTransactions();
          closeModal();
          toast('Riwayat transaksi telah dihapus', 'success');
          renderRouteWrapped();
        });
      });
  }

  function bindReceiptViewButtons() {
    document.querySelectorAll('[data-view-receipt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trx = getTransactions().find((t) => t.id === btn.dataset.viewReceipt);
        if (trx) showReceipt(trx);
      });
    });
  }

  /* ===================== PROFIL ===================== */
  function initProfilView() {
    document.getElementById('profil-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const user = {
        name: document.getElementById('p-name').value.trim() || 'Mahasiswa Lunasin',
        email: document.getElementById('p-email').value.trim(),
        nim: document.getElementById('p-nim').value.trim(),
      };
      setUser(user);
      toast('Profil berhasil disimpan', 'success');
    });
  }

  /* ===================== FAQ ===================== */
  function initFaqView() {
    document.querySelectorAll('.faq-item').forEach((item) => {
      item.querySelector('.faq-q').addEventListener('click', () => item.classList.toggle('open'));
    });
  }

  /* ===================== DYNAMIC BINDINGS DISPATCH ===================== */
  function bindDynamicHandlers() {
    if (state.route === 'tagihan') initTagihanView();
    if (state.route === 'spp') initSppView();
    if (state.route === 'pulsa') {
      initPulsaView();
      initPulsaPreviewButton();
    }
    if (state.route === 'riwayat') initRiwayatView();
    if (state.route === 'profil') initProfilView();
    if (state.route === 'faq') initFaqView();
  }

  /* ===================== NAVIGATION (sidebar / tabbar / quick buttons) ===================== */
  function initNavClicks() {
    document.addEventListener('click', (e) => {
      const navEl = e.target.closest('[data-route]');
      if (!navEl) return;
      // Links with a real href (.nav-item / .tab-item / .card-link with href) navigate natively via hashchange.
      if (navEl.tagName === 'A' && navEl.getAttribute('href')) return;
      // Buttons (quick-btn) or hrefless links: navigate programmatically.
      e.preventDefault();
      goTo(navEl.dataset.route, { cat: navEl.dataset.cat });
    });
  }

  /* ===================== THEME ===================== */
  function initTheme() {
    const applyTheme = (t) => {
      document.documentElement.setAttribute('data-theme', t);
      const btn = document.getElementById('theme-toggle');
      btn.innerHTML = t === 'dark' ? `<i class="fa-solid fa-sun"></i><span>Mode Terang</span>` : `<i class="fa-solid fa-moon"></i><span>Mode Gelap</span>`;
    };
    applyTheme(getTheme());
    document.getElementById('theme-toggle').addEventListener('click', () => {
      const next = getTheme() === 'dark' ? 'light' : 'dark';
      setTheme(next);
      applyTheme(next);
    });
  }

  /* ===================== MOBILE MENU (hamburger) ===================== */
  function initMobileMenu() {
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      openModal(`
        <h3 style="margin-bottom:16px;">Menu</h3>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${Object.entries(ROUTE_TITLES)
            .map(
              ([route, label]) => `
            <a href="#${route}" class="nav-item" data-modal-nav="${route}" style="color:var(--ink);">${label}</a>`,
            )
            .join('')}
        </div>`);
      document.querySelectorAll('[data-modal-nav]').forEach((a) => a.addEventListener('click', closeModal));
    });
  }

  /* ===================== MUTATION-SAFE RE-BIND ===================== */
  // Re-bind dynamic handlers every time #view content changes via router.
  const originalRenderRoute = renderRoute;
  function renderRouteWrapped() {
    originalRenderRoute();
    bindDynamicHandlers();
  }

  /* ===================== INIT ===================== */
  function init() {
    initTheme();
    initMobileMenu();
    initNavClicks();
    window.addEventListener('hashchange', () => {
      router2();
    });
    router2();

    function router2() {
      const hash = location.hash.replace('#', '') || 'dashboard';
      state.route = ROUTE_TITLES[hash] ? hash : 'dashboard';
      renderRouteWrapped();
      updateActiveNav();
    }
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
