# progress.md — Status & Roadmap

> **Baca saat:** memulai sesi kerja, memilih tugas berikutnya, atau melaporkan status.
> Rencana detail per langkah: `.idea/big-refactor.md` (lokal, gitignored).
> Aturan + trigger dokumen: `AGENTS.md`.

## 1. Status

| Fase | Cakupan | Status |
| --- | --- | --- |
| Fase 0 | Dokumentasi dasar (`AGENTS.md`, `ai-context/`) | **selesai** |
| P0 | Perbaikan aman tanpa ubah perilaku | **selesai 2026-12-15** |
| P1 | Deduplikasi | belum (berikutnya) |
| P2 | Arsitektur (api split, AuthContext, ErrorBoundary, role guard) | belum |
| P3 | Infrastruktur (Vitest, CI) | belum |
| P4 | Kosmetik (rename, typo route, token tipografi) | belum |

**Fase aktif:** P1 — deduplikasi.
**Terakhir diupdate:** 2026-12-15.

## 2. Roadmap

Kriteria selesai ditulis terukur. Jangan tandai selesai tanpa bukti perintah/uji.

### P0 — Aman & murah (selesai 2026-12-15)
- [x] `npm run lint` 0 error, 2 warning (`exhaustive-deps`)
- [x] Hapus file mati: `profile/AvatarUploader.jsx`, `ResetPassword/ForgotPasswordForm.jsx`, 5 asset tak terpakai
- [x] Hapus `particles.js` + Font Awesome CDN di `index.html`
- [x] Hapus 18 blok header token manual (`api.js`) dan 7 pemanggilan `SetAuthToken`/`ClearAuthToken`
- [x] Perbaiki `vercel.json` (hapus rewrite `/static` usang), samakan env aset
- [x] `.env.production` tetap ter-track, isi `VITE_BACKEND_URL=/api`
- [x] Tambah `fontFamily` Poppins/Inter di `tailwind.config.js`
- [x] Hapus `@types/react`, `@types/react-dom`; pindahkan `autoprefixer` ke devDependencies
- Bukti: `npm run build` sukses; halaman `/`, `/project`, `/people` render normal di dev.

### P1 — Deduplikasi
- [ ] Satukan `DetailProject.jsx` dan `DetailProjectCreate.jsx`
- [ ] Satukan `createProjectModal/{FormPieces,ContributorSelect}.jsx` dengan `editProjectModal/*`
- [ ] Satukan `usePagedProjectsData.js` dan `usePagedMembersData.js`
- [ ] Buat satu layout route terautentikasi (Sidebar + Header + scroll-lock) menggantikan boilerplate di 9 page
- [ ] Putuskan nasib `Navbar.jsx` vs `common/Header.jsx`
- [ ] Hapus wrapper kosong: `pages/NotFoundRedirect.jsx`, `profile/AvatarCropModal.jsx`; hapus `pages/ForgotPasswordPage.jsx` (0 importer)
- [ ] Hapus folder kosong `components/auth/`
- [ ] Selesaikan 2 warning `exhaustive-deps` (`usePagedProjectsData.js:129`, `useProfilePage.js:132`)
- **Selesai bila:** tidak ada pasangan file dengan diff >50 baris yang isinya sama; tidak ada file >300 baris; tidak ada folder kosong.

### P2 — Arsitektur
- [ ] Pecah `api.js` → `src/api/{auth,user,project,admin,assetUrl}.js`; `api.js` hanya instance + interceptor
- [ ] `AuthContext` sebagai satu-satunya sumber auth state; hapus pembacaan `localStorage` di page/hook
- [ ] Pindah token dari `localStorage` ke `sessionStorage` (atau httpOnly cookie bila backend mendukung)
- [ ] `ErrorBoundary` di root route
- [ ] Guard berbasis role untuk route admin
- [ ] Panggil `Logout()` backend saat logout (atau hapus fungsi yang tidak dipakai)
- [ ] Normalisasi error: satu handler, hapus penanganan 401 ganda per halaman
- **Selesai bila:** `api.js` <150 baris; grep `localStorage.getItem('auth_access_token')` = 0 di luar `src/api/`; halaman admin menolak role non-admin.

