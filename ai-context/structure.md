# structure.md — Struktur, Layer, dan Penempatan File

> **Trigger:** baca sebelum menulis/mengubah file apa pun, dan saat menaruh file
> baru atau mengubah folder. Ini satu-satunya sumber aturan struktur.
> Untuk komposisi halaman lihat `page-composition.md`; tipografi lihat
> `typography.md`; alur kerja lihat `workflow.md`.

---

## 1. Prinsip

1. **Satu arah dependensi:** `pages → components → hooks → api/utils`.
2. **Satu-satunya tempat HTTP:** `src/api/`. Dilarang `fetch`/`axios` di page,
   component, atau hook.
3. **Fungsi murni di `utils/`**, bukan di dalam komponen/page.
4. **Folder lahir saat file pertama**, bukan lebih awal. Jangan buat folder
   kosong atau `.gitkeep`.
5. **Refactor bertahap:** perilaku UI tidak berubah. Saat menyentuh file lama,
   pindahkan bagian terkait ke struktur target — jangan menambah kode baru ke
   pola lama.

---

## 2. Target Tree

```
src/
├── assets/                  # gambar/SVG yang di-import (public/ hanya URL tetap)
├── components/
│   ├── common/              # primitif UI + Sidebar/Header (target: ui/ + layout/)
│   ├── layout/              # wrapper/latar halaman
│   └── <fitur>/             # UI domain: ourproject/, member/, kick-request/, ...
├── constants/               # status map, opsi filter, konstanta
├── hooks/                   # useXxx.js — state/efek/orchestration
├── pages/                   # komposisi halaman, satu file per route
├── api/
│   ├── api.js               # instance axios + interceptor (target <150 baris)
│   └── <domain>.js          # target P2: auth, user, project, admin, assetUrl
├── styles/index.css         # @tailwind + custom global
├── utils/                   # fungsi murni + ProtectRoute/errorState
└── routes.jsx               # ENTRY + satu-satunya pemetaan route → halaman
```

`index.html` memuat `/src/routes.jsx` sebagai entry (tidak ada `main.jsx`/`App.jsx`).

**Tidak ada di repo ini (jangan dibuat tanpa keputusan):** `src/services/`,
`src/types/`, `src/imports/`, `src/features/`. Repo ini JavaScript murni, bukan
TypeScript.

---

## 3. Tanggung Jawab Layer

| Layer | Isi | Batasan |
| --- | --- | --- |
| `pages/` | Komposisi halaman tipis | Tanpa logika bisnis, tanpa HTTP; lihat `page-composition.md` |
| `components/common/` | Primitif presentational + props, `Sidebar`/`Header` | Tidak impor domain (`member`, `ourproject`, ...) |
| `components/layout/` | Wrapper/latar halaman (target: shell terautentikasi) | Tidak impor halaman |
| `components/<fitur>/` | Komposisi UI domain | Tidak HTTP, tidak baca token langsung |
| `hooks/` | State, efek, orkestrasi API | Tidak render UI, tidak akses DOM di luar ref |
| `api/` | axios, mapping response, error auth | Tidak impor React/komponen/hook/page |
| `utils/` | Fungsi murni: format, hitung, status | Tidak impor React, tidak HTTP |
| `constants/` | Status map, opsi, nilai tetap | Tanpa state/efek |
| `routes.jsx` | Pemetaan route → halaman + guard | Tanpa logika bisnis |
| `styles/` | Token & CSS global | Token Tailwind di `tailwind.config.js`, bukan di komponen |

---

## 4. Aturan Impor Berlapis

- `pages` boleh impor `components`, `hooks`, `api`, `utils`, `constants`, `assets`.
- `components` boleh impor `components`, `hooks`, `utils`, `constants`, `assets`.
- `hooks` boleh impor `api`, `utils`, `constants`.
- `api` boleh impor `utils` (tanpa React).
- `utils` hanya boleh impor `utils` — **tidak** React, **tidak** `api`.
- `components/common` **tidak** impor domain (`components/<fitur>/`).
- Dilarang impor mundur (`utils` → `api`, `components` → `pages`, `hooks` → `components`).

---

## 5. Naming

| Jenis | Konvensi | Contoh |
| --- | --- | --- |
| Komponen | `PascalCase.jsx` | `ProjectCard.jsx` |
| Hook | `useXxx.js` | `usePagedProjectsData.js` |
| Util | `camelCase.js` | `projectStatus.js` |
| Konstanta | `UPPER_SNAKE_CASE` | `PROJECT_STATUS` |
| Boolean | prefix `is/has/can/should` | `isLoading` |
| Handler prop | prefix `on` | `onClose` |
| Handler implementasi | prefix `handle` | `handleSubmit` |
| Route path | kebab-case, Bahasa Inggris | `/create-project/:projectHashedId` |
| Teks UI | Bahasa Indonesia | — |

