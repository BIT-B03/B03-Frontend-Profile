# audit-code.md — Panduan Audit Kode

> **Trigger:** dipakai saat me-review kode atau setelah implementasi. Aturan
> detail ada di `structure.md`, `page-composition.md`, `typography.md`,
> `workflow.md` — file ini hanya daftar butir pemeriksaan, bukan salinan aturan.
> Anggap semua butir di bawah sebagai syarat wajib; laporkan pelanggaran sebagai temuan.

---

## Butir Audit Wajib

### Struktur & Layer

- Tempatkan file di folder sesuai `structure.md` §6.
- Jangan menambah impor mundur antar layer (`structure.md` §4).
- Jaga `pages/` tipis: tanpa definisi komponen, pure function, HTTP, atau browser API langsung (`page-composition.md`).
- Jaga `components/ui/` tidak mengimpor domain.
- Tempatkan routing hanya di `src/routes.jsx`.
- Hindari duplikasi komponen/helper yang sudah ada (DRY).

### JavaScript & Lint

- Jalankan `npm run lint` sampai 0 error; bersihkan variabel/import tidak terpakai.
- Hapus semua `console.log` dan artefak debug.
- Jangan menambah `eslint-disable` tanpa alasan tertulis.
- Buat props komponen eksplisit; jangan gunakan data ajaib tanpa nama.

### Styling & Tipografi

- Gunakan Tailwind utility; jangan menambah file CSS baru tanpa alasan.
- Ambil warna/spacing dari `tailwind.config.js`; jangan menulis ulang nilainya di komponen.
- Pakai inline style hanya untuk nilai dinamis.
- Jangan menambah `fontSize` px inline baru untuk teks.
- Jangan menambah `text-sm/xs/lg/xl` sebagai peran baru (`typography.md`).
- Jangan membentuk class Tailwind dari string dinamis tanpa safelist.

### Aksesibilitas

- Penuhi syarat aksesibilitas `workflow.md` §6.

### Keamanan & Data

- Batasi HTTP hanya di `src/api/`; ambil URL backend dari env/proxy.
- Jangan membaca token di page/component baru; jangan menambah header `Authorization` manual.
- Jangan menaruh secret/kredensial di kode atau log.
- Jangan memfabrikasi field yang tidak ada di backend.

### Kebersihan

- Hapus kode mati, komentar usang, dan file tak terpakai.
- Tambahkan test untuk logika non-trivial; jangan klaim teruji tanpa menjalankan test.
- Jangan menambah dependency baru tanpa persetujuan.
- Perbarui `ai-context/progress.md` bila relevan.

---

## Output Audit

Tulis ringkas di deskripsi commit/PR atau `progress.md`:

```markdown
## Hasil Audit

**Tanggal:** [tanggal]
**Status:** LULUS / ADA TEMUAN / GAGAL

| File | Baris | Kategori | Temuan | Rekomendasi |
|------|-------|----------|--------|-------------|
```
