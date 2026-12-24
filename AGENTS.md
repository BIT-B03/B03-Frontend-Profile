# AGENTS.md — B03 Frontend Profile

Aplikasi web React untuk profil komunitas B03: landing publik, direktori member,
daftar/detail proyek, dashboard, dan panel admin. Repo ini **frontend saja**;
backend dipakai lewat `/api` (dev: proxy Vite, produksi: rewrite Vercel).

## Stack

| Bagian | Teknologi |
| --- | --- |
| UI | React 19 (JavaScript/JSX, bukan TypeScript) |
| Build | Vite 7 |
| Styling | Tailwind CSS 3 + PostCSS |
| Routing | React Router 7 (`src/routes.jsx` = entry + routing) |
| HTTP | axios, satu instance di `src/api/api.js` |
| State/data | hook lokal; TanStack Query terpasang tetapi belum dipakai |
| Lint | ESLint 9 flat config + react-hooks + react-refresh + eslint-plugin-react |
| Test | Vitest 5 (`environment: node`, `tests/unit/`) |

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm install` | pasang dependency |
| `npm run dev` | dev server; `/api` di-proxy ke backend (`vite.config.js`) |
| `npm run lint` | ESLint. **Wajib 0 error sebelum commit** (warning harus dipertanggungjawabkan) |
| `npm test` | Vitest run (`vitest run`). **Wajib lulus sebelum commit** |
| `npm run test:watch` | Vitest mode watch (lokal) |
| `npm run build` | build produksi ke `dist/` (gitignored) |
| `npm run preview` | preview hasil build |

Tidak ada typecheck atau formatter (keputusan P3); CI GitHub Actions menjalankan
lint, test, build pada push ke `main` dan pull request.

## Struktur — Wajib Sebelum Coding

**Gate:** jangan mulai coding sebelum membaca `ai-context/structure.md`,
membandingkan `src/` dengan target tree di sana, dan mencatat gap.

- `src/routes.jsx` — satu-satunya entry + pemetaan route → halaman (tidak ada `main.jsx`/`App.jsx`).
- `src/pages/<domain>/` — komposisi halaman, satu file per route (plus `pages/App.jsx`).
- `src/components/ui/` — primitif UI; `src/components/layout/` — AppShell/sidebar/header/navbar/footer; `src/components/<domain>/` — UI domain.
- `src/hooks/<domain>/` — state/efek/orchestration (`useXxx.js`).
- `src/api/api.js` — satu-satunya modul HTTP. **Dilarang `fetch`/`axios` di page, component, atau hook.**
- `src/utils/` — fungsi murni (termasuk `ProtectRoute.jsx`, `errorState.js`).
- `src/constants/` — nilai tetap (status map, opsi, konstanta).
- `src/assets/` — aset yang di-import; `public/` hanya file statis ber-URL tetap.

Arah dependensi: `pages → components → hooks → api/utils`. Jangan pernah arah sebaliknya.

## Mandatory Workflow (setiap task)

```
1. PAHAMI REPO      → progress.md, structure.md (pre-coding gate), catat gap
2. PAHAMI KEBUTUHAN → brief user, screenshot/mockup, perilaku yang diharapkan
3. API FIRST        → endpoint + mapping response di src/api sebelum menulis UI
4. CEK & REUSE      → components/ui, layout, <domain>, hooks/<domain>, utils, constants
5. GAP DESAIN ↔ BACKEND → cocokkan field/endpoint; catat yang kurang, jangan fabrikasi
6. BUAT LAYER DATA  → utils (murni) → hooks → components
7. COMPOSE PAGE     → pages tipis (page-composition.md)
8. UPDATE ROUTES    → routes.jsx + guard
9. VERIFIKASI       → lint → build → uji manual halaman tersentuh
```

Langkah 3 **non-negotiable** untuk fitur yang butuh data. Langkah 5 wajib: field
yang tidak ada di backend tidak dikarang di komponen.

## Aturan Keras

1. **Struktur berlapis** — tidak ada impor mundur (`utils` → `api`, `components` → `pages`). Routing hanya di `routes.jsx`.
2. **HTTP hanya di `src/api/`** — page/component/hook memanggil fungsi API, bukan `fetch`/axios.
3. **Token otomatis** — interceptor request memasang `Bearer` (`api.js:97-107`). Jangan tambah header `Authorization` manual.
4. **Token tidak dibaca di komponen/page baru** — gunakan `ProtectRoute`/hook. Target: pindah dari `localStorage` ke `sessionStorage`/cookie (P2).
5. **Fungsi murni di `utils/`**, bukan di dalam komponen/page.
6. **Halaman tipis** — ≤100 baris (data) / ≤200 (form). Tanpa definisi komponen, pure function, atau browser API langsung (detail: `page-composition.md`).
7. **Styling** — Tailwind utility + token di `tailwind.config.js`. Inline style hanya untuk nilai dinamis. Jangan hardcode warna baru.
8. **Tipografi** — jangan tambah `fontSize` inline px untuk teks. Migrasi ke token peran `text-*` mengikuti `typography.md`.
9. **Aksesibilitas & SEO** — satu `h1` per halaman, `alt` pada gambar, `aria-label` pada kontrol ikon, `label` pada input, elemen interaktif memakai `button`/`a`.
10. **Tanpa `console.log`**, kode mati, komentar usang, atau `eslint-disable` tanpa alasan tertulis.
11. **Tanpa dependency baru** bila browser API/stdlib/package terpasang cukup. Dependency baru butuh persetujuan dan dicatat di `progress.md`.
12. **Jangan commit** `dist/`, `node_modules/`, `.env*` (kecuali `.env.production`), `.idea/`, `.vercel/`, `.opencode`.

Exception yang dipertahankan: `.env.production` ter-track karena isinya non-rahasia
(`VITE_BACKEND_URL=/api`); `.gitignore` mengecualikannya lewat `!.env.production`.

## Naming

| Jenis | Konvensi | Contoh |
| --- | --- | --- |
| Komponen | `PascalCase.jsx` | `ProjectCard.jsx` |
| Hook | `useXxx.js` | `usePagedProjectsData.js` |
| Util | `camelCase.js` | `projectStatus.js` |
| Konstanta | `UPPER_SNAKE_CASE` | `PROJECT_STATUS` |
| Boolean | prefix `is/has/can/should` | `isLoading` |
| Handler prop | prefix `on` | `onClose` |
| Handler implementasi | prefix `handle` | `handleSubmit` |

Satu komponen utama per file. Nama folder domain mengikuti `structure.md`
(struktur target P4 selesai, lihat `progress.md`).

## Import Ordering (untuk file baru)

1. External (`react`, router, library)
2. Internal components/pages
3. Hooks
4. API & utils
5. Constants/assets/styles

Pisahkan tiap grup dengan satu baris kosong.

## Commit & Branch

- Format: `<prefix>: <ringkasan>` — `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`.
- Satu langkah refactor = satu commit. Jangan campur rename massal dengan logika.
- Kerja di branch topik (`feat/…`, `fix/…`, `refactor/…`, `docs/…`), bukan langsung `main`.
- **Jangan buat PR, push, atau merge kecuali diminta eksplisit.**

## File Konteks — baca sesuai trigger

| File | Kapan dibaca |
| --- | --- |
| `ai-context/progress.md` | Selalu di awal sesi; memilih tugas berikutnya |
| `ai-context/structure.md` | **Sebelum coding**; menaruh file baru/mengubah folder |
| `ai-context/page-composition.md` | Saat membuat/mengubah file di `src/pages/**` |
| `ai-context/typography.md` | Saat menulis kelas `text-*`, `fontSize`, atau fitur ukuran font |
| `ai-context/system-requirements.md` | Saat menambah dependency, mengubah script/env/deploy |
| `ai-context/workflow.md` | Saat memulai fitur, menyiapkan commit, atau uji manual |
| `ai-context/audit-code.md` | Saat menulis atau me-review kode |
| `docs/AUTHENTICATION.md` | Saat menyentuh alur auth (dokumen kontrak dari backend) |
| `.idea/big-refactor.md` | Rencana detail P0–P4. **Lokal, gitignored, bukan aturan** |

## Syarat Wajib Sebelum Selesai

Setiap perubahan wajib memenuhi syarat berikut sebelum dinyatakan selesai:

- Panggil endpoint hanya lewat `src/api/api.js`, bukan `fetch`/axios langsung.
- Tempatkan file baru di lokasi target (`structure.md`); jangan menambah impor mundur.
- Jaga page tetap tipis; pindahkan logika ke hook/utils/components.
- Pastikan tidak ada `console.log`, kode mati, atau inline style non-dinamis.
- Penuhi satu `h1`, `alt`, `aria-label`, dan `label` form.
- Jalankan `npm run lint` sampai 0 error dan `npm run build` sampai sukses.
- Uji manual halaman yang tersentuh (atau catat sebagai belum teruji).
- Perbarui `ai-context/progress.md` bila menyelesaikan item roadmap atau menemukan utang.
