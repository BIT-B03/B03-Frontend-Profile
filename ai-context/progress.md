# progress.md — Status & Roadmap

> **Baca saat:** memulai sesi kerja, memilih tugas berikutnya, atau melaporkan status.
> Rencana detail per langkah: `.idea/big-refactor.md` (lokal, gitignored).
> Tracker task + log commit per fase: `.idea/phases/` (lokal).
> Aturan + trigger dokumen: `AGENTS.md`.

## 1. Status

| Fase | Cakupan | Status |
| --- | --- | --- |
| Fase 0 | Dokumentasi dasar (`AGENTS.md`, `ai-context/`) | **selesai** |
| P0 | Perbaikan aman tanpa ubah perilaku | **selesai 2026-12-15** |
| P1 | Deduplikasi | **selesai 2026-12-22** (testing retry 4 PASS) |
| P2 | Arsitektur (api split, AuthContext, ErrorBoundary, role guard) | **selesai 2026-12-23** (testing retry 3 PASS) |
| P3 | Infrastruktur (Vitest, CI, formatter) | **selesai 2026-12-24** (testing PASS) |
| P4 | Kosmetik (rename, typo route, token tipografi) | **selesai 2026-12-24** (testing PASS) |

**Fase aktif:** — (P0–P4 selesai; draft PR #72 `setupv2` → `main` belum di-merge).
**Terakhir diupdate:** 2026-12-24.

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

### P1 — Deduplikasi (selesai 2026-12-22)
- [x] Satukan `DetailProject.jsx` dan `DetailProjectCreate.jsx`
- [x] Satukan `createProjectModal/{FormPieces,ContributorSelect}.jsx` dengan `editProjectModal/*`
- [x] Satukan `usePagedProjectsData.js` dan `usePagedMembersData.js`
- [x] Buat satu layout route terautentikasi (Sidebar + Header + scroll-lock) menggantikan boilerplate di 9 page
- [x] Putuskan nasib `Navbar.jsx` vs `common/Header.jsx`
- [x] Hapus wrapper kosong: `pages/NotFoundRedirect.jsx`, `profile/AvatarCropModal.jsx`; hapus `pages/ForgotPasswordPage.jsx` (0 importer)
- [x] Hapus folder kosong `components/auth/`
- [x] Selesaikan 2 warning `exhaustive-deps` (`usePagedProjectsData.js:129`, `useProfilePage.js:132`)
- Bukti implementasi 2026-12-21: `npm run lint` 0 error 0 warning; `npm run build` sukses; file >300 baris hanya `src/api/api.js` (419, pengecualian Q5); tidak ada folder kosong/wrapper 0 importer.
- Bukti testing 2026-12-22 (retry 4 PASS): `npm run lint` 0 error 0 warning; `npm run build` sukses; CDT PASS — F1–F4 + smoke (`/dashboard`, `/profile`, `/settings`, `/create-project`, `/member-management/kick-request`); detail di `.idea/report/phase-1-dedup.md` §Retry 4.
- **Selesai bila:** tidak ada pasangan file dengan diff >50 baris yang isinya sama; tidak ada file >300 baris (kecuali `src/api/api.js` — Q5, dipecah P2.1); tidak ada folder kosong.

### P2 — Arsitektur
- [x] Pecah `api.js` → `src/api/{auth,user,project,admin,assetUrl}.js`; `api.js` hanya instance + interceptor
- [x] `AuthContext` sebagai satu-satunya sumber auth state; hapus pembacaan `localStorage` di page/hook
- [x] Pindah token dari `localStorage` ke `sessionStorage` (atau httpOnly cookie bila backend mendukung)
- [x] `ErrorBoundary` di root route
- [x] Guard berbasis role untuk route admin
- [x] Panggil `Logout()` backend saat logout (atau hapus fungsi yang tidak dipakai)
- [x] Normalisasi error: satu handler, hapus penanganan 401 ganda per halaman
- Bukti implementasi 2026-12-22: `api.js` <150 baris; `AuthContext` + `authSession.js` (`sessionStorage`); `ErrorBoundary` di root; guard `ADMIN_ROLES` untuk `/settings` + `/member-management/*`; 0 pembacaan token di luar `src/api/`; `Logout()` dihapus (Q1). 
- Bukti testing 2026-12-23 (retry 3 PASS): `npm run lint` 0 error 0 warning; `npm run build` sukses (852 modules); CDT PASS — logout via Sidebar sampling 5ms + `pagehide` tidak pernah `/error`, final `/login`, session auth kosong, tanpa `/auth/logout`; regresi 401/403 guard, refresh, tab baru, 401 flow, migrasi legacy, SPA nav, smoke `/`, `/project`, `/people`. Detail: `.idea/report/phase-2-architecture.md` §Retry 3.
- **Selesai bila:** `api.js` <150 baris; grep `localStorage.getItem('auth_access_token')` = 0 di luar `src/api/`; halaman admin menolak role non-admin. (Terpenuhi; login nyata 3 role tidak tersedia — sesi disuntik token dummy via `sessionStorage`.)

### P3 — Infrastruktur
- [x] Vitest + test untuk `utils/` dan mapping response API (`vitest` ^5.1.2, `environment: node`, 14 file / 112 test di `tests/unit/`)
- [x] CI GitHub Actions (`.github/workflows/ci.yml`): `npm ci` → lint → test → build; trigger push `main` + PR (Node 22 + cache npm)
- [x] Formatter: tanpa formatter (Q2; alasan di §3 Keputusan)
- Bukti implementasi 2026-12-24: `npm test` 14 file / 112 test lulus; `npm run lint` 0 error 0 warning; `npm run build` sukses; uji negatif lokal lint/test/build exit non-zero lalu revert hijau.
- Bukti testing 2026-12-24 (PASS): `npm run lint` 0 error 0 warning; `npm test` 14 file / 112 test lulus; `npm run build` sukses (852 modules); CI run `51491456219` & `51492414809` hijau, merah terbukti untuk lint (`51491645106`), test (`51491911885`), build (`51492244289`) lalu revert; draft PR #72 (`setupv2` → `main`) tetap draft, tidak di-merge; CDT N/A (tidak ada perubahan UI/route). Detail: `.idea/work/phase-3-infrastructure/04-test-result.md`.
- **Selesai bila:** PR gagal otomatis bila lint/test/build merah; ≥1 test per util publik.

### P4 — Kosmetik
- [x] `pages/app.jsx` → `App.jsx`; `hooks/logout.js` N/A (tidak ada sejak P2); `hooks/loading.js` → `constants/dashboard/loading.js` (Q4 B, bukan `useLoading.js`)
- [x] `components/ErrorHendler/` → langsung `components/error/`; `components/Dashboard/` → `components/dashboard/`; `ResetPassword/` → `components/auth/reset-password/`
- [x] `components/common/` → `components/ui/`; Sidebar/Header pindah ke `components/layout/`; `components/filter/*` → `components/ui/` (Q6 A); 5 file mati dihapus
- [x] Hapus route alias typo `registration-succes` (`routes.jsx`)
- [x] Hapus `QueryClientProvider` + uninstall `@tanstack/react-query`
- [x] Token tipografi `text-*` di `tailwind.config.js` + migrasi bertahap (lihat `typography.md`); inline `fontSize` `SidebarMenu` dipertahankan (Q9 A)
- [x] `index.html`: favicon `type="image/webp"`; `public/vite.svg` tidak ada (N/A)
- Bukti implementasi 2026-12-24: C01–C36 commit di `setupv2`; `npm run lint` 0 error 0 warning; `npm test` 14 file / 112 test lulus; `npm run build` sukses.
- Bukti testing 2026-12-24 (PASS): CDT mobile 390x844 semua route §2 lulus (redirect `/registration-succes` → `/error` 404, guard 401/403, filter, pagination, sidebar, modal, logout, token tipografi, 0 console error/warning/overflow); retest setelah folder kosong dihapus: `NO_EMPTY_DIRS_IN_SRC`, lint 0, test 14/112 lulus, build 806 modules; commit docs `202251b` + vite proxy `9714e83` pushed `ef12741..9714e83`; CI PR #72 hijau (35s), Vercel pass, draft tanpa merge. Detail: `.idea/report/phase-4-cosmetic.md`, `.idea/work/phase-4-cosmetic/04-test-result.md`.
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
| 2026-12-15 | Task per fase dicatat di `.idea/phases/` (lokal) | User ingin tiap pengerjaan fase ter-record + urutan jelas; CI masuk P3 setelah arsitektur stabil. |
| 2026-12-21 | P1.6 (Q4): `Navbar` publik dan `common/Header` privat dipertahankan keduanya — bukan duplikat | `Navbar` = navigasi fixed untuk 11 page publik; `Header` = header layout terautentikasi (judul `h1`, toggle sidebar, identitas user) untuk 9 page privat; keduanya dipindah ke `components/layout/` di P4. |
| 2026-12-21 | P1 (Q1–Q3, Q5, Q6): `AuthLayout` pakai `PAGE_CONFIG` per route (background 5/4, fixed shell `KickRequests`, `relative` main), `useSidebarCollapsed` untuk semua 9 page privat; `src/api/api.js` dikecualikan dari gate >300 baris; `index.html` `lang="id"` + meta description | Visual/perilaku halaman dipertahankan; `api.js` dipecah di P2.1. |
| 2026-12-22 | P2.3 (Q3 A): sesi auth (6 kunci: `auth_access_token`, `username`, `hashed_id`, `role`, `position`, `avatar_url`) pindah ke `sessionStorage`; key lama di `localStorage` dimigrasi sekali ke `sessionStorage` lalu dihapus saat modul `authSession.js` dimuat; tab baru/tab ditutup harus login ulang; `auth_expired_message` tetap `sessionStorage`; `localStorage['sidebarCollapsed']` tetap | Mengurangi paparan token persisten; backend stateless tanpa refresh token sehingga sesi per-tab cukup. |
| 2026-12-24 | P3 (Q1–Q6): (a) setujui `vitest` saja sebagai devDependency, tanpa jsdom/testing-library/coverage; (b) **tanpa formatter** — lint + test + build sudah jadi gate, menghindari dependency baru dan reformat massal repo yang gayanya campur; (c) CI satu job Node 22 + cache npm; (d) `cropImage` diuji di node + stub global `vi.stubGlobal`; (e) push `setupv2` + draft PR ke `main` tanpa merge, commit hanya hunk P3 di `AGENTS.md`/`workflow.md`. | Infrastruktur minimum yang memberi gate otomatis tanpa dependency/risiko tambahan. |
| 2026-12-24 | P4 (Q1–Q12): rename/move ke struktur target (`components/{ui,layout,<domain>}`, `hooks/<domain>`, `pages/<domain>`); Q4 B `hooks/loading.js` → `constants/dashboard/loading.js`; Q6 A `filter/*` → `components/ui/`; Q9 A inline `fontSize` `SidebarMenu` dipertahankan; `ErrorHendler` langsung ke `components/error/`; `hooks/logout.js` N/A; hapus route alias `registration-succes`; uninstall `@tanstack/react-query` + hapus `QueryClientProvider`; favicon `type="image/webp"`; 5 file mati dihapus. | Menuntaskan struktur target + kosmetik tanpa mengubah perilaku UI; migrasi token tipografi bertahap hanya pada `className` dengan `leading-*` eksplisit. |

## 4. Temuan terbuka

- P2: `src/context/` (AuthContext) dipertahankan di struktur final P4.
- P2: guard role membaca data auth tersimpan (login/`/me`), bukan claim JWT; perubahan role oleh admin baru berlaku setelah user re-login, backend tetap otoritas akhir (403).
- P2: superuser di `/member-management/kick-request*` lolos guard tetapi backend 403 (perilaku disengaja, Q2).
- P2: `utils/projectTransform.js` mengimpor builder URL dari `src/api/assetUrl.js` (pelanggaran layer pre-existing; tidak diperluas, kandidat utang P4).
- P2: `ErrorBoundary` hanya menangkap error render/lifecycle, bukan error async/event handler (ditangani hook/error state).
- P2: role guard sebelumnya hanya UI (sudah ditangani di P2.4; tetap bukan batas keamanan API).
- `QueryClientProvider` dan dependency `@tanstack/react-query` sudah dihapus (P4, C30).
- `Logout()` di `api.js` sudah dihapus (P2.1, Q1); logout tidak memanggil backend.
- P2 (retry 3): logout via Sidebar memakai full reload `window.location.replace('/login')` di `AuthContext.logout()` (bukan `navigate` SPA) dan **tidak** meng-update state React (`setSession`) sebelum redirect — menghindari render urgent `ProtectedRoute` di dokumen lama yang sempat redirect ke `/error` (race React Router 7 / dokumen belum unload). `useSidebarNavigation.logout` cukup memanggil `authLogout(); onClose?.();`. Deviasi kecil dari plan §5.1, konsisten dengan interceptor 401.
- Baseline pasca-P0: 187 file JS/JSX, `api.js` 419 baris, 27 `console.*`, 44 kemunculan `localStorage`, 6 pembacaan token di luar `src/api/` (P2). P1 memindahkan pembacaan token `DetailProjectCreate` ke `hooks/project/useProjectDetail.js` dan `ContributorSelect` masih membaca `localStorage` (utang P2).
- P1 selesai (2026-12-22, testing retry 4 PASS): warning `exhaustive-deps` 0, `ForgotPasswordPage.jsx`/`NotFoundRedirect.jsx`/`AvatarCropModal.jsx` dihapus, `components/auth/` dihapus, 9 page memakai `AuthLayout`, detail proyek/create-edit/pagination sudah dideduplikasi. Lint 0/0, build sukses, CDT F1–F4 + smoke PASS. Sisa utang non-blocker: F5 `KickSelectionBar` overlap ±3px di scroll maksimum; F6 admin member offline tanpa tombol Retry; F7 `GET /api/admin/kick-requests` 2× per load; F8 branch 401 publik tidak dapat direproduksi live (endpoint publik 200 untuk token invalid); F9 `vite.config.js` modified pre-existing di working tree (jangan ikut commit P1); F10 `DetailProjectCreate` 2 `h1`; F11 `/people?page=99` tidak crash tetapi pagination Prev/1/2/Next tetap tampil. Next: P2 — Arsitektur.
- P1 temuan a11y: `DetailProjectCreate` tetap punya 2 `h1` (Header layout `AuthLayout` + `ProjectHeader`); sudah ada sebelum P1, tidak diubah di P1 (utang P2/P4).
- P1 temuan: scroll-lock body ganda — `useBodyScrollLock` untuk drawer `AuthLayout` vs penulisan langsung `document.body.style.overflow` di `useCreateProjectForm`/`useEditProjectModal`; berisiko saling menimpa bila drawer + modal terbuka bersamaan (utang P2).
- P1 temuan komposisi: page yang masih >100 baris setelah pangkas — `MemberSettings.jsx` 161, `Profile.jsx` 158, `CreateKickRequest.jsx` 157, `ConfirmPelamar.jsx` 154, `CreateProject.jsx` 128 (utang komposisi fase berikut).
- P1 temuan: duplikasi crop/scroll-lock antara `useCreateProjectForm.js` dan `useEditProjectModal.js` belum disatukan (di luar scope P1, kandidat dedup berikutnya).
- P1 catatan: `AuthLayout.PAGE_CONFIG` harus sinkron manual dengan route privat di `routes.jsx`; menambah route privat baru wajib memperbarui keduanya. (P2: cek token/redirect 401 di `useProjectDetail` sudah dihapus.)
- 2 `eslint-disable-next-line` pre-existing masih ada di `PelamarDetailModal.jsx:81` dan `useCreateProjectPage.js:104` (tidak ditambah/diubah P1).
- P4 selesai implementasi 2026-12-24 (menunggu testing): struktur akhir 108 komponen / 37 hook / 23 pages / 3 constants / 9 utils / 8 api / 1 context; token tipografi aktif (`text-display`…`text-micro`) + sisa migrasi (`text-xs` 90, `text-sm` 198, `text-base` 54, `text-lg` 24, `text-xl` 18, `text-2xl` 14, `text-3xl` 7, `text-4xl` 11, arbitrary px 24 kemunculan / 10 file; rincian di `.idea/work/phase-4-cosmetic/03-implementasi-log.md`); inline `fontSize` `SidebarMenu.jsx` dipertahankan (Q9 A); dokumen basi (`structure.md`, `page-composition.md`, `workflow.md`, `AGENTS.md`, `audit-code.md`) disinkronkan di C36.
- Backend lokal aktif di `127.0.0.1:5000`, proxy `vite.config.js` diarahkan user ke sana (alwaysdata di-comment). Uji 2026-12-21: login `emmamyers` sukses, dashboard/profile/project/people/detail/admin settings/kick-request/confirm-pelamar/member-settings/create-project memuat data; `GET /api/projectPublic/projects/stats` kini 200 (404 sebelumnya beres).
- Logout UI hanya hapus token lokal + redirect `/login`; tidak memanggil `Logout()` backend (`api.js`) — terkonfirmasi tanpa request logout.
- Navbar publik tetap menampilkan "Sign in" walau sudah login (token ada di localStorage).
- Detail member publik (`/people/:id`) menampilkan email user (`userPublic` response / UI).
- A11y console: login/reset/register — "No label associated with a form field", field tanpa `id`/`name` (register 5 + 4), register kurang autocomplete.
- Belum diuji (menghindari mutasi data): create/edit project, upload avatar/CV, register baru, forgot-password kirim email (SMTP), aksi kick/confirm applicant, reset password.
- P3: Vitest + 14 file unit test (`npm test`, 112 test); CI `.github/workflows/ci.yml` (Node 22 + cache npm; `npm ci` → lint → test → build); formatter diputuskan tidak dipakai (Q2); draft PR #72 (`setupv2` → `main`) terbuka, belum di-merge.
