# CR-015 — Gin: gin.Context berhenti di presentation

## Aturan

Tipe `*gin.Context` hanya dipakai di handler di `presentation/http`. Handler mengikat input ke struct, memanggil use case dengan `c.Request.Context()` dan data biasa, lalu menulis respons.

## Alasan

Use case yang menerima `*gin.Context` terikat ke Gin dan tidak bisa diuji tanpa router.

## Severity

FAIL

## Cara Cek

Cari import `github.com/gin-gonic/gin` di `internal/domain` dan `internal/application`, dan parameter `*gin.Context` di luar `presentation/http`. Satu temuan = FAIL.

## Contoh

### Go

❌

```go
func (u *PlaceOrder) Execute(c *gin.Context) error
```

✅

```go
func (u *PlaceOrder) Execute(ctx context.Context, in PlaceOrderInput) error
```
