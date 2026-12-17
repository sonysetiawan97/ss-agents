# CR-006 — Presentation tipis

## Aturan

Presentation hanya melakukan routing, validasi input, pemetaan DTO dan memanggil use case. Tidak ada logika bisnis.

## Alasan

Logika bisnis di presentation tidak bisa dipakai ulang dan sulit diuji tanpa HTTP.

## Severity

FAIL

## Cara Cek

Periksa handler. Percabangan aturan bisnis atau akses repository langsung = FAIL.

## Contoh

### Node

❌

```node
app.post("/orders", (req) => { if (req.body.total > 1000) applyDiscount(req.body); })
```

✅

```node
app.post("/orders", (req) => placeOrder.execute(toCmd(req.body)))
```

### PHP

❌

```php
if ($request->total > 1000) { $total *= 0.9; }
```

✅

```php
$this->placeOrder->execute(PlaceOrderCmd::fromRequest($request));
```

### Go

❌

```go
if req.Total > 1000 { req.Total *= 0.9 }
```

✅

```go
err := h.placeOrder.Execute(toCmd(req))
```
