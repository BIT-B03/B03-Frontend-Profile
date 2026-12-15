# progress.md — Status & Roadmap

> **Baca saat:** memulai sesi kerja, memilih tugas berikutnya, atau melaporkan status.
> Rencana detail per langkah: `.idea/big-refactor.md`.

## 1. Status

| Fase | Cakupan | Status |
| --- | --- | --- |
| Fase 0 | Dokumentasi dasar (`AGENTS.md`, `ai-context/`) | **selesai** |
| P0 | Perbaikan aman tanpa ubah perilaku | **selesai 2026-12-15** |
| P1 | Deduplikasi | belum |
| P2 | Arsitektur (api split, AuthContext, ErrorBoundary, role guard) | belum |
| P3 | Infrastruktur (Vitest, CI) | belum |
| P4 | Kosmetik (rename, typo route) | belum |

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
- [ ] Hapus wrapper kosong: `pages/NotFoundRedirect.jsx`, `profile/AvatarCropModal.jsx`
- [ ] Selesaikan 2 warning `exhaustive-deps` (`usePagedProjectsData.js:129`, `useProfilePage.js:132`)
- **Selesai bila:** tidak ada pasangan file dengan diff >50 baris yang isinya sama; tidak ada file >300 baris.

### P2 — Arsitektur
- [ ] Pecah `api.js` → `src/api/{auth,user,project,admin,staticUrl}.js`; `api.js` hanya instance + interceptor
- [ ] `AuthContext` sebagai satu-satunya sumber auth state; hapus pembacaan `localStorage` di komponen
- [ ] Pindah token dari `localStorage` ke `sessionStorage` (atau httpOnly cookie bila backend mendukung)
- [ ] `ErrorBoundary` di root route
- [ ] Guard berbasis role untuk route admin
- [ ] Panggil `Logout()` backend saat logout (atau hapus fungsi yang tidak dipakai)
- [ ] Normalisasi error: satu handler, hapus penanganan 401 ganda per halaman
- **Selesai bila:** `api.js` <150 baris; grep `localStorage.getItem('auth_access_token')` = 0 di luar `api`/`auth`; halaman admin menolak role non-admin.

### P3 — Infrastruktur
- [ ] Vitest + test untuk `utils/` dan transformasi response API
- [ ] CI GitHub Actions: lint + test + build
- [ ] Formatter (Prettier) atau setujui tanpa formatter secara eksplisit
- **Selesai bila:** PR gagal otomatis bila lint/test/build merah; ≥1 test per util publik.

### P4 — Kosmetik
- [ ] `pages/app.jsx` → `App.jsx`; `hooks/logout.js`, `hooks/loading.js` → `useLogout.js`, `useLoading.js`
- [ ] `components/ErrorHendler/` → `ErrorHandler/`; `components/Dashboard/`, `ResetPassword/` → lowercase
- [ ] Hapus route alias typo `registration-succes` (`routes.jsx:62-65`)
- [ ] Hapus asset tak terpakai (`react.svg`, `git-lab-svgrepo-com.svg`, `iconBussines.png`, `menu.svg`, `panah.svg`)
- [ ] Hapus `QueryClientProvider` bila TanStack Query tetap tidak dipakai

## 3. Keputusan

| Tanggal | Keputusan | Alasan |
| --- | --- | --- |
| 2026-12-15 | Tetap JavaScript, tidak migrasi ke TypeScript | Refactor besar berisiko; kerapian dicapai dulu tanpa ubah runtime. TS dibuka ulang setelah P3. |
| 2026-12-15 | Dokumentasi mulai dari Fase 0 sebelum menyentuh kode | Supaya langkah P0-P4 punya tempat pelacakan dan agent berikutnya tidak kehilangan konteks. |
| 2026-12-15 | Hanya 5 dokumen `ai-context`, bukan 7 seperti repo referensi | Test/CI belum ada; dokumen tanpa isi nyata = fiksi. |

## 4. Temuan terbuka

- Role guard hanya UI; halaman admin bisa dibuka via URL oleh role apa pun (P2).
- `QueryClientProvider` terpasang, 0 penggunaan (P4).
- `Logout()` di `api.js:149` tidak pernah dipanggil (P2).
- Baseline pasca-P0: 187 file JS/JSX, `api.js` 419 baris, 27 `console.*`, 44 kemunculan `localStorage`, 6 pembacaan token di luar `src/api/` (P2).
- 2 warning `exhaustive-deps` tersisa; tunda ke P1 karena menyentuh file yang akan didedupe.
