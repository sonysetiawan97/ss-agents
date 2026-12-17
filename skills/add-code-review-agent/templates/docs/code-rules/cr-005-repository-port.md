# CR-005 — Repository: interface di domain, implementasi di infrastructure

## Aturan

Interface repository ada di layer domain. Implementasinya ada di layer infrastructure.

## Alasan

Domain menentukan kebutuhannya; infrastruktur bisa diganti tanpa menyentuh domain.

## Severity

FAIL

## Cara Cek

Cari kelas repository konkret di domain, atau interface repository di infrastructure. Satu temuan = FAIL.

## Contoh

### Node

❌

```node
domain/pg-order-repo.ts: class PgOrderRepo { query(sql: string) {} }
```

✅

```node
domain/order-repo.ts: interface OrderRepo { save(o: Order): Promise<void> }
```

### PHP

❌

```php
Domain\Order\EloquentOrderRepo
```

✅

```php
Domain\Order\OrderRepo (interface)
Infrastructure\Order\EloquentOrderRepo (implementasi)
```

### Go

❌

```go
internal/domain/order/pg_repo.go: type PgRepo struct{ db *sql.DB }
```

✅

```go
internal/domain/order/repo.go: type Repo interface{ Save(o Order) error }
internal/infrastructure/order/pg_repo.go: type PgRepo struct{ db *sql.DB }
```
