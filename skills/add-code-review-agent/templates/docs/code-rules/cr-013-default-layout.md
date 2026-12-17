# CR-013 — Tata letak default

## Aturan

Folder dikelompokkan per aggregate di dalam tiap layer. Node: `src/{domain,application,infrastructure,presentation}`. Laravel: `app/Domain`, `app/Application`, `app/Infrastructure`; presentation di `app/Http` dan `routes/api.php`. Go: `internal/{domain,application,infrastructure,presentation/http}`, dirangkai di `cmd/<app>/main.go`. Tim boleh mengubah aturan ini. Tata letak Skeleton menggantikannya.

## Alasan

Tata letak yang sama membuat agent dan reviewer menemukan layer dari path file.

## Severity

WARN

## Cara Cek

Periksa path file baru terhadap tata letak. File di luar layer = WARN.

## Contoh

### Node

❌

```node
src/order-service.ts
```

✅

```node
src/application/order/place-order.ts
```

### PHP

❌

```php
app/Services/OrderService.php
```

✅

```php
app/Application/Order/PlaceOrder.php
```

### Go

❌

```go
pkg/order/service.go
```

✅

```go
internal/application/order/place_order.go
```
