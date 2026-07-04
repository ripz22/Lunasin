/* ==========================================================================
   LUNASIN — data.js
   Seluruh data simulasi (dummy). Tidak ada koneksi ke server/API nyata.
   ========================================================================== */

const BANKS = [
  { code: 'bca', name: 'BCA', va_prefix: '39017' },
  { code: 'bni', name: 'BNI', va_prefix: '98801' },
  { code: 'mandiri', name: 'Mandiri', va_prefix: '89508' },
  { code: 'bri', name: 'BRI', va_prefix: '26215' },
];

const TELLER_LOCATIONS = [
  { name: 'Alfamart / Alfamidi', note: 'Sebutkan kode bayar ke kasir' },
  { name: 'Indomaret', note: 'Tunjukkan kode bayar di layar kasir' },
  { name: 'Kantor Pos Indonesia', note: 'Bawa kode bayar & KTP' },
  { name: 'Kantor Cabang Bank Mitra', note: 'Isi slip setoran dengan kode bayar' },
];

/* ---------- Tagihan: PLN ---------- */
const billData = {
  pln: {
    221011450307: { name: 'Moh Asep Saefuddin', address: 'Jl. Melati No. 12, Jakarta Selatan', period: 'Juni 2026', amount: 245000, fine: 0, due: '2026-07-20' },
  },
  pdam: {
    221011450307: { name: 'Moh Asep Saefuddin', address: 'Jl. Melati No. 12, Jakarta Selatan', period: 'Juni 2026', amount: 87000, fine: 0, due: '2026-07-15' },
  },
  internet: {
    221011450307: { name: 'Moh Asep Saefuddin', address: 'Jl. Melati No. 12, Jakarta Selatan', period: 'Juli 2026', amount: 315000, fine: 0, due: '2026-07-12' },
  },
  seminar: {
    221011450307: { name: 'Seminar Nasional Teknologi Informasi 2026', address: 'Auditorium Kampus, 20 Juli 2026', period: 'Reguler', amount: 150000, fine: 0, due: '2026-07-15' },
    221011450308: { name: 'Webinar AI & Masa Depan Kerja', address: 'Online via Zoom, 15 Juli 2026', period: 'Early Bird', amount: 75000, fine: 0, due: '2026-07-10' },
    221011450309: { name: 'Workshop UI/UX Design Intensif', address: 'Lab Komputer 3, 25-26 Juli 2026', period: 'Reguler', amount: 250000, fine: 0, due: '2026-07-20' },
  },
};

/* ---------- Biaya Kuliah / SPP ---------- */
const sppData = {
  221011450307: {
    name: 'moh asep saefuddin',
    prodi: 'S1 Teknik Informatika',
    semester: 'Ganjil 2025/2026',
    items: [
      { id: 1, code: '986248962486438', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', type: 'UTS', amount: 2500000, status: 'unpaid' },
      { id: 2, code: '986248962486439', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', type: 'UAS', amount: 2500000, status: 'unpaid' },
      { id: 3, code: '986248962486440', desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', type: 'Reguler', amount: 2000000, status: 'paid' },
      { id: 4, code: '986248962486441', desc: 'Dana Praktikum Semester Ganjil', type: 'Praktikum', amount: 850000, status: 'unpaid' },
      { id: 5, code: '986248962486442', desc: 'Dana Kemahasiswaan & Almamater', type: 'Kemahasiswaan', amount: 350000, status: 'unpaid' },
      { id: 6, code: '986248962486443', desc: 'Biaya SKS Tambahan (3 SKS)', type: 'SKS', amount: 675000, status: 'unpaid' },
    ],
  },
};

/* ---------- Provider Pulsa & Paket Data ---------- */
const PROVIDERS_PHONE = [
  { id: 'telkomsel', name: 'Telkomsel', prefixes: ['0811', '0812', '0813', '0821', '0822', '0823', '0851', '0852', '0853'], color: '#E4032E', icon: 'fa-signal' },
  { id: 'xl', name: 'XL Axiata', prefixes: ['0817', '0818', '0819', '0859', '0877', '0878'], color: '#1464A5', icon: 'fa-tower-broadcast' },
  { id: 'indosat', name: 'Indosat Ooredoo', prefixes: ['0814', '0815', '0816', '0855', '0856', '0857', '0858'], color: '#FDB913', icon: 'fa-satellite-dish' },
  { id: 'tri', name: 'Tri (3)', prefixes: ['0895', '0896', '0897', '0898', '0899'], color: '#7A1FA2', icon: 'fa-signal' },
  { id: 'smartfren', name: 'Smartfren', prefixes: ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889'], color: '#D71920', icon: 'fa-mobile-screen' },
  { id: 'axis', name: 'Axis', prefixes: ['0831', '0832', '0833', '0838'], color: '#5B2A86', icon: 'fa-wifi' },
];

const PULSA_NOMINAL = [10000, 25000, 50000, 100000, 200000];

const PAKET_DATA = [
  { id: 'pd1', name: 'Paket Harian 1GB', validity: '1 Hari', price: 5000 },
  { id: 'pd2', name: 'Paket Mingguan 5GB', validity: '7 Hari', price: 25000 },
  { id: 'pd3', name: 'Paket Bulanan 10GB', validity: '30 Hari', price: 55000 },
  { id: 'pd4', name: 'Paket Bulanan 25GB', validity: '30 Hari', price: 95000 },
  { id: 'pd5', name: 'Paket Unlimited Malam', validity: '30 Hari', price: 45000 },
];

const CATEGORY_META = {
  pln: { label: 'Listrik (PLN)', icon: 'fa-bolt', placeholder: 'Contoh: 123456789012', pattern: /^\d{8,12}$/, help: 'ID Pelanggan 8-12 digit angka' },
  pdam: { label: 'PDAM / Air', icon: 'fa-faucet-drip', placeholder: 'Contoh: 781234560', pattern: /^\d{8,12}$/, help: 'Nomor Pelanggan 8-12 digit angka' },
  internet: { label: 'Internet', icon: 'fa-wifi', placeholder: 'Contoh: IN0098123', pattern: /^[A-Za-z0-9]{8,12}$/, help: 'No. Referensi 8-12 karakter' },
  seminar: { label: 'Seminar / Event', icon: 'fa-chalkboard-user', placeholder: 'Contoh: SEMNAS2026A', pattern: /^[A-Za-z0-9-]{8,12}$/, help: 'Kode Registrasi 8-12 karakter (huruf/angka)' },
};
