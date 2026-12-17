# CR-002 — Domain bebas framework

## Aturan

File di layer domain tidak meng-import framework, ORM atau HTTP.

## Alasan

Domain adalah inti bisnis; ketergantungan pada framework mengikatnya ke satu teknologi.

## Severity

FAIL

## Cara Cek

Periksa import di layer domain. Paket framework, ORM atau HTTP = FAIL.

## Contoh

### Node

❌

```node
import { Entity, Column } from "typeorm";
```

✅

```node
export class Order { constructor(readonly id: string) {} }
```

### PHP

❌

```php
use Illuminate\Database\Eloquent\Model;
class Order extends Model {}
```

✅

```php
final class Order { public function __construct(public readonly string $id) {} }
```

### Go

❌

```go
import "github.com/gin-gonic/gin"
```

✅

```go
type Order struct{ ID string }
```
