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

Bentuk mengikuti `FrontendSerenityCouncelling/ai-context/structure.md`: subfolder
per domain di `components/`, `hooks/`, dan `pages/`, dengan `ui/` + `layout/`
dipisah. Ekstensi tetap `.jsx`/`.js` (bukan TS).

```
src/
├── assets/                  # gambar/SVG yang di-import (public/ hanya URL tetap)
├── components/
│   ├── ui/                  # primitif: Button, Input, Modal, Pagination, ...
│   ├── layout/              # AppShell, Sidebar, Header, Navbar, Footer
│   ├── auth/                # login, register, reset-password
│   ├── public/              # homepage, about, contact
│   ├── project/             # ourproject, detail, create/edit project
│   ├── member/              # people, detail member
│   ├── dashboard/           # dashboard + statistik
│   ├── admin/               # settings, kick-request, confirm-pelamar, member-settings
│   ├── profile/             # profil + avatar/crop
│   └── error/               # ErrorBoundary, ErrorHandler, NotFound, parts/
├── constants/               # status map, opsi filter, konstanta
├── hooks/
│   ├── auth/                # useLogin, useResetPassword, ...
│   ├── public/              # useHeaderUser, useSidebarCollapsed, ...
│   ├── project/             # usePagedProjectsData, useCreateProjectForm, ...
│   ├── member/              # usePagedMembersData, useUserDetailPublic, ...
│   ├── dashboard/           # useDashboardData, ...
│   ├── admin/               # useAdminSettings, useKickRequestsData, ...
│   └── profile/             # useMyProfile, useProfilePage, ...
├── pages/
│   ├── public/              # Home, About, Contact
│   ├── auth/                # Login, Register, ResetPassword, RegistrationSuccess
│   ├── project/             # OurProject, DetailProject, CreateProject, ...
│   ├── member/              # Member, DetailMember
│   ├── dashboard/           # Dashboard
│   ├── admin/               # Settings, KickRequests, ConfirmPelamar, MemberSettings
│   ├── profile/             # Profile
│   └── error/               # ErrorHandler, NotFound
├── api/
│   ├── api.js               # instance axios + interceptor (target <150 baris)
│   └── <domain>.js          # target P2: auth, user, project, admin, assetUrl
├── styles/index.css         # @tailwind + custom global
├── utils/                   # fungsi murni + ProtectRoute/errorState
└── routes.jsx               # ENTRY + satu-satunya pemetaan route → halaman
```

`index.html` memuat `/src/routes.jsx` sebagai entry (tidak ada `main.jsx`/`App.jsx`).

**Adaptasi dari Serenity (sengaja beda):**

| Serenity | Di sini | Alasan |
| --- | --- | --- |
| `services/` | `api/` | Repo sudah memakai `src/api/api.js` + interceptor; rename tidak memberi nilai |
| `types/` | — | JavaScript murni, tanpa TypeScript |
| `imports/` | — | Tidak ada brief/aset desain Figma di repo ini |
| `vite-env.d.ts`, `routes.tsx` | `routes.jsx` | Ekstensi JS |
| `components/design-system/` | — | Tidak ada halaman showcase |

Jangan membuat `services/`, `types/`, `imports/`, atau `features/` tanpa keputusan
baru.

---

## 3. Tanggung Jawab Layer

| Layer | Isi | Batasan |
| --- | --- | --- |
| `pages/<domain>/` | Komposisi halaman tipis | Tanpa logika bisnis, tanpa HTTP; lihat `page-composition.md` |
| `components/ui/` | Primitif presentational + props | Tidak impor domain (`member`, `project`, ...) |
| `components/layout/` | Shell, sidebar, header, navbar/footer | Tidak impor halaman |
| `components/<domain>/` | Komposisi UI domain | Tidak HTTP, tidak baca token langsung |
| `hooks/<domain>/` | State, efek, orkestrasi API | Tidak render UI, tidak akses DOM di luar ref |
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
- `components/ui` **tidak** impor domain (`components/<domain>/`).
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

**Status 2026-12-24:** struktur sudah mengikuti Target Tree §2 (P4 selesai).
Deviasi yang dipertahankan: Q4 B (`hooks/loading.js` →
`constants/dashboard/loading.js`), Q6 A (`filter/*` → `components/ui/`), Q9 A
(inline `fontSize` `SidebarMenu` dipertahankan).

