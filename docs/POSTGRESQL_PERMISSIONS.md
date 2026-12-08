# PostgreSQL login permissions

## Tekshiruv natijasi

Tekshiruv sanasi: 2026-12-07.

`DATABASE_URL` qiymati chiqarilmadi va hujjatga yozilmadi. Shu konfiguratsiya orqali PostgreSQL’ga read-only diagnostika ulanishi ochildi:

- Effective database role (`current_user`): `shamsiddin`
- Joriy schema: `public`
- Search path: `pg_catalog`, `public`
- `public` schema uchun `USAGE`: bor
- Quyidagi jadvallar `public` schema’da mavjud:
  - `users`
  - `roles`
  - `permissions`
  - `user_roles`
  - `user_permissions`
  - `role_permissions`

`role_permissions` dastlabki ro‘yxatda bo‘lmasa ham, sign-in’dagi role-permission query shu bog‘lovchi jadval orqali ishlaydi.

| Jadval | Table `SELECT` | Table `UPDATE` | Login ishlatishi |
|---|---:|---:|---|
| `public.users` | Yo‘q | Yo‘q | User va password hash o‘qiladi. |
| `public.roles` | Yo‘q | Yo‘q | Join uchun `id` ishlatiladi. |
| `public.permissions` | Yo‘q | Yo‘q | Permission entity’lari o‘qiladi. |
| `public.user_roles` | Yo‘q | Yo‘q | Join uchun `user_id`, `role_id` ishlatiladi. |
| `public.user_permissions` | Yo‘q | Yo‘q | User permission override’lari va `is_allowed` o‘qiladi. |
| `public.role_permissions` | Yo‘q | Yo‘q | Join uchun `role_id`, `permission_id` ishlatiladi. |

Tekshirilgan ustunlarda column-level `SELECT` ham mavjud emas. `public.users.password` uchun column-level `UPDATE` ham yo‘q. Schema `USAGE` huquqi bor, shuning uchun alohida schema GRANT kerak emas.

## Kod bilan bog‘liqlik

- [TypeORM konfiguratsiyasi](../src/core/configs/typeorm.config.ts) `DATABASE_URL`dan foydalanadi; [AppModule](../src/app.module.ts) `ConfigModule`ni global sozlaydi.
- [Sign-in DTO va controller](../src/features/auth/user/user.public.controller.ts) `POST /api/v1/users/sign-in` uchun `login` va `password` qabul qiladi. `signIn()` ichidagi `User.findOneBy({ username: payload.login })` avval `users` jadvalidan o‘qiydi.
- [User entity](../src/features/auth/entities/user.entity.ts) dagi `password` property’si `public.users.password` ustunida saqlanadi.
- Controller `isHashedPassword()` tekshiruvidan keyin eski, hash qilinmagan parol bo‘lsa, uni `hashPassword()` bilan yangilab `User.save(user)` qiladi. Legacy parolni yangilash uchun butun jadvalga emas, faqat `password` ustuniga `UPDATE` kerak.
- Keyingi `Permission.find()` va `UserPermission.find()` so‘rovlari role, permission va override jadvallarini o‘qiydi. Shu sababli `role_permissions` ham grant ro‘yxatiga kiritildi.

## Tavsiya etiladigan minimal GRANT’lar

Quyidagi SQL tayyorlandi, **bajarilmadi**. U login uchun kerakli o‘qish huquqlarini va legacy password upgrade yo‘li uchun faqat `password` ustunidagi `UPDATE`ni beradi. Boshqa yozish huquqlari, role yaratish, schema o‘zgartirish yoki superuser huquqi berilmaydi.

```sql
-- Login foydalanuvchi va permission entity’larini to‘liq o‘qiydi.
GRANT SELECT ON TABLE
  public.users,
  public.permissions,
  public.user_permissions
TO shamsiddin;

-- Relation filtrlari uchun faqat kerakli join ustunlari.
GRANT SELECT (id)
  ON TABLE public.roles
  TO shamsiddin;

GRANT SELECT (user_id, role_id)
  ON TABLE public.user_roles
  TO shamsiddin;

GRANT SELECT (role_id, permission_id)
  ON TABLE public.role_permissions
  TO shamsiddin;

-- Eski, hash qilinmagan parolni login vaqtida yangilash uchun.
GRANT UPDATE (password)
  ON TABLE public.users
  TO shamsiddin;
```

`users` va `permissions` uchun table-level `SELECT` joriy TypeORM so‘rovlariga mos: controller entity’larni ustunlar proeksiyasisiz oladi. `user_permissions` entity’sidagi barcha ustunlar login’da ishlatiladi. Role va bog‘lovchi jadvallarda esa faqat relation/join uchun kerakli ustunlarga ruxsat beriladi.

## Kim bajarishi kerak

GRANT’larni ayni PostgreSQL database’dagi tegishli jadvallar egasi yoki `GRANT OPTION` huquqiga ega database administrator bajarishi kerak. Amaldagi application role’da kerakli huquqlar yo‘q; shu sabab SQL’ni `shamsiddin` role’i bilan bajarish tavsiya qilinmaydi. Superuser shart emas.

## Bajarilgandan keyingi tekshiruv

Administrator quyidagi read-only query bilan kutilgan huquqlarni tasdiqlashi mumkin:

```sql
SELECT
  has_table_privilege('shamsiddin', 'public.users', 'SELECT') AS users_select,
  has_table_privilege('shamsiddin', 'public.permissions', 'SELECT') AS permissions_select,
  has_table_privilege('shamsiddin', 'public.user_permissions', 'SELECT') AS user_permissions_select,
  has_column_privilege('shamsiddin', 'public.roles', 'id', 'SELECT') AS roles_id_select,
  has_column_privilege('shamsiddin', 'public.user_roles', 'user_id', 'SELECT') AS user_roles_user_id_select,
  has_column_privilege('shamsiddin', 'public.user_roles', 'role_id', 'SELECT') AS user_roles_role_id_select,
  has_column_privilege('shamsiddin', 'public.role_permissions', 'role_id', 'SELECT') AS role_permissions_role_id_select,
  has_column_privilege('shamsiddin', 'public.role_permissions', 'permission_id', 'SELECT') AS role_permissions_permission_id_select,
  has_column_privilege('shamsiddin', 'public.users', 'password', 'UPDATE') AS users_password_update;
```
