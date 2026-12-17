# CR-014 — Express: req dan res berhenti di presentation

## Aturan

Objek `req` dan `res` Express hanya dipakai di handler dan middleware di presentation. Handler membaca input dari `req`, memanggil satu use case dengan data biasa, lalu menulis `res`. Error domain dipetakan ke status HTTP di satu error middleware.

## Alasan

Use case atau domain yang menerima `req` terikat ke Express dan tidak bisa diuji tanpa server.

## Severity

FAIL

## Cara Cek

Cari `req`, `res`, `express` atau `Request` dari `express` di `domain/` dan `application/`. Satu temuan = FAIL.

## Contoh

### Node

❌

```node
await placeOrder.execute(req);
```

✅

```node
await placeOrder.execute({ customerId: req.body.customerId });
```
