# Prioritas aturan

## Urutan

Saat aturan bertentangan, yang di kiri menang: arah dependensi CA inti (CR-001) > aturan Skeleton (`skeleton/<skeleton>.md`) > aturan framework (`framework/<framework>.md`).

Tata letak Skeleton menggantikan tata letak default (CR-013).

## Skeleton `node-bono` dan `laravel` (ADR-0002)

Skeleton ini tidak punya layer domain dan application. Logika bisnis baru (`BR-NNN` di luar CRUD dan validasi field) masuk ke layer domain, application dan infrastructure yang ditambahkan ke App: `domain/`, `application/`, `infrastructure/` di root node-bono; `app/Domain/`, `app/Application/`, `app/Infrastructure/` di laravel. Handler atau controller hanya memanggil use case.

CRUD biasa tetap memakai generator Skeleton dan hasilnya dianggap patuh. Hanya diff yang dinilai: kode lama yang tidak disentuh tidak dipaksa masuk layer, tetapi logika baru di file lama harus pindah ke layer. Jangan "memperbaiki" salah satu gaya menjadi gaya lain.