- Satu komponen utama per file; sub-komponen kecil boleh satu file.
- `.jsx` hanya untuk file yang me-render JSX.

**Pelanggaran saat ini (P4):** `pages/app.jsx`, `hooks/logout.js`,
`hooks/loading.js`, `utils/createprojectmodal.js`, folder `Dashboard/`,
`ResetPassword/`, `ErrorHendler/`, route alias `registration-succes`.

---

## 6. Taruh File Baru di Mana

| File yang mau dibuat | Lokasi |
| --- | --- |
| Tombol/input/modal generik | `components/common/` |
| Kartu/daftar khusus satu domain | `components/<fitur>/` |
| Shell/sidebar/header lintas halaman | `components/layout/` |
| Fungsi format/hitung/status | `utils/` |
| Panggilan API | `src/api/api.js` (target: `src/api/<domain>.js`) |
| State/efek reusable | `hooks/useXxx.js` |
| Pemetaan status → label/warna | `constants/` |
| Komposisi halaman | `pages/` |
| Entry/routing | `routes.jsx` |

---

## 7. `routes.jsx`

`src/routes.jsx` adalah **entry aplikasi** (memanggil `createRoot`) sekaligus
**satu-satunya** tempat memetakan route → halaman. `index.html` memuat file ini.

- `BrowserRouter` + `Routes`; tidak ada entry kedua.
- Route privat dibungkus `ProtectRoute` (`utils/ProtectRoute.jsx`) — 10 route:
  `dashboard`, `member-management/*`, `profile`, `settings`, `create-project*`.
- Auth check hanya keberadaan token; tidak cek role/expiry (target P2).
- Alias lama dipertahankan lewat `<Navigate>`: `forgot-password` →
  `/reset-password`; `registration-succes` → `/registration-success` (typo,
  dihapus di P4).
- Rencana P1.4: satu route layout terautentikasi (`components/layout/`) memakai
  `<Outlet />`, menggantikan boilerplate Sidebar/Header di 9 page.

Halaman baru = tambah `<Route>` di sini, bukan menyebar `if`/`useState` di
komponen lain; navigasi lewat `useNavigate`/`Link`.

---

## 8. Kondisi Transisi (per 2026-12-15)

Angka terukur: 187 file JS/JSX, `components/` 113 file dalam 20 folder (satu
folder `components/auth/` kosong), `hooks/` 36 file, `pages/` 25 file,
`api/api.js` 419 baris.

| Target | Kondisi sekarang | Pindah di |
| --- | --- | --- |
| `components/ui/` | `components/common/` | P4 |
| `pages/<domain>/` | `pages/` flat | P4 (opsional) |
| `api/<domain>.js` | satu `api/api.js` (6 domain) | P2 |
| `AuthContext` | token dibaca `localStorage` di 6 file | P2 |
| Layout route terautentikasi | Sidebar/Header diulang di 9 page | P1.4 |
| Tanpa file mati | `pages/ForgotPasswordPage.jsx` (0 importer), `components/auth/` kosong | P1/P4 |
| Nama konsisten | `app.jsx`, `ErrorHendler`, `Dashboard/`, `ResetPassword/` | P4 |

Gap desain↔backend dan utang lain dicatat di `progress.md` §4.

---

## 9. Pre-Coding Gate (wajib sebelum coding)

1. Baca file ini.
2. Bandingkan `src/` saat ini dengan **Target Tree** §2 — catat folder/file
   yang belum sesuai.
3. File baru wajib masuk lokasi target (§6), bukan pola lama.
4. Saat menyentuh file lama, pindahkan bagian yang relevan ke target.
5. Catat gap + rencana di `progress.md` (temuan terbuka) atau `.idea/big-refactor.md`.

---

## 10. Compliance Checklist

- [ ] File baru berada di folder sesuai §6.
- [ ] Tidak ada impor mundur antar layer (§4).
- [ ] `utils/` bebas React dan HTTP.
- [ ] `api/` bebas React/komponen/hook.
- [ ] `components/common/` tidak mengimpor domain.
- [ ] Routing hanya di `routes.jsx`.
- [ ] Tidak membuat folder kosong/`.gitkeep`.
- [ ] Nama file mengikuti §5.
