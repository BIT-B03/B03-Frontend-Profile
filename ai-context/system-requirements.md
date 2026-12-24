# system-requirements.md — Stack, Environment, Deploy

> **Trigger:** baca saat menyiapkan environment, menambah dependency, atau mengubah konfigurasi build/env/deploy.

## 1. Stack

| Bagian | Paket | Versi |
| --- | --- | --- |
| Runtime | Node.js | **≥ 20.19** (Vite 7). Tidak di-pin — belum ada `.nvmrc`/`.mise.toml`/`engines`; CI memakai Node 22 |
| UI | react, react-dom | ^19.2.0 |
| Build | vite | ^7.2.4 |
| Plugin build | @vitejs/plugin-react, @svgr/rollup | ^5.1.1, ^8.1.0 |
| Routing | react-router-dom (declarative `BrowserRouter`) | ^7.12.0 |
| HTTP | axios | ^1.13.4 |
| Styling | tailwindcss + @tailwindcss/nesting + postcss-nesting + autoprefixer | ^3.3.3 |
| Animasi | framer-motion | ^12.31.3 |
| Ikon | react-icons | ^5.6.0 |
| Sidebar | react-pro-sidebar | ^1.1.0 |
| Editor teks | @tiptap/react, starter-kit, extension-text-align, pm | ^3.21.0 |
| Gambar | react-easy-crop, dompurify | ^5.5.6, ^3.3.3 |
| Carousel | swiper | ^12.1.0 |
| State/data | @tanstack/react-query | ^5.90.21 (**terpasang, belum dipakai**) |
| Lint | eslint + @eslint/js | ^9.39.1 |
| Plugin lint | eslint-plugin-react ^7.37.5, react-hooks ^7.0.1, react-refresh ^0.4.24 | — |
| Test | vitest (devDependency, `environment: node`) | ^5.1.2 |

Bahasa: **JavaScript (JSX)**, bukan TypeScript.

## 2. Environment variable

Hanya dua, dibaca di `src/api/api.js`:

| Variabel | Default | Dipakai di |
| --- | --- | --- |
| `VITE_BACKEND_URL` | `/api` | `api.js:94` (baseURL axios) |
| `VITE_ASSET_API_BASE` | `/api` | `api.js:19` (URL gambar publik) |

- `.env.production` **ter-track di git** berisi `VITE_BACKEND_URL=/api` saja (bukan rahasia). `VITE_ASSET_API_BASE` memakai default `/api`.
- Tidak ada `.env.development` / `.env.local` / `.env.example`.
- Tidak ada `VITE_*` lain di seluruh `src/` (2 kemunculan `import.meta.env`, keduanya di `api.js`).

## 3. Backend

Origin backend tidak dikonfigurasi lewat env, melainkan hardcoded di dua tempat:

| Environment | Mekanisme | Lokasi |
| --- | --- | --- |
| Dev | Vite proxy `/api` → `https://mzidankusuma.alwaysdata.net/` | `vite.config.js:7-15` |
| Produksi | Vercel rewrite `/api/(.*)` → host yang sama | `vercel.json:2-6` |

**Status 2026-12-15:** backend akan dipindah/dijalankan **lokal** (host alwaysdata
lama sudah diganti). Sampai backend lokal siap, proxy/rewrite tetap menunjuk host
lama. Saat backend lokal aktif, ubah target proxy (dan rewrite produksi) **atas
konfirmasi user**, lalu uji ulang halaman berdata.

Aset publik dilayani lewat `/api/userPublic/...` dan `/api/projectPublic/...`,
bukan `/static`. Tidak ada rewrite `/static` lagi.

`docs/AUTHENTICATION.md` adalah kontrak API dari sisi backend (register, login,
forgot/reset password). Base URL di dokumen itu (`localhost:5000`) adalah server
backend lokal, bukan yang dipakai frontend ini.

## 4. Perintah

```
npm install
npm run dev        # http://localhost:5173, /api di-proxy
npm run lint       # eslint . — gate wajib
npm test           # vitest run — gate wajib
npm run test:watch # vitest mode watch (lokal)
npm run build      # → dist/
npm run preview
```

Tidak ada perintah typecheck atau format (keputusan P3: tanpa formatter).
Jangan menambahkannya ke dokumentasi seolah sudah ada.

## 5. Belum Dipasang (jangan tambah tanpa persetujuan)

| Kebutuhan | Status |
| --- | --- |
| Vitest / test runner | Terpasang — `vitest` ^5.1.2 (devDependency, `environment: node`) |
| jsdom / testing-library / coverage | Tidak dipasang — Q1/Q4 (`environment: node` + stub global) |
| CI (`.github/workflows`) | Ada — `.github/workflows/ci.yml` (Node 22 + cache npm; lint/test/build) |
| Formatter (Prettier/oxfmt) | Tidak dipakai — keputusan P3 (Q2), alasan di `progress.md` §3 |
| `use-debounce` | Tidak perlu — `hooks/useDebouncedValue.js` sudah ada (500 ms) |
| Library data-fetching baru | Tidak perlu — TanStack Query terpasang (belum dipakai) |

Aturan: **jangan menambah dependency baru** bila stdlib/browser API cukup.
Dependency baru butuh persetujuan user dan dicatat di `progress.md`.

## 6. Deploy

### Vercel

| Item | Nilai |
| --- | --- |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| SPA rewrite | `vercel.json` → `/(.*)` ke `/index.html` |
| Branch production | `main` |
| Branch kerja | topik (`feat/…`, `fix/…`, `docs/…`) → preview deployment |
| Env | `.env.production` ter-track (`VITE_BACKEND_URL=/api`); tidak perlu env dashboard untuk build |

- Output `dist/` gitignored, dibangun ulang saat deploy.
- CI GitHub Actions (`.github/workflows/ci.yml`) menjalankan `npm ci`,
  `npm run lint`, `npm test`, dan `npm run build` pada push ke `main` dan pull
  request; tanpa langkah deploy/CD.

### Gate production (butuh izin user)

1. Backend production aktif dan rewrite `/api` diarahkan ke hostnya.
2. Smoke test: login, dashboard, daftar/detail proyek, people, admin settings.
3. Merge ke `main`; tunggu deployment sukses.
4. Uji ulang halaman berdata (statistik backend masih 404 — cek apakah sudah diperbaiki).

### Rollback

- Frontend: promote deployment Vercel sebelumnya (tanpa rebuild).
- Kode: `git revert` commit bermasalah lalu push ulang. Tidak ada migrasi DB di frontend.
