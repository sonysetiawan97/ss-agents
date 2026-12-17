# CR-001 — Arah dependensi

## Aturan

Presentation bergantung ke application, application ke domain. Infrastructure mengimplementasikan interface milik domain atau application. Tidak ada import berarah sebaliknya.

## Alasan

Arah dependensi yang terbalik membuat domain tidak bisa diuji dan tidak bisa dipakai ulang tanpa infrastruktur.

## Severity

FAIL

## Cara Cek

Cari import di `domain/` yang menunjuk ke `application/`, `infrastructure/` atau `presentation/`, dan import di `application/` ke `infrastructure/` atau `presentation/`. Satu temuan = FAIL.

## Contoh

### Node

❌

```node
import { PgOrderRepo } from "../infrastructure/pg-order-repo";
```

✅

```node
import type { OrderRepo } from "../domain/order-repo";
```

### PHP

❌

```php
use App\Infrastructure\PgOrderRepo;
```

✅

```php
use App\Domain\Order\OrderRepo;
```

### Go

❌

```go
import "app/internal/infrastructure/pg"
```

✅

```go
import "app/internal/domain/order"
```
