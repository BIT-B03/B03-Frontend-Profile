# page-composition.md — Thin Pages, Fat Components

> **Trigger:** baca saat membuat atau mengubah file di `src/pages/**`.

---

## Definisi

**Thin page:** file di `pages/` hanya merakit komponen dan menghubungkan data.
**Fat component:** logika presentasional dan struktur UI tinggal di
`components/<domain>/`.

Halaman yang tipis mudah diuji, mudah di-reuse, dan tidak menyembunyikan logika
bisnis.

---

## Yang Dilarang di `pages/`

- Mendefinisikan komponen lain di file yang sama.
- Menulis pure function/helper atau konstanta data panjang (`navItems`, dsb.).
- Membuat `div` container yang punya peran (seharusnya komponen).
- Menduplikasi struktur yang sama lintas halaman.
- Form mentah tanpa primitif `components/ui/`.
- Browser API langsung (`window`, `document`, `localStorage`) — bungkus di hook.
- `fetch`/`axios` langsung — lewat hook → `src/api/`.
- Membaca token auth langsung — gunakan `ProtectRoute`/hook.

---

## Yang Diizinkan di `pages/`

- Memanggil hook (`useXxx`) dan meneruskan data ke komponen.
- Conditional rendering yang mengganti **komponen utuh** (loading/empty/error).
- `.map()` ke komponen.
- Layout trivial (susunan grid/flex beberapa komponen).
- Props pass-through.

---

## Ambang Ukuran

| Jenis halaman | Batas |
| --- | --- |
| Halaman data/daftar/detail | ≤ **100 baris** |
| Halaman form | ≤ **200 baris** |

Jika melewati ambang: pecah section ke `components/<domain>/`, pindahkan logika
ke hook, pindahkan kalkulasi ke `utils/`.

**Status 2026-12-24:** 23 page (22 page + `App.jsx`), semua ≤200 baris (terbesar
`admin/MemberSettings.jsx` 194, `admin/CreateKickRequest.jsx` 191). Ambang 100
belum ditegakkan; file terbesar yang masih >100 termasuk `member/Member.jsx` 157,
`project/DetailProject.jsx` 152, `project/CreateProject.jsx` 159.

---

## Decision Tree Penempatan Kode

```
Apakah ini JSX yang menyusun halaman?
├─ Ya, hanya merakit komponen        → tetap di pages/
├─ Ya, tapi section besar/berulang   → components/<domain>/
└─ Bukan JSX
   ├─ Fungsi murni (format/hitung)   → utils/
   ├─ State/efek/orkestrasi API      → hooks/
   ├─ Panggilan API                  → src/api/
   ├─ Nilai tetap (status/nav)       → constants/
   └─ Nilai tampilan (warna/ukuran)  → tailwind.config.js
```

---

## Contoh Komposisi

```jsx
// pages/project/OurProject.jsx — ringkas dari file nyata (96 baris)
export default function OurProject() {
  const {
    activeFilter, searchQuery, stats, projects, loading, error,
    currentPage, setPage, totalPages,
    handleSetActiveFilter, handleSetSearchQuery,
  } = useOurProjectPageData({ itemsPerPage: 12, debounceMs: 500 });

  return (
    <>
      <Navbar navItems={navItems} />
      <StatsSection stats={stats} />
      <FilterSearch
        activeFilter={activeFilter}
        setActiveFilter={handleSetActiveFilter}
        searchQuery={searchQuery}
        setSearchQuery={handleSetSearchQuery}
      />
      <ProjectsGrid
        loading={loading}
        error={error}
        filteredProjects={projects}
        onViewDetail={handleViewDetail}
      />
      <Footer />
    </>
  );
}
```

Semua bagian berat (`StatsSection`, `FilterSearch`, `ProjectsGrid`, `Footer`)
tinggal di `components/`; page hanya merakit. `navItems` di page adalah utang
(lihat tabel di bawah).

---

## Anti-Duplikasi Lintas Halaman

Sebelum membuat komponen baru:

1. Cek `components/ui/` dan `components/layout/`.
2. Cek `components/<domain>/` lain.
3. Jika struktur sama tapi data berbeda → satu komponen dengan props.
4. Jika hanya gaya mirip → pakai token/utility, bukan komponen baru.

Duplikasi nyata saat ini (target P1.4): 9 page merakit ulang Sidebar + Header +
`useSidebarCollapsed` (`Dashboard`, `Settings`, `Profile`, `CreateProject`,
`DetailProjectCreate`, `KickRequests`, `CreateKickRequest`, `ConfirmPelamar`,
`MemberSettings`). Scroll-lock `document.body.style.overflow` masih ditulis
langsung di 7 page (`ConfirmPelamar.jsx:50`, `CreateKickRequest.jsx:68`,
`Dashboard.jsx:19`, `DetailProjectCreate.jsx:24`, `KickRequests.jsx:16`,
`MemberSettings.jsx:54`, `Profile.jsx:55`); `Settings.jsx:14` sudah memakai
`useBodyScrollLock` dari `hooks/public/useBodyScrollLock.js`.

---

## Utang Komposisi (2026-12-15)

| File | Temuan |
| --- | --- |
| `Member.jsx:28` | `MemberPageContent` (komponen) didefinisikan di page |
| `Member.jsx:20`, `Contact.jsx:9`, `OurProject.jsx:14` | `navItems` (data UI) di page |
| `DetailProjectCreate.jsx:69` | `localStorage.getItem('auth_access_token')` langsung di page |
| `DetailProject.jsx:60` | `window.scrollTo` langsung di page |
| 7 page | scroll-lock `document.body` disalin (helper `useBodyScrollLock` sudah ada di `hooks/public/useBodyScrollLock.js`) |

---

## Syarat Komposisi Halaman

- Jaga file halaman ≤100 baris (data) / ≤200 baris (form).
- Jangan mendefinisikan komponen di file halaman.
- Jangan menaruh pure function/konstanta data panjang di file halaman.
- Jangan memanggil `fetch`/browser API langsung.
- Tempatkan section besar di `components/<domain>/`.
- Gunakan komponen untuk loading/empty/error, bukan markup inline panjang.
- Sediakan satu `h1` per halaman.
