# CR-012 — Error domain bertipe

## Aturan

Error domain adalah tipe error, bukan string atau kode HTTP.

## Alasan

Pemanggil bisa membedakan error tanpa mencocokkan teks, dan domain tidak tahu soal HTTP.

## Severity

FAIL

## Cara Cek

Cari `throw "..."`, `new Error("...")` polos, atau kode HTTP di domain. Satu temuan = FAIL.

## Contoh

### Node

❌

```node
throw new Error("order not found");
```

✅

```node
throw new OrderNotFound(id);
```

### PHP

❌

```php
throw new \Exception("order not found", 404);
```

✅

```php
throw new OrderNotFound($id);
```

### Go

❌

```go
return errors.New("order not found")
```

✅

```go
return ErrOrderNotFound
```
