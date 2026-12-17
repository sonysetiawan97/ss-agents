# CR-007 — Entity dan value object menjaga invarian

## Aturan

Entity dan value object menolak keadaan tidak sah di konstruktor atau method-nya. Setiap `BR-NNN` ditegakkan di domain.

## Alasan

Aturan yang hanya ditegakkan di luar domain bisa dilewati oleh jalur lain.

## Severity

FAIL

## Cara Cek

Untuk tiap `BR-NNN` di Tiket, cari penegakannya di domain. Tidak ada = FAIL.

## Contoh

### Node

❌

```node
class Order { total = 0 }  // total negatif lolos
```

✅

```node
class Money { constructor(readonly v: number) { if (v < 0) throw new NegativeMoney(); } }
```

### PHP

❌

```php
final class Money { public function __construct(public int $v) {} }
```

✅

```php
final class Money { public function __construct(public readonly int $v) { if ($v < 0) throw new NegativeMoney(); } }
```

### Go

❌

```go
type Money struct{ V int }
```

✅

```go
func NewMoney(v int) (Money, error) { if v < 0 { return Money{}, ErrNegativeMoney }; return Money{v}, nil }
```
