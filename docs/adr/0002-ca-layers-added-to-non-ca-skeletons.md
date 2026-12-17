# Clean Architecture layers added beside non-CA Skeletons

The `node-bono` and `laravel` Skeletons have no domain or application layer: logic lives in bundles or controllers over Active Record models (`node-norm` schemas, `App\Models\Resources`). New business logic from a Ticket (a `BR-NNN` beyond CRUD and field validation) still goes into domain and application layers added to the App (`domain/`, `application/`, `infrastructure/` at the node-bono root; `app/Domain/`, `app/Application/`, `app/Infrastructure/` in laravel), and the handler or controller only calls the use case. Plain CRUD keeps the Skeleton generator (`sagara-new-bundle`, `sagara-new-resource`) and its output counts as compliant. Only the diff is judged: untouched existing code is never forced into the layers, but new logic added to an existing file is.

## Considered Options

- **Strict CA everywhere**: rejected; it fights the Skeleton generators and doubles every model, CRUD included.
- **Skeleton wins fully, CA only in go-bono**: rejected; business rules would stay untestable without MySQL in node-bono, whose MySQL tests skip themselves.

## Consequences

- One App holds two styles: Skeleton-style CRUD beside layered business logic. A reader seeing both should not "fix" either into the other.
- Each business action costs about three extra files (entity, use case, repository).
- `go-bono` already follows module-first CA (`internal/modules/<m>/{domain,application,adapters}`), so its own layout applies unchanged.
