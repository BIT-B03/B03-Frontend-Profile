# structure.md — Peta Kode

> **Baca saat:** mencari file, menambah fitur, atau memindahkan tanggung jawab.
> Dokumen ini menggambarkan **kondisi nyata** repo, termasuk utang teknis yang diketahui.

## 1. Titik masuk

`index.html:19` memuat `/src/routes.jsx`. Tidak ada `main.jsx` atau `App.jsx`.

`src/routes.jsx` melakukan tiga hal sekaligus:
1. import `styles/index.css`
2. `ReactDOM.createRoot(...).render(...)` dengan `StrictMode` + `QueryClientProvider`
3. daftar route

`QueryClientProvider` dipasang (`routes.jsx:31-35`) tetapi **belum ada satu pun `useQuery`/`useMutation`**. Data fetching masih manual lewat `useEffect` di hooks. TanStack Query adalah dependency terpasang yang belum dipakai — kandidat dihapus atau mulai dipakai (P1/P3).

## 2. Pohon `src/`

```
src/
├── routes.jsx                  # entry + routing (71 baris)
├── api/
│   ├── api.js                  # satu-satunya modul HTTP (419 baris, 6 domain)
│   └── AuthErrorHandler.js     # MapAuthError: pesan error endpoint auth
├── pages/                      # 25 file, 1 file per route
│   └── app.jsx                 # halaman root "/" (lowercase, seharusnya App.jsx)
├── hooks/                      # 36 file, useXxx.js + logout.js & loading.js
├── components/<fitur>/         # 113 file dalam 20 folder + Navbar.jsx di root
├── utils/                      # 9 helper: ProtectRoute.jsx, errorState.js,
│                               #   projectStatus.js, projectTransform.js,
│                               #   cropImage.js, icon.js, members.js,
│                               #   registrationSuccessGate.js, createprojectmodal.js
├── constants/createProject/constants.js
├── styles/index.css            # 181 baris, @tailwind + custom
└── assets/                     # 16 gambar/SVG yang di-import
public/svg/                     # 10 SVG ber-URL tetap
```

### Folder `components/` (nama apa adanya)

`about`, `admin-settings`, `common` (+`sidebarpart`), `confirm-pelamar`, `contact`,
`createproject` (+`createProjectModal`, `editProjectModal`), `Dashboard`,
`ErrorHendler` (typo dari Handler), `filter`, `homepage`, `kick-request`
(+`ListKickRequest`), `layout`, `login`, `member` (+`common`, `detail`),
`member-settings`, `ourproject` (+`detail`), `profile`, `register`,
`ResetPassword`, dan `Navbar.jsx` di root components.

Inkonsistensi yang diketahui: `components/Dashboard/` dan `components/ResetPassword/` PascalCase, sisanya lowercase; `ErrorHendler` salah eja; `Navbar.jsx` satu-satunya file di root components; `Navbar.jsx` (284 baris) dan `common/Header.jsx` (193 baris) sama-sama merender navigasi atas.

## 3. Alur data

```
route (routes.jsx)
  └─ page (src/pages)
       ├─ component (src/components/<fitur>)   presentasional
       └─ hook (src/hooks)                     state + fetching
            └─ api (src/api/api.js)            axios
                 └─ backend: /api/* (proxy dev, rewrite Vercel)
```

Konvensi hook: mengembalikan `{ data, loading, error, refetch }` (nama bervariasi,
mis. `loading` vs `isLoading`). Sebagian halaman memanggil API langsung lewat hook
khusus halaman (`useDashboardData`, `useCreateProjectPage`) sehingga page tetap tipis.

Penyimpangan yang diketahui: `usePagedProjectsData.js` dan
`useUserContributedProjects.js` menulis `apiBase: '/api/projectPublic'` sebagai
parameter, bukan lewat helper `api.js`.

## 4. Peta autentikasi

