# CR-009 — Nama mengikuti glosarium

## Aturan

Nama kelas, method dan variabel mengikuti `glossary.md` Project.

## Alasan

Satu istilah satu nama membuat kode dan dokumen bisa dicari dengan kata yang sama.

## Severity

WARN

## Cara Cek

Bandingkan nama baru dengan `glossary.md`. Sinonim dari istilah glosarium = WARN.

## Contoh

### Node

❌

```node
class Purchase {}  // glosarium: Order
```

✅

```node
class Order {}
```

### PHP

❌

```php
final class Purchase {}
```

✅

```php
final class Order {}
```

### Go

❌

```go
type Purchase struct{}
```

✅

```go
type Order struct{}
```
