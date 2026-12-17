# CR-008 — Domain dan application punya unit test

## Aturan

Domain dan application punya unit test. Mock hanya di port.

## Alasan

Inti bisnis harus terbukti benar tanpa infrastruktur; mock di tempat lain menyembunyikan bug.

## Severity

FAIL

## Cara Cek

Setiap use case dan entity yang berubah punya test. Mock selain di port = FAIL.

## Contoh

### Node

❌

```node
jest.mock("../domain/money");
```

✅

```node
const repo = { save: jest.fn() } satisfies OrderRepo;
```

### PHP

❌

```php
$money = Mockery::mock(Money::class);
```

✅

```php
$repo = Mockery::mock(OrderRepo::class);
```

### Go

❌

```go
money := &FakeMoney{}
```

✅

```go
repo := &fakeOrderRepo{}
```
