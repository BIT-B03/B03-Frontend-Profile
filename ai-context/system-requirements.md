# system-requirements.md — Stack, Environment, Deploy

> **Baca saat:** menyiapkan environment, menambah dependency, atau mengubah konfigurasi build/deploy.

## 1. Stack

| Bagian | Paket | Versi |
| --- | --- | --- |
| Runtime | Node.js | **≥ 20.19** (Vite 7). Tidak di-pin — belum ada `.nvmrc`/`.mise.toml`/`engines` |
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
| Lint | eslint + @eslint/js + react-hooks + react-refresh + eslint-plugin-react | ^9.39.1 |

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

Aset publik dilayani lewat `/api/userPublic/...` dan `/api/projectPublic/...`,
bukan `/static`. Tidak ada rewrite `/static` lagi.

`docs/AUTHENTICATION.md` adalah kontrak API dari sisi backend (register, login,
forgot/reset password). Base URL di dokumen itu (`localhost:5000`) adalah server
backend lokal, bukan yang dipakai frontend ini.

## 4. Perintah

```
npm install
npm run dev       # http://localhost:5173, /api di-proxy
npm run lint      # eslint . — gate wajib
npm run build     # → dist/
npm run preview
```

Tidak ada perintah test, typecheck, atau format. Jangan menambahkannya ke
dokumentasi seolah sudah ada.

## 5. Deploy

- Target: Vercel, SPA rewrite `/(.*) → /index.html` (`vercel.json:7-10`).
- Output: `dist/` (gitignored, dibangun ulang saat deploy).
- Tidak ada CI (`.github/workflows` tidak ada), jadi **tidak ada gate otomatis**.
  Satu-satunya gate adalah `npm run lint` yang dijalankan manual.
