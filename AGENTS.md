# AGENTS.md — B03 Frontend Profile

Panduan untuk agent AI dan developer. Baca sebelum mengubah kode.

Dokumen pendukung:
- `ai-context/structure.md` — peta kode, alur data, peta auth & API
- `ai-context/system-requirements.md` — stack, environment, deploy
- `ai-context/workflow.md` — alur kerja & gate kualitas
- `ai-context/progress.md` — status & urutan refactor
- `docs/AUTHENTICATION.md` — kontrak API auth (dokumen backend)

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm install` | pasang dependency |
| `npm run dev` | dev server; `/api` dan `/static` di-proxy ke backend (`vite.config.js`) |
| `npm run lint` | ESLint flat config (`react/jsx-uses-vars` aktif). **Wajib 0 error sebelum commit** |
| `npm run build` | build produksi ke `dist/` (gitignored) |
| `npm run preview` | preview hasil build |

Belum ada: test, format, typecheck, CI. Jangan mengarang perintah yang tidak ada.

## Struktur wajib

- `src/routes.jsx` — satu-satunya tempat routing dan mount React (tidak ada `main.jsx`/`App.jsx`).
- `src/pages/` — komponen halaman, satu file per route.
- `src/components/<fitur>/` — komponen presentasional per fitur.
- `src/hooks/` — logika data/state per fitur (`useXxx.js`).
- `src/api/api.js` — satu-satunya modul HTTP (axios). **Dilarang `fetch`/`axios` langsung di page, component, atau hook.**
- `src/utils/` — fungsi murni & helper (termasuk `ProtectRoute.jsx`, `errorState.js`).
- `src/assets/` — gambar/SVG yang di-import. `public/` hanya untuk file statis ber-URL tetap.

Arah dependensi: `pages → components → hooks → api/utils`. Jangan pernah arah sebaliknya.

## Aturan yang berlaku sekarang

- Token auth dipasang otomatis oleh interceptor request (`src/api/api.js:97-107`). **Jangan menambah header `Authorization` manual** di pemanggilan API baru.
- Penanganan 401 sudah terpusat di response interceptor (`src/api/api.js:109-137`): pesan disimpan di `sessionStorage`, kunci auth dihapus, redirect ke `/login`.
- Jangan menambah dependency baru bila browser API, stdlib, atau package yang sudah terpasang cukup.
- Jangan `console.log` di kode baru.
- Satu halaman = satu `h1`; semua `img` punya `alt`; tombol ikon punya `aria-label`.
- Penamaan: komponen `PascalCase.jsx`, hook `useXxx.js`, util `camelCase.js`.
- Commit: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`. Satu langkah refactor = satu commit.

## Jangan di-commit

`dist/`, `node_modules/`, `.env*`, `.idea/`, `.vercel/`.

`.env.production` tetap di-track (isinya non-rahasia: `VITE_BACKEND_URL=/api`); `.gitignore` mengecualikannya lewat `!.env.production`.

## Target (belum ditegakkan)

Aturan di bawah adalah arah refactor, **bukan kondisi sekarang**. Jangan mengklaim kode sudah mematuhinya.

- Token pindah dari `localStorage` ke `sessionStorage` atau httpOnly cookie.
- `api.js` dipecah per domain di `src/api/<domain>.js`; file induk <150 baris.
- Auth state lewat satu `AuthContext`, bukan pembacaan `localStorage` yang tersebar.
- Halaman ≤200 baris; tidak ada file >400 baris.
- Route guard memeriksa role, bukan hanya keberadaan token.
- Ada test Vitest untuk `utils/` dan layer API, plus CI lint + build.

Urutan pengerjaan ada di `ai-context/progress.md`.
