# CR-004 — Satu use case satu aksi

## Aturan

Setiap aksi bisnis punya satu kelas use case dengan satu method publik.

## Alasan

Use case kecil mudah diuji dan diberi nama; kelas servis serba-guna tumbuh tanpa batas.

## Severity

FAIL

## Cara Cek

Hitung method publik tiap use case. Lebih dari satu = FAIL.

## Contoh

### Node

❌

```node
class OrderService { place() {} cancel() {} }
```

✅

```node
class PlaceOrder { execute(cmd: PlaceOrderCmd) {} }
```

### PHP

❌

```php
final class OrderService { function place() {} function cancel() {} }
```

✅

```php
final class PlaceOrder { public function execute(PlaceOrderCmd $cmd): void {} }
```

### Go

❌

```go
type OrderService struct{}
func (s OrderService) Place() {}
func (s OrderService) Cancel() {}
```

✅

```go
type PlaceOrder struct{}
func (u PlaceOrder) Execute(cmd PlaceOrderCmd) error { return nil }
```
