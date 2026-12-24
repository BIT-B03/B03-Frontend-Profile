# typography.md — Standar Tipografi

> **Trigger:** baca saat menulis kelas `text-*`, menentukan `fontSize`, membuat
> komponen heading/label, atau menyentuh fitur ukuran font.

---

## 1. Status: Token Sudah Ada, Migrasi Bertahap

Token ukuran teks sudah ditambahkan ke `theme.extend.fontSize` di
`tailwind.config.js` pada 2026-12-24 (P4, C32). Migrasi pemakaian ke token
peran berjalan bertahap; sisa kelas yang belum dimigrasi tercatat di §5.

- Jangan menambah `fontSize` px inline untuk teks.
- Pilih token peran terdekat; jangan membuat `text-[13.5px]`.
- File legacy yang memakai `text-sm`/`text-xs` **tidak** otomatis salah; jangan
  rename massal di luar langkah migrasi (jaga line-height, lihat §5).

---

## 2. Token Peran (Target)

Ukuran teks memakai **token peran** yang bermakna, bukan nama ukuran.
Single source: `theme.extend.fontSize` di `tailwind.config.js`.

| Token | Nilai | px @ root 16 | Padanan sekarang |
| --- | --- | --- | --- |
| `text-display` | `1.875rem` | 30 | `text-3xl` |
| `text-title` | `1.5rem` | 24 | `text-2xl` |
| `text-subtitle` | `1.25rem` | 20 | `text-xl` |
| `text-heading` | `1.125rem` | 18 | `text-lg` |
| `text-lead` | `1rem` | 16 | `text-base` |
| `text-body` | `0.875rem` | 14 | `text-sm` |
| `text-caption` | `0.75rem` | 12 | `text-xs` |
| `text-micro` | `0.6875rem` | 11 | `text-[11px]` |

Belum ada `--text-*--line-height`; tambahkan hanya jika benar-benar dibutuhkan.

---

## 3. Peran → Kelas

| Peran | Kelas |
| --- | --- |
| `h1`/`h2` halaman | `text-title` |
| Judul section | `text-heading` |
| Paragraf/isi kartu | `text-lead` atau `text-body` |
| Label, badge, `<th>` | `text-caption` |
| Angka statistik besar | `text-title` |
| Teks bantuan kecil | `text-micro` |
| Hero/landing (jarang) | `text-display` |

---

## 4. Larangan

- **Dilarang** `fontSize` inline px untuk teks baru. Pengecualian: atribut SVG
  (`fontSize="10"`) dan nilai dinamis dari JS.
- **Dilarang** membuat ukuran baru (`text-[13.5px]`) alih-alih memakai token
  terdekat.
- **Dilarang** mengubah nilai token di komponen atau file CSS lain.
- Warna tetap memakai namespace warna (`text-muted-gray` = warna, bukan ukuran).

---

## 5. Kondisi Sekarang (setelah migrasi 2026-12-24)

Token aktif sejak C32 (`text-display` … `text-micro`). C33 memigrasikan
`text-[11px]` → `text-micro` dan `text-[12px]` → `text-caption`. C34 memigrasikan
kelas utilitas yang sudah memiliki `leading-*` eksplisit (`text-xs` →
`text-caption`, `text-sm` → `text-body`, `text-base` → `text-lead`, `text-lg` →
`text-heading`, `text-xl` → `text-subtitle`, `text-2xl` → `text-title`,
`text-3xl` → `text-display`). Sisa setelah migrasi (grep `src/`):

| Kelas | Kemunculan | File | Token target / catatan |
| --- | --- | --- | --- |
| `text-xs` | 90 | 42 | `text-caption` (belum dimigrasi: tanpa `leading-*`) |
| `text-sm` | 198 | 63 | `text-body` |
| `text-base` | 54 | 33 | `text-lead` |
| `text-lg` | 24 | 22 | `text-heading` |
| `text-xl` | 18 | 16 | `text-subtitle` |
| `text-2xl` | 14 | 12 | `text-title` |
| `text-3xl` | 7 | 7 | `text-display` |
| `text-4xl` | 11 | 11 | legacy (36px ≠ `display` 30px) |
| `text-[9px]` | 1 | 1 | legacy, di luar skala |
| `text-[10px]` | 19 | 8 | legacy, di luar skala |
| `text-[13px]` | 2 | 2 | legacy, di luar skala |
| `text-[84px]` | 1 | 1 | legacy display hero |
| `text-[128px]` | 1 | 1 | legacy display error |
| `lg:text-[1.8rem]` | 1 | 1 | legacy non-px (`BioSection.jsx`) |

Catatan:
- `text-[11px]` dan `text-[12px]` sudah termigrasi seluruhnya (0 sisa).
- **Aturan line-height:** token `fontSize` adalah plain string tanpa line-height
  bawaan, sedangkan kelas default Tailwind (`text-sm`, `text-lg`, dst.) membawa
  line-height. Kelas tanpa `leading-*` eksplisit **belum** dimigrasi; pertahankan
  `leading-*` saat memigrasikan kelas legacy.
- Arbitrary legacy total 24 kemunculan / 10 file; rincian file di
  `.idea/work/phase-4-cosmetic/03-implementasi-log.md`.
- `fontSize` inline di `src/components/layout/sidebarpart/SidebarMenu.jsx`
  dipertahankan (Q9 A); atribut SVG `fontSize` di `Navbar.jsx` diizinkan (§4).
- `src/styles/index.css` memuat `font-size` untuk konten editor
  (1.875rem/1.5rem/0.875rem) — konteks konten, bukan komponen UI.

---

## 6. Aksesibilitas — Font Scaling (Target)

Token ditulis `rem` agar mengikuti ukuran root font-size. Kontrol A-/A+ (belum
ada fiturnya) kelak mengubah `document.documentElement.style.fontSize`:

| Pilihan | Nilai root |
| --- | --- |
| Kecil | `87.5%` |
| Normal (default) | `100%` |
| Besar | `112.5%` |

Nilai `px` tidak ikut scaling. Jangan menambah px baru untuk teks.

---

## 7. Responsive Ramp

Gunakan token berbeda per breakpoint, bukan px baru:

```
text-caption md:text-body
text-subtitle md:text-title
```

---

## 8. Checklist

- [ ] Tidak ada `fontSize` px inline baru untuk teks (SVG/dinamis dikecualikan).
- [ ] Tidak ada ukuran arbitrary `text-[…px]` baru.
- [ ] Ukuran dipilih dari tabel token (setelah token ditambahkan di P4).
- [ ] Responsive memakai ramp token, bukan px baru.
- [ ] Migrasi `text-sm/xs` dilakukan per file saat disentuh, bukan rename massal.

Grep verifikasi (tool `grep`, bukan shell):

```
fontSize:\s*\d
text-\[[0-9.]+px\]
text-(xs|sm|base|lg|xl|2xl|3xl|4xl)
```
