# CR-003 — Application hanya memakai anotasi DI

## Aturan

Layer application boleh memakai anotasi DI (`@Injectable`, `#[Inject]`) dan tidak boleh memakai hal lain dari framework.

## Alasan

Anotasi DI tidak mengubah logika; hal lain dari framework membocorkan teknologi ke use case.

## Severity

FAIL

## Cara Cek

Periksa import di layer application. Selain anotasi DI, import framework = FAIL.

## Contoh

### Node

❌

```node
import { Request } from "express";
```

✅

```node
@Injectable()
export class PlaceOrder {}
```

### PHP

❌

```php
use Illuminate\Http\Request;
```

✅

```php
use Hyperf\Di\Annotation\Inject;
final class PlaceOrder { #[Inject] private OrderRepo $repo; }
```

### Go

❌

```go
import "net/http"
```

✅

```go
type PlaceOrder struct{ repo OrderRepo }
```
