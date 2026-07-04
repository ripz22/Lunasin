/* ==========================================================================
   LUNASIN — render.js
   Kumpulan fungsi murni yang mengembalikan string HTML untuk tiap view.
   Tidak ada efek samping / event listener di sini — hanya template.
   ========================================================================== */

const Render = (() => {
  const { formatRupiah, formatDate, formatDateTime, escapeHtml } = Utils;

  function ringSVG(percent, size = 108, stroke = 8) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const offset = c - (Math.min(percent, 100) / 100) * c;
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <circle class="ring-track" cx="${size/2}" cy="${size/2}" r="${r}" />
        <circle class="ring-progress" cx="${size/2}" cy="${size/2}" r="${r}"
          stroke-dasharray="${c}" stroke-dashoffset="${offset}" />
      </svg>`;
  }

  /* ---------------- DASHBOARD ---------------- */
  function dashboard({ balance, transactions, user }) {
    const recent = transactions.slice(0, 4);
    const monthTotal = transactions
      .filter(t => new Date(t.date).getMonth() === new Date().getMonth())
      .reduce((s, t) => s + t.amount, 0);
    const budget = 3000000;
    const pct = Math.min(100, Math.round((monthTotal / budget) * 100));

    const byCategory = {};
    transactions.forEach(t => { byCategory[t.categoryLabel] = (byCategory[t.categoryLabel] || 0) + t.amount; });
    const catEntries = Object.entries(byCategory).sort((a,b) => b[1]-a[1]).slice(0,4);
    const maxCat = catEntries.length ? catEntries[0][1] : 1;

    return `
      <div class="section-head">
        <span class="section-eyebrow">Halo, ${escapeHtml(user.name.split(" ")[0])} 👋</span>
        <h2 class="section-title">Selamat datang kembali</h2>
        <p class="section-sub">Semua tagihan dan kebutuhan pulsamu, beres dalam beberapa klik.</p>
      </div>

      <div class="hero-grid">
        <div class="balance-card">
          <div class="saldo-ring">
            ${ringSVG(pct)}
            <div class="ring-label">${pct}%<br/>bulan ini</div>
          </div>
          <div class="balance-info">
            <div class="label">Saldo Simulasi</div>
            <div class="amount">${formatRupiah(balance)}</div>
            <div class="sub">Pengeluaran bulan ini: ${formatRupiah(monthTotal)}</div>
          </div>
        </div>
        <div class="promo-banner">
          <span class="tag"><i class="fa-solid fa-sparkles"></i> Promo Hari Ini</span>
          <h3>Bebas biaya admin VA</h3>
          <p>Bayar tagihan listrik, air, dan internet apa saja hari ini tanpa biaya admin virtual account. Berlaku untuk seluruh bank mitra.</p>
        </div>
      </div>

      <div class="quick-grid">
        <button class="quick-btn" data-route="tagihan" data-cat="pln">
          <span class="qicon"><i class="fa-solid fa-bolt"></i></span>
          <span class="qtitle">Listrik PLN</span>
          <span class="qsub">Cek & bayar tagihan</span>
        </button>
        <button class="quick-btn" data-route="tagihan" data-cat="pdam">
          <span class="qicon"><i class="fa-solid fa-faucet-drip"></i></span>
          <span class="qtitle">PDAM</span>
          <span class="qsub">Tagihan air bulanan</span>
        </button>
        <button class="quick-btn" data-route="spp">
          <span class="qicon"><i class="fa-solid fa-graduation-cap"></i></span>
          <span class="qtitle">Biaya Kuliah</span>
          <span class="qsub">Cicilan SPP semester</span>
        </button>
        <button class="quick-btn" data-route="pulsa">
          <span class="qicon"><i class="fa-solid fa-signal"></i></span>
          <span class="qtitle">Isi Pulsa</span>
          <span class="qsub">Semua provider</span>
        </button>
      </div>

      <div class="dash-columns">
        <div class="card">
          <div class="flex-between">
            <h3>Transaksi Terbaru</h3>
            <a class="card-link" href="#riwayat" data-route="riwayat">Lihat semua</a>
          </div>
          ${recent.length ? recent.map(trxMini).join("") : emptyState("fa-receipt", "Belum ada transaksi", "Riwayat transaksimu akan muncul di sini")}
        </div>
        <div class="card">
          <h3>Ringkasan Pengeluaran</h3>
          ${catEntries.length ? `<div class="spend-bars">${catEntries.map(([label, amt]) => `
            <div class="spend-row">
              <span>${escapeHtml(label)}</span>
              <span class="track"><span class="fill" style="width:${Math.round((amt/maxCat)*100)}%"></span></span>
              <span class="amt">${formatRupiah(amt)}</span>
            </div>`).join("")}</div>` : emptyState("fa-chart-simple", "Belum ada data", "Statistik akan tampil setelah bertransaksi")}
        </div>
      </div>
    `;
  }

  function trxMini(t) {
    return `
      <div class="mini-trx">
        <span class="icon"><i class="fa-solid ${t.icon || "fa-receipt"}"></i></span>
        <span class="info">
          <div class="t">${escapeHtml(t.detail)}</div>
          <div class="d">${formatDateTime(t.date)}</div>
        </span>
        <span class="amt">${formatRupiah(t.amount)}</span>
      </div>`;
  }

  function emptyState(icon, title, sub) {
    return `<div class="empty-state"><i class="fa-solid ${icon}"></i><div class="et">${title}</div><div class="es">${sub}</div></div>`;
  }

  /* ---------------- TAGIHAN (kategori umum) ---------------- */
  function tagihanCategoryTabs(active) {
    const cats = ["pln", "pdam", "internet", "seminar"];
    return `<div class="cat-tabs">${cats.map(c => `
      <button class="cat-tab ${c === active ? "active" : ""}" data-cat="${c}">
        <i class="fa-solid ${CATEGORY_META[c].icon}"></i> ${CATEGORY_META[c].label}
      </button>`).join("")}</div>`;
  }

  function tagihanForm(cat) {
    const meta = CATEGORY_META[cat];
    return `
      <div class="section-head">
        <span class="section-eyebrow">Bayar Tagihan</span>
        <h2 class="section-title">${meta.label}</h2>
        <p class="section-sub">Masukkan nomor pelanggan atau kode referensi untuk mengecek tagihan.</p>
      </div>
      ${tagihanCategoryTabs(cat)}
      <div class="form-card">
        <form id="cek-tagihan-form" novalidate>
          <div class="field" id="field-nopel">
            <label for="nopel">Nomor Pelanggan / Referensi</label>
            <div class="input-wrap">
              <i class="fa-solid ${meta.icon} leading"></i>
              <input type="text" id="nopel" class="with-icon" placeholder="${meta.placeholder}" autocomplete="off" />
            </div>
            <div class="hint">${meta.help}</div>
            <div class="error-msg"><i class="fa-solid fa-circle-exclamation"></i><span>Format tidak valid, periksa kembali nomornya.</span></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block"><i class="fa-solid fa-magnifying-glass"></i> Cek Tagihan</button>
        </form>
      </div>
      <div id="bill-result-slot" class="mt-20"></div>
    `;
  }

  function billResult(cat, id, data, isPaid) {
    const meta = CATEGORY_META[cat];
    const total = data.amount + (data.fine || 0);
    return `
      <div class="bill-result" id="bill-result">
        <div class="bh">
          <span><i class="fa-solid ${meta.icon}"></i> ${meta.label}</span>
          <span class="status-badge">${isPaid ? "Lunas" : "Belum Dibayar"}</span>
        </div>
        <div class="bb">
          <div class="bill-row"><span class="k">${cat === "seminar" ? "Peserta / Acara" : "Nama Pelanggan"}</span><span class="v">${escapeHtml(data.name)}</span></div>
          <div class="bill-row"><span class="k">${cat === "seminar" ? "Detail" : "Alamat"}</span><span class="v">${escapeHtml(data.address)}</span></div>
          <div class="bill-row"><span class="k">Periode</span><span class="v">${escapeHtml(data.period)}</span></div>
          <div class="bill-row"><span class="k">No. Referensi</span><span class="v mono">${escapeHtml(id)}</span></div>
          <div class="bill-row"><span class="k">Tagihan Pokok</span><span class="v">${formatRupiah(data.amount)}</span></div>
          ${data.fine ? `<div class="bill-row"><span class="k">Denda Keterlambatan</span><span class="v" style="color:var(--coral)">${formatRupiah(data.fine)}</span></div>` : ""}
          <div class="bill-row"><span class="k">Jatuh Tempo</span><span class="v">${formatDate(data.due)}</span></div>
          <div class="bill-row total"><span class="k">Total Bayar</span><span class="v">${formatRupiah(total)}</span></div>
        </div>
      </div>
      <div class="mt-20">
        ${isPaid
          ? `<div class="empty-state" style="padding:18px;"><i class="fa-solid fa-circle-check" style="color:var(--brand-mint)"></i><div class="et">Tagihan ini sudah lunas</div><div class="es">Tidak ada tunggakan untuk periode ini.</div></div>`
          : `<button class="btn btn-primary btn-block" id="btn-lanjut-bayar"><i class="fa-solid fa-arrow-right"></i> Lanjut ke Pembayaran</button>`}
      </div>
    `;
  }

  /* ---------------- PAYMENT METHOD (modal) ---------------- */
  function methodSelector() {
    return `
      <h3 style="margin-bottom:16px;">Pilih Metode Pembayaran</h3>
      <div class="method-grid">
        <button class="method-card" data-method="va">
          <i class="fa-solid fa-building-columns micon"></i>
          <span class="mt">Virtual Account</span>
          <span class="ms">Transfer bank otomatis</span>
        </button>
        <button class="method-card" data-method="qris">
          <i class="fa-solid fa-qrcode micon"></i>
          <span class="mt">QRIS</span>
          <span class="ms">Scan dari e-wallet / m-banking</span>
        </button>
        <button class="method-card" data-method="teller">
          <i class="fa-solid fa-store micon"></i>
          <span class="mt">Bayar di Teller</span>
          <span class="ms">Alfamart, Indomaret, Kantor Pos</span>
        </button>
      </div>
      <div id="method-detail-slot"></div>
    `;
  }

  function vaDetail() {
    return `
      <div class="field">
        <label>Pilih Bank</label>
        <div class="bank-pick">${BANKS.map(b => `<button class="bank-chip" data-bank="${b.code}">${b.name}</button>`).join("")}</div>
      </div>
      <div id="va-number-slot"></div>
    `;
  }

  function vaNumberBox(bank, vaNumber, total) {
    return `
      <div class="va-box">
        <div class="text-muted" style="font-size:12.5px;">Nomor Virtual Account ${bank.name}</div>
        <div class="va-num">${vaNumber}</div>
        <div class="text-muted" style="font-size:12.5px;">Total: <strong>${formatRupiah(total)}</strong></div>
      </div>
      <p class="hint mt-14">Transfer melalui ATM/m-banking ${bank.name} ke nomor Virtual Account di atas. Pembayaran akan terverifikasi otomatis.</p>
      <button class="btn btn-primary btn-block mt-20" id="btn-confirm-pay"><i class="fa-solid fa-lock"></i> Bayar Sekarang</button>
    `;
  }

  function qrisDetail(canvasId, total) {
    return `
      <div class="qris-box">
        <canvas id="${canvasId}"></canvas>
        <div class="qris-timer" id="qris-timer">05:00</div>
        <p class="hint">Scan QR menggunakan aplikasi e-wallet atau m-banking apa saja. Total: <strong>${formatRupiah(total)}</strong></p>
      </div>
      <button class="btn btn-primary btn-block mt-20" id="btn-confirm-pay"><i class="fa-solid fa-lock"></i> Bayar Sekarang</button>
    `;
  }

  function tellerDetail(code, total) {
    return `
      <div class="teller-box">
        <div class="text-muted" style="font-size:12px; text-align:center;">Kode Pembayaran</div>
        <div class="teller-code">${code}</div>
        <ul class="teller-list">${TELLER_LOCATIONS.map(l => `<li><span>${l.name}</span><span class="text-muted">${l.note}</span></li>`).join("")}</ul>
        <p class="hint mt-14" style="text-align:center;">Total: <strong>${formatRupiah(total)}</strong></p>
      </div>
      <button class="btn btn-primary btn-block mt-20" id="btn-confirm-pay"><i class="fa-solid fa-lock"></i> Bayar Sekarang</button>
    `;
  }

  /* ---------------- RECEIPT / STRUK ---------------- */
  function receipt(trx) {
    return `
      <div id="print-area">
      <div class="receipt">
        <div class="receipt-head">
          <div class="rlogo">Lunasin</div>
          <div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">Bukti Pembayaran</div>
          <div class="rstatus"><i class="fa-solid fa-circle-check"></i> Pembayaran Berhasil</div>
        </div>
        <div class="receipt-row"><span class="k">ID Transaksi</span><span class="v">${trx.id}</span></div>
        <div class="receipt-row"><span class="k">Tanggal</span><span class="v">${formatDateTime(trx.date)}</span></div>
        <div class="receipt-row"><span class="k">Kategori</span><span class="v">${escapeHtml(trx.categoryLabel)}</span></div>
        <div class="receipt-row"><span class="k">Detail</span><span class="v">${escapeHtml(trx.detail)}</span></div>
        <div class="receipt-row"><span class="k">Metode</span><span class="v">${escapeHtml(trx.methodLabel)}</span></div>
        <div class="receipt-div"></div>
        <div class="receipt-total"><span>Total Bayar</span><span class="v">${formatRupiah(trx.amount)}</span></div>
        <div class="receipt-foot">Terima kasih telah menggunakan Lunasin<br/>Simpan struk ini sebagai bukti pembayaran</div>
      </div>
      </div>
      <div class="receipt-actions">
        <button class="btn btn-secondary" style="flex:1" id="btn-print-receipt"><i class="fa-solid fa-print"></i> Cetak</button>
        <button class="btn btn-secondary" style="flex:1" id="btn-pdf-receipt"><i class="fa-solid fa-file-pdf"></i> Simpan PDF</button>
        <button class="btn btn-primary" style="flex:1" id="btn-close-receipt"><i class="fa-solid fa-check"></i> Selesai</button>
      </div>
    `;
  }

  /* ---------------- SPP ---------------- */
  function sppSearch() {
    return `
      <div class="section-head">
        <span class="section-eyebrow">Biaya Kuliah</span>
        <h2 class="section-title">Cicilan SPP &amp; Biaya Semester</h2>
        <p class="section-sub">Masukkan NIM untuk melihat daftar tagihan semester berjalan.</p>
      </div>
      <div class="form-card">
        <form id="cek-spp-form" novalidate>
          <div class="field" id="field-nim">
            <label for="nim">Nomor Induk Mahasiswa (NIM)</label>
            <div class="input-wrap">
              <i class="fa-solid fa-id-card leading"></i>
              <input type="text" id="nim" class="with-icon" placeholder="Contoh: 202310001" autocomplete="off" />
            </div>
            <div class="hint">NIM terdiri dari 9-12 digit angka</div>
            <div class="error-msg"><i class="fa-solid fa-circle-exclamation"></i><span>NIM tidak ditemukan atau format salah.</span></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block"><i class="fa-solid fa-magnifying-glass"></i> Lihat Tagihan Semester</button>
        </form>
        <p class="hint mt-14">Contoh NIM demo: 202310001, 202310002, 202310003</p>
      </div>
      <div id="spp-result-slot" class="mt-20"></div>
    `;
  }

  function sppResult(nim, data) {
    const initials = data.name.split(" ").map(w => w[0]).slice(0,2).join("");
    const unpaidTotal = data.items.filter(i => i.status === "unpaid").reduce((s,i)=>s+i.amount,0);
    return `
      <div class="spp-summary">
        <span class="avatar">${initials}</span>
        <div>
          <div class="nm">${escapeHtml(data.name)}</div>
          <div class="pr">${escapeHtml(data.prodi)} · NIM ${nim} · ${escapeHtml(data.semester)}</div>
        </div>
      </div>
      <div class="spp-table-wrap">
        <table class="spp-table">
          <thead><tr><th><input type="checkbox" id="spp-check-all" ${unpaidTotal===0?"disabled":""}/></th><th>No</th><th>Deskripsi</th><th>Kode Tagihan</th><th>Jumlah</th><th>Status</th></tr></thead>
          <tbody>
            ${data.items.map((item, idx) => `
              <tr class="${item.status === "paid" ? "paid" : ""}">
                <td>${item.status === "unpaid" ? `<input type="checkbox" class="spp-item-check" data-id="${item.id}" data-amount="${item.amount}" />` : `<i class="fa-solid fa-check" style="color:var(--brand-mint)"></i>`}</td>
                <td>${idx + 1}</td>
                <td>${escapeHtml(item.desc)}<div class="hint mono" style="margin-top:3px;">${item.code}</div></td>
                <td class="mono">${item.type}</td>
                <td class="mono">${formatRupiah(item.amount)}</td>
                <td><span class="status-pill ${item.status}">${item.status === "paid" ? "Lunas" : "Belum Lunas"}</span></td>
              </tr>`).join("")}
          </tbody>
        </table>
        <div class="spp-table-footer">
          <div>
            <div class="total-lbl">Total dipilih (<span id="spp-count">0</span> item)</div>
            <div class="total-amt" id="spp-total">Rp0</div>
          </div>
          <button class="btn btn-primary" id="btn-bayar-spp" disabled><i class="fa-solid fa-arrow-right"></i> Bayar yang Dipilih</button>
        </div>
      </div>
    `;
  }

  /* ---------------- PULSA ---------------- */
  function pulsaView() {
    return `
      <div class="section-head">
        <span class="section-eyebrow">Isi Ulang</span>
        <h2 class="section-title">Pulsa &amp; Paket Data</h2>
        <p class="section-sub">Pilih provider secara otomatis terdeteksi dari nomor HP.</p>
      </div>
      <div class="form-card" style="max-width:100%;">
        <div class="field">
          <label>Provider</label>
          <div class="provider-grid" id="provider-grid">
            ${PROVIDERS_PHONE.map(p => `
              <button class="provider-card" data-provider="${p.id}">
                <span class="picon" style="background:${p.color}"><i class="fa-solid ${p.icon}"></i></span>
                <span class="pname">${p.name}</span>
              </button>`).join("")}
          </div>
        </div>
        <div class="field" id="field-hp">
          <label for="hp-number">Nomor HP</label>
          <div class="input-wrap">
            <i class="fa-solid fa-mobile-screen leading"></i>
            <input type="tel" id="hp-number" class="with-icon" placeholder="08xxxxxxxxxx" autocomplete="off" maxlength="13" />
          </div>
          <div class="hint" id="hp-hint">10-13 digit, diawali 08</div>
          <div class="error-msg"><i class="fa-solid fa-circle-exclamation"></i><span>Nomor HP tidak valid.</span></div>
        </div>

        <div class="tab-switch" id="pulsa-mode-switch">
          <button class="active" data-mode="pulsa">Pulsa</button>
          <button data-mode="paket">Paket Data</button>
        </div>

        <div id="pulsa-nominal-slot">
          <div class="nominal-grid">
            ${PULSA_NOMINAL.map(n => `<button class="nominal-btn" data-nominal="${n}">${formatRupiah(n)}</button>`).join("")}
          </div>
          <div class="field">
            <label for="custom-nominal">Atau masukkan nominal custom</label>
            <div class="input-wrap">
              <i class="fa-solid fa-coins leading"></i>
              <input type="number" id="custom-nominal" class="with-icon" placeholder="Minimal Rp5.000" min="5000" step="1000" />
            </div>
          </div>
        </div>

        <button class="btn btn-primary btn-block mt-20" id="btn-preview-pulsa"><i class="fa-solid fa-eye"></i> Lihat Preview</button>
      </div>
      <div id="pulsa-preview-slot" class="mt-20"></div>
    `;
  }

  function paketDataList() {
    return `<div class="paket-list">${PAKET_DATA.map(p => `
      <button class="paket-item" data-paket="${p.id}" data-name="${p.name}" data-price="${p.price}">
        <span><span class="pn">${p.name}</span><br/><span class="pv">Masa aktif ${p.validity}</span></span>
        <span class="pp">${formatRupiah(p.price)}</span>
      </button>`).join("")}</div>`;
  }

  function pulsaPreview({ providerName, phone, itemName, price }) {
    return `
      <div class="bill-result">
        <div class="bh"><span><i class="fa-solid fa-signal"></i> Preview Transaksi</span></div>
        <div class="bb">
          <div class="bill-row"><span class="k">Nomor Tujuan</span><span class="v mono">${phone}</span></div>
          <div class="bill-row"><span class="k">Provider</span><span class="v">${providerName}</span></div>
          <div class="bill-row"><span class="k">Produk</span><span class="v">${itemName}</span></div>
          <div class="bill-row total"><span class="k">Total Bayar</span><span class="v">${formatRupiah(price)}</span></div>
        </div>
      </div>
      <button class="btn btn-primary btn-block mt-20" id="btn-lanjut-bayar-pulsa"><i class="fa-solid fa-arrow-right"></i> Lanjut ke Pembayaran</button>
    `;
  }

  /* ---------------- RIWAYAT ---------------- */
  function riwayat(list) {
    return `
      <div class="section-head flex-between">
        <div>
          <span class="section-eyebrow">Histori</span>
          <h2 class="section-title">Riwayat Transaksi</h2>
        </div>
        ${list.length ? `<button class="btn btn-danger btn-sm" id="btn-clear-history"><i class="fa-solid fa-trash"></i> Hapus Riwayat</button>` : ""}
      </div>
      <div class="filter-bar">
        <select id="filter-category">
          <option value="all">Semua Kategori</option>
          <option value="Listrik (PLN)">Listrik (PLN)</option>
          <option value="PDAM / Air">PDAM / Air</option>
          <option value="Internet">Internet</option>
          <option value="Seminar / Event">Seminar / Event</option>
          <option value="Biaya Kuliah">Biaya Kuliah</option>
          <option value="Pulsa & Paket Data">Pulsa &amp; Paket Data</option>
        </select>
        <select id="filter-method">
          <option value="all">Semua Metode</option>
          <option value="Virtual Account">Virtual Account</option>
          <option value="QRIS">QRIS</option>
          <option value="Bayar di Teller">Bayar di Teller</option>
        </select>
      </div>
      <div id="riwayat-table-slot">${riwayatTable(list)}</div>
    `;
  }

  function riwayatTable(list) {
    if (!list.length) return `<div class="riwayat-table-wrap">${emptyState("fa-clock-rotate-left", "Belum ada transaksi", "Mulai bayar tagihan atau isi pulsa untuk melihat riwayat")}</div>`;
    return `
      <div class="riwayat-table-wrap">
        <table class="riwayat-table">
          <thead><tr><th>ID Transaksi</th><th>Tanggal</th><th>Kategori</th><th>Detail</th><th>Metode</th><th>Jumlah</th><th>Status</th><th></th></tr></thead>
          <tbody>
            ${list.map(t => `
              <tr>
                <td class="mono">${t.id}</td>
                <td>${formatDateTime(t.date)}</td>
                <td>${escapeHtml(t.categoryLabel)}</td>
                <td>${escapeHtml(t.detail)}</td>
                <td>${escapeHtml(t.methodLabel)}</td>
                <td class="mono">${formatRupiah(t.amount)}</td>
                <td><span class="trx-status sukses">Sukses</span></td>
                <td><button class="btn btn-ghost btn-sm" data-view-receipt="${t.id}"><i class="fa-solid fa-receipt"></i></button></td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  }

  /* ---------------- PROFIL ---------------- */
  function profil(user, trxCount) {
    const initials = user.name.split(" ").map(w=>w[0]).slice(0,2).join("");
    return `
      <div class="section-head">
        <span class="section-eyebrow">Akun</span>
        <h2 class="section-title">Profil Saya</h2>
      </div>
      <div class="profile-card">
        <span class="profile-avatar">${initials}</span>
        <div>
          <div style="font-weight:700;font-size:18px;">${escapeHtml(user.name)}</div>
          <div class="text-muted" style="font-size:13px;">${escapeHtml(user.email)}</div>
          <div class="text-muted" style="font-size:13px;">NIM: ${escapeHtml(user.nim)} · ${trxCount} transaksi tercatat</div>
        </div>
      </div>
      <div class="form-card">
        <form id="profil-form">
          <div class="field"><label for="p-name">Nama Lengkap</label><input type="text" id="p-name" value="${escapeHtml(user.name)}" /></div>
          <div class="field"><label for="p-email">Email</label><input type="text" id="p-email" value="${escapeHtml(user.email)}" /></div>
          <div class="field"><label for="p-nim">NIM</label><input type="text" id="p-nim" value="${escapeHtml(user.nim)}" /></div>
          <button type="submit" class="btn btn-primary btn-block"><i class="fa-solid fa-floppy-disk"></i> Simpan Profil</button>
        </form>
      </div>
    `;
  }

  /* ---------------- FAQ ---------------- */
  const FAQ_ITEMS = [
    { q: "Apakah aplikasi ini memproses pembayaran sungguhan?", a: "Tidak. Lunasin adalah aplikasi simulasi untuk keperluan pembelajaran frontend. Tidak ada uang atau data sungguhan yang diproses." },
    { q: "Bagaimana cara mengecek tagihan?", a: "Buka menu Bayar Tagihan, pilih kategori (PLN/PDAM/Internet/Seminar), masukkan nomor pelanggan, lalu tekan Cek Tagihan." },
    { q: "Kenapa NIM saya tidak ditemukan?", a: "Gunakan salah satu NIM contoh yang tersedia pada halaman Biaya Kuliah, misalnya 202310001." },
    { q: "Apakah data transaksi saya tersimpan?", a: "Ya, seluruh riwayat transaksi disimpan di localStorage browser kamu sendiri, tidak dikirim ke server manapun." },
    { q: "Bagaimana cara menghapus riwayat transaksi?", a: "Buka menu Riwayat Transaksi lalu klik tombol Hapus Riwayat di pojok kanan atas." },
  ];
  function faq() {
    return `
      <div class="section-head">
        <span class="section-eyebrow">Pusat Bantuan</span>
        <h2 class="section-title">Pertanyaan Umum</h2>
      </div>
      ${FAQ_ITEMS.map((f,i) => `
        <div class="faq-item" data-faq="${i}">
          <button class="faq-q">${f.q} <i class="fa-solid fa-chevron-down"></i></button>
          <div class="faq-a">${f.a}</div>
        </div>`).join("")}
    `;
  }

  return {
    dashboard, tagihanForm, tagihanCategoryTabs, billResult,
    methodSelector, vaDetail, vaNumberBox, qrisDetail, tellerDetail, receipt,
    sppSearch, sppResult, pulsaView, paketDataList, pulsaPreview,
    riwayat, riwayatTable, profil, faq, emptyState,
  };
})();