| Aspek | Kondisi sekarang |
| --- | --- |
| Penyimpanan | `localStorage["auth_access_token"]` (JWT), plus `username`, `hashed_id`, `role`, `position`, `avatar_url` |
| Penulisan | `hooks/useLogin.js:58-69`, `useHeaderUser.js:92-98`, `useMyProfile.js:24-26`, `useCreateProjectPage.js:102` |
| Pembacaan | Interceptor `api.js:97-107` (satu-satunya tempat token dibaca untuk request); `ProtectRoute.jsx:7`; `useAuthCheck.js:14`; `useDashboardData.js:16-17`; `useHeaderUser.js:70`; `useSidebarNavigation.js:13`; `useKickRequestCardMeta.js:50` |
| 401 | Interceptor `api.js:109-137`: simpan pesan ke `sessionStorage.auth_expired_message`, hapus 6 kunci auth, `window.location.replace("/login")` |
| 403 | Tidak ditangani terpusat |
| Refresh token | Tidak ada. Tidak ada retry. |
| Auth state | **Tidak ada Context/Redux/Zustand** (0 `createContext`). Sinkronisasi lewat event DOM `'user-updated'` + event `storage` |
| Logout | Client-side saja (`hooks/logout.js:1-9`). `Logout()` di `api.js:149` **tidak pernah dipanggil** |
| Route guard | `utils/ProtectRoute.jsx:7` hanya cek keberadaan token. Gagal → `/error` berisi CTA login. Tidak cek role/expiry. 10 route privat dibungkus (`routes.jsx:39-48`) |
| Role gating | UI saja (`useSidebarNavigation.js:5-25`). Halaman admin tetap bisa dibuka via URL oleh role apa pun |
| Guard ganda | `useDashboardData.js:18-21`, `useCreateProjectPage.js:68-72`, `DetailProjectCreate.jsx:69-70`, `useEditProjectDescription.js:94-95` juga redirect sendiri ke `/login` |

## 5. Peta API (`src/api/api.js`)

| Baris | Isi |
| --- | --- |
| 1-91 | helper URL aset (`buildPublicAssetUrl`) + `ASSET_API_BASE` dari `VITE_ASSET_API_BASE` (default `/api`) |
| 93-95 | setup axios, `baseURL` dari `VITE_BACKEND_URL` (default `/api`) |
| 97-107 | request interceptor: pasang `Bearer` dari localStorage |
| 109-137 | response interceptor: 401 → bersihkan + redirect |
| 139-196 | **auth**: `Login`, `Logout`, `Register`, `ForgotPassword`, `VerifyResetToken`, `ResetPassword` |
| 197-223 | **user public**: `getAllUsers`, `getUserPublicData` |
| 224-241 | **user me**: `GetMyProfile`, `UpdateMyProfile`, `GetMyStatistics` |
| 242-308 | **project public + auth**: detail, daftar, stats, by creator, invited, create, edit, delete |
| 309-329 | **admin settings**: applicant retention, default generation |
| 330-392 | **admin member**: kick request, member CRUD, display upload |
| 393-418 | **admin pelamar**: list, detail, CV blob, confirm, reject |

Enam domain dalam satu file 419 baris. Target: pecah ke `src/api/<domain>.js`.
Pola error tidak seragam: endpoint auth memakai `MapAuthError`, domain lain
melempar error mentah (sebagian `console.error` lalu rethrow).

## 6. Utang teknis (ringkas, urut prioritas)

| Prioritas | Utang | Ukuran |
| --- | --- | --- |
| ~~P0~~ | ~~lint merah, header token manual, file & CDN mati~~ | **selesai 2026-12-15** |
| P1 | `DetailProject.jsx` vs `DetailProjectCreate.jsx` | 136+/122− |
| P1 | `createProjectModal/FormPieces.jsx` vs `editProjectModal/FormPieces.jsx` | 72+/26− |
| P1 | `usePagedProjectsData.js` vs `usePagedMembersData.js` | 139+/61− |
| P1 | Layout terautentikasi (Sidebar/Header/scroll-lock) diulang di 9 page | scroll-lock 24× |
| P1 | 2 warning `exhaustive-deps` (`usePagedProjectsData.js:129`, `useProfilePage.js:132`) | selesaikan saat dedupe |
| P2 | `api.js` monolitik, AuthContext belum ada, tanpa `ErrorBoundary` | — |
| P3 | 0 test, 0 CI, tanpa formatter | — |
| P4 | Nama file/folder/route tidak konsisten | `app.jsx`, `ErrorHendler`, `registration-succes` |

Detail rencana: `.idea/big-refactor.md`.

## 7. Naming

| Entitas | Aturan |
| --- | --- |
| Komponen | `PascalCase.jsx`, satu komponen utama per file |
| Hook | `useXxx.js` di `src/hooks/` |
| Util | `camelCase.js` di `src/utils/`, fungsi murni |
| API | `src/api/<domain>.js` (target); sekarang semua di `api.js` |
| Route path | kebab-case, Bahasa Inggris |
| Teks UI | Bahasa Indonesia |

Pelanggaran saat ini: `pages/app.jsx`, `hooks/logout.js`, `hooks/loading.js`,
`utils/createprojectmodal.js`, folder `Dashboard/`, `ResetPassword/`,
`ErrorHendler/`, route alias `registration-succes` (`routes.jsx:63`).
