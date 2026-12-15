# typography.md — Standar Tipografi

> **Trigger:** baca saat menulis kelas `text-*`, menentukan `fontSize`, membuat
> komponen heading/label, atau menyentuh fitur ukuran font.

---

## 1. Status: Target, Belum Ditegakkan

Repo ini **belum punya token ukuran teks**. Tailwind v3 memakai skala bawaan
(`text-xs`…`text-4xl`). Dokumen ini menetapkan **target token peran**; migrasi
masuk P4 dan dicatat sebagai utang di `progress.md`.

Sampai token ditambahkan:

- Jangan menambah `fontSize` px inline untuk teks.
- Pilih ukuran terdekat dari skala yang ada; jangan membuat `text-[13.5px]`.
- File legacy yang memakai `text-sm`/`text-xs` **tidak** otomatis salah; jangan
  rename massal di luar langkah migrasi.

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

## 5. Kondisi Sekarang (2026-12-15)

Grep `src/` (187 file):

| Kelas | Jumlah | Token target |
| --- | --- | --- |
| `text-sm` | 207 | `text-body` |
| `text-xs` | 102 | `text-caption` |
| `text-base` | 65 | `text-lead` |
| `text-lg` | 35 | `text-heading` |
| `text-xl` | 25 | `text-subtitle` |
| `text-2xl` | 17 | `text-title` |
| `text-3xl` | 9 | `text-display` |
| `text-4xl` | 16 | `text-display` (perlu audit: hero?) |
| `fontSize` inline | 1 | `SidebarMenu.jsx:48` (`level > 0 ? '0.8rem' : '0.875rem'`) |
| `fontSize` SVG | 1 | `Navbar.jsx:210` (atribut SVG, diizinkan) |

Selain itu `src/styles/index.css` memuat `font-size` untuk konten editor
(1.875rem/1.5rem/0.875rem) — konteks konten, bukan komponen UI.

Catatan audit: `text-xs` tidak selalu caption (bisa micro 11px) dan `text-2xl`
tidak selalu title. Migrasi = keputusan per pemakaian, bukan find-replace.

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
