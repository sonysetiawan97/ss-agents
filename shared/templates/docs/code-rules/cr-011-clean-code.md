# CR-011 — Clean Code

## Aturan

Fungsi kecil dan satu tujuan, nama bermakna, tidak ada kode mati.

## Alasan

Fungsi kecil mudah dibaca, diuji dan diubah; kode mati menambah beban tanpa nilai.

## Severity

WARN

## Cara Cek

Cari fungsi yang melakukan lebih dari satu hal, nama tidak jelas, atau kode tak terpakai. Temuan = WARN.

## Contoh

### Node

❌

```node
function proc(d) { /* validasi, simpan, kirim email */ }
```

✅

```node
function placeOrder(cmd) { validate(cmd); save(cmd); notify(cmd); }
```

### PHP

❌

```php
function proc($d) { /* validasi, simpan, kirim email */ }
```

✅

```php
function placeOrder(Cmd $cmd): void { $this->validate($cmd); $this->save($cmd); $this->notify($cmd); }
```

### Go

❌

```go
func proc(d D) { /* validasi, simpan, kirim email */ }
```

✅

```go
func placeOrder(cmd Cmd) error { validate(cmd); save(cmd); return notify(cmd) }
```
