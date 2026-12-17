# CR-010 — Kode berbahasa Inggris, tanpa komentar

## Aturan

Kode (identifier, nama test) berbahasa Inggris. Tidak ada komentar, kecuali yang diwajibkan tool atau Skeleton, dan itu pun berbahasa Inggris: godoc untuk identifier Go yang diekspor, direktif seperti `//go:build` atau `// eslint-disable-next-line`, dan alasan skip yang diminta node-bono.

## Alasan

Nama yang jelas menggantikan komentar; komentar basi menyesatkan.

## Severity

WARN

## Cara Cek

Cari komentar di diff. Komentar di luar pengecualian di atas = WARN.

## Contoh

### Node

❌

```node
// hitung total
const t = items.reduce(add, 0);
```

✅

```node
const total = items.reduce(add, 0);
```

### PHP

❌

```php
// hitung total
$t = array_sum($items);
```

✅

```php
$total = array_sum($items);
```

### Go

❌

```go
// hitung total
t := sum(items)
```

✅

```go
total := sum(items)
```