---

## 6. Taruh File Baru di Mana

| File yang mau dibuat | Lokasi |
| --- | --- |
| Tombol/input/modal generik | `components/ui/` |
| Kartu/daftar khusus satu domain | `components/<domain>/` |
| Shell/sidebar/header/navbar lintas halaman | `components/layout/` |
| Fungsi format/hitung/status | `utils/` |
| Panggilan API | `src/api/api.js` (target: `src/api/<domain>.js`) |
| State/efek reusable | `hooks/<domain>/useXxx.js` |
| Pemetaan status → label/warna | `constants/` |
| Komposisi halaman | `pages/<domain>/` |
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
  `/reset-password`.
- Rencana P1.4: satu route layout terautentikasi (`components/layout/`) memakai
  `<Outlet />`, menggantikan boilerplate Sidebar/Header di 9 page.

Halaman baru = tambah `<Route>` di sini, bukan menyebar `if`/`useState` di
komponen lain; navigasi lewat `useNavigate`/`Link`.

---

## 8. Kondisi Akhir (per 2026-12-24)

Struktur `src/` sudah mengikuti Target Tree §2 (semua target P4 selesai).
Angka terukur: `components/` 108 file dalam 10 folder (`ui`, `layout`, `public`,
`auth`, `project`, `member`, `dashboard`, `admin`, `profile`, `error`), `hooks/`
37 file dalam 7 domain (`auth`, `public`, `project`, `member`, `dashboard`,
`admin`, `profile`) + `constants/dashboard/loading.js`, `pages/` 23 file (22
page + `App.jsx`) dalam 8 domain, `constants/` 3 file, `utils/` 9 file, `api/`
8 file, `context/` 1 file. `api/api.js` 419 baris (tidak disentuh P4).

| Target | Kondisi 2026-12-24 | Catatan |
| --- | --- | --- |
| `components/<domain>/` | Selesai (10 folder) | Q6 A: `components/filter/*` → `components/ui/` |
| `hooks/<domain>/` | Selesai (7 domain) | Q4 B: `hooks/loading.js` → `constants/dashboard/loading.js` |
| `pages/<domain>/` | Selesai (8 domain + `App.jsx`) | — |
| `constants/dashboard/loading.js` | Ada | `DASHBOARD_LOADING_CONFIG` (bukan hook) |
| `api/<domain>.js` | satu `api/api.js` (6 domain) | P2 |
| `AuthContext` | token dibaca `localStorage` di 6 file | P2 |
| Layout route terautentikasi | Sidebar/Header diulang di 9 page | P1.4 |
| Tanpa file mati | 5 file mati dihapus; folder `components/auth/` terisi | Selesai |
| Nama konsisten | `App.jsx`, `ErrorBoundary`, `dashboard/`, `auth/reset-password/` | Selesai (Q2/Q9) |

Deviasi yang dipertahankan: Q4 B (`hooks/loading.js` →
`constants/dashboard/loading.js`), Q6 A (`filter/*` → `components/ui/`), Q9 A
(inline `fontSize` di `components/layout/sidebarpart/SidebarMenu.jsx`). Gap
desain↔backend dan utang lain dicatat di `progress.md` §4; rincian task per
fase di `.idea/phases/`.

---

## 9. Pre-Coding Gate (wajib sebelum coding)

1. Baca file ini.
2. Bandingkan `src/` saat ini dengan **Target Tree** §2 — catat folder/file
   yang belum sesuai.
3. File baru wajib masuk lokasi target (§6), bukan pola lama.
4. Saat menyentuh file lama, pindahkan bagian yang relevan ke target.
5. Catat gap + rencana di `progress.md` (temuan terbuka) atau `.idea/big-refactor.md`.

---

## 10. Syarat Kepatuhan Wajib

Setiap perubahan struktur wajib memenuhi:

- File baru ditempatkan di folder sesuai §6.
- Tidak ada impor mundur antar layer (§4).
- `utils/` tetap bebas React dan HTTP.
- `api/` tetap bebas React/komponen/hook.
- `components/ui/` tidak mengimpor domain.
- Routing hanya di `routes.jsx`.
- Tidak membuat folder kosong atau `.gitkeep`.
- Nama file mengikuti §5.
