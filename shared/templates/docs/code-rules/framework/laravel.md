# CR-016 — Laravel: Request dan Eloquent tidak masuk domain

## Aturan

Controller menerima `FormRequest`, memanggil use case dengan data biasa, dan mengembalikan `JsonResource`. Layer `Domain` dan `Application` tidak memakai `Illuminate\Http`, facade, helper `request()`, atau model Eloquent. Model Eloquent hanya di `Infrastructure`, di balik interface repository.

## Alasan

Domain yang bergantung ke Eloquent atau Request tidak bisa diuji tanpa database dan framework.

## Severity

FAIL

## Cara Cek

Cari `Illuminate\`, `request()` dan `Eloquent` di `app/Domain` dan `app/Application`. Satu temuan = FAIL.

## Contoh

### PHP

❌

```php
public function execute(Request $request): void
```

✅

```php
public function execute(PlaceOrderInput $input): void
```
