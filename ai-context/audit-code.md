# audit-code.md — Checklist Audit Kode

> **Trigger:** dipakai saat me-review kode atau setelah implementasi. Aturan
> detail ada di `structure.md`, `page-composition.md`, `typography.md`,
> `workflow.md` — file ini hanya checklist, bukan salinan aturan.

---

## Checklist

### Struktur & Layer

- [ ] File berada di folder sesuai `structure.md` §6.
- [ ] Tidak ada impor mundur antar layer (`structure.md` §4).
- [ ] `pages/` tipis; tidak ada definisi komponen/pure function/HTTP/browser API langsung (`page-composition.md`).
- [ ] `components/ui/` (sekarang `common/`) tidak mengimpor domain.
- [ ] Routing hanya di `src/routes.jsx`.
- [ ] Tidak ada duplikasi komponen/helper yang sudah ada (DRY).

### JavaScript & Lint

- [ ] Tidak ada variabel/import tidak terpakai (`npm run lint` 0 error).
- [ ] Tidak ada `console.log`/debug artefak.
- [ ] Tidak ada `eslint-disable` tanpa alasan tertulis.
- [ ] Props komponen eksplisit; tidak ada data ajaib tanpa nama.

### Styling & Tipografi

- [ ] Tailwind utility; tidak ada file CSS baru tanpa alasan.
- [ ] Warna/spacing dari `tailwind.config.js`, tidak ditulis ulang di komponen.
- [ ] Inline style hanya untuk nilai dinamis.
- [ ] Tidak ada `fontSize` px inline baru untuk teks.
- [ ] Tidak menambah `text-sm/xs/lg/xl` sebagai peran baru (`typography.md`).
- [ ] Tidak ada class Tailwind hasil string dinamis tanpa safelist.

### Aksesibilitas

- [ ] Checklist `workflow.md` §6 terpenuhi.

### Keamanan & Data

- [ ] HTTP hanya di `src/api/`; URL backend dari env/proxy.
- [ ] Token tidak dibaca di page/component baru; tidak ada header `Authorization` manual.
- [ ] Tidak ada secret/kredensial di kode atau log.
- [ ] Field yang tidak ada di backend tidak difabrikasi.

### Kebersihan

- [ ] Tidak ada kode mati, komentar usang, atau file tak terpakai.
- [ ] Test logika non-trivial menyusul di P3 bila belum ada (jangan klaim sudah).
- [ ] Tidak ada dependency baru tanpa persetujuan.
- [ ] `ai-context/progress.md` diperbarui bila relevan.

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