### P3 — Infrastruktur
- [ ] Vitest + test untuk `utils/` dan mapping response API
- [ ] CI GitHub Actions: lint + test + build
- [ ] Formatter (Prettier) atau setujui tanpa formatter secara eksplisit
- **Selesai bila:** PR gagal otomatis bila lint/test/build merah; ≥1 test per util publik.

### P4 — Kosmetik
- [ ] `pages/app.jsx` → `App.jsx`; `hooks/logout.js`, `hooks/loading.js` → `useLogout.js`, `useLoading.js`
- [ ] `components/ErrorHendler/` → `ErrorHandler/`; `components/Dashboard/`, `ResetPassword/` → lowercase
- [ ] `components/common/` → `components/ui/`; pindahkan Sidebar/Header ke `components/layout/`
- [ ] Hapus route alias typo `registration-succes` (`routes.jsx:62-65`)
- [ ] Hapus `QueryClientProvider` bila TanStack Query tetap tidak dipakai
- [ ] Token tipografi `text-*` di `tailwind.config.js` + migrasi bertahap (lihat `typography.md`)
- [ ] `index.html`: `lang="id"`, meta description, favicon final
- **Selesai bila:** tidak ada nama file/folder/route yang menyimpang; token tipografi dipakai di file baru.

## 3. Keputusan

| Tanggal | Keputusan | Alasan |
| --- | --- | --- |
| 2026-12-15 | Tetap JavaScript, tidak migrasi ke TypeScript | Refactor besar berisiko; kerapian dicapai dulu tanpa ubah runtime. TS dibuka ulang setelah P3. |
| 2026-12-15 | Dokumentasi mulai dari Fase 0 sebelum menyentuh kode | Supaya langkah P0–P4 punya tempat pelacakan dan agent berikutnya tidak kehilangan konteks. |
| 2026-12-15 | `.env.production` tetap ter-track | Isinya non-rahasia (`VITE_BACKEND_URL=/api`); memudahkan deploy Vercel. |
| 2026-12-15 | Dokumen aturan disamakan dengan referensi SIGAP/Serenity, diadaptasi ke JS + axios | User meminta aturan + struktur target yang sama; aturan TS/React Query tidak dipaksakan. |
| 2026-12-15 | Detail fase tetap di `.idea/big-refactor.md` (lokal) | Keputusan user; `progress.md` cukup ringkas + temuan. |
| 2026-12-15 | `typography.md` = target, migrasi P4 | Token belum ada; 207 `text-sm` + 102 `text-xs` tidak bisa di-rename mekanis. |
| 2026-12-15 | Backend akan dijalankan lokal (pengganti alwaysdata) | Proxy `vite.config.js` belum diubah sampai backend lokal siap; jangan ubah tanpa konfirmasi. |

## 4. Temuan terbuka

- Role guard hanya UI; halaman admin bisa dibuka via URL oleh role apa pun (P2).
- `QueryClientProvider` terpasang, 0 penggunaan (P4).
- `Logout()` di `api.js:149` tidak pernah dipanggil (P2).
- Baseline pasca-P0: 187 file JS/JSX, `api.js` 419 baris, 27 `console.*`, 44 kemunculan `localStorage`, 6 pembacaan token di luar `src/api/` (P2).
- 2 warning `exhaustive-deps` tersisa; tunda ke P1 karena menyentuh file yang akan didedupe.
- `pages/ForgotPasswordPage.jsx` hanya wrapper `<Navigate>` dan tidak dipakai; `components/auth/` kosong (P1).
- 9 page merakit ulang Sidebar/Header; scroll-lock `document.body` ditulis langsung di 7 page (P1.4).
- Tipografi: 207 `text-sm`, 102 `text-xs`, 65 `text-base`; 1 inline `fontSize` (`SidebarMenu.jsx:48`) (P4).
- SEO/a11y: `index.html` masih `lang="en"` dan tanpa meta description.
- `GET /api/projectPublic/projects/stats` 404 dari backend; halaman memakai empty state (blocker backend).
- Belum ada test/CI/formatter; jangan menulis perintah yang tidak ada.
