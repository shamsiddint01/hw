# BlackPearl backend auditi

## Qamrov va usul

Audit mavjud repository, NestJS controller/DTO/service kodlari, TypeORM entity’lari va initial PostgreSQL migration’iga asoslangan. Backend kodiga tegilmadi. `.env` faylining qiymatlari o‘qilmadi va bu hujjatlarga ko‘chirilmagan. Repository ichida `docs/` yoki Figma fayllari avvaldan topilmadi; dizayn havolasi berilmagan.

## Repository va arxitektura

- Backend: NestJS, TypeScript (NodeNext, strict), PostgreSQL va TypeORM.
- Paket skriptlari: `start:dev`, `build`, `db:migrate`, `seed:rbac`, `test`, `test:e2e`, `lint`. Bu repository hozircha frontend package’ini yoki frontend source’ini o‘z ichiga olmaydi.
- `src/main.ts`: global prefix `api`, CORS `origin: '*'`, global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`), port `8888`, bind `0.0.0.0`; Swagger `/api/docs`.
- `src/app.module.ts`: ConfigModule global; TypeORM, JWT va 30 daqiqalik cache; global `AuthenticationGuard` va `AuthorizationGuard`.
- `src/features/auth`: users, roles, permissions va RBAC.
- `src/features/language`: tillar va lug‘at metadata’si.
- `src/features/dictionary`: dictionary kontenti va uning bog‘lanishlari.
- `src/features/learning`: shaxsiy ro‘yxatlar va o‘rganish holati.
- `src/core`: config, guard, decorator, enum, DB xatolarini xaritalash va normalizatsiya.
- `src/database`: migration va migration runner.
- `*.spec.ts`: guard/config/controller/password uchun unit testlar mavjud; to‘liq HTTP e2e qamrovi ushbu auditda tekshirilmagan.

Asosiy manbalar: [main.ts](../src/main.ts), [app.module.ts](../src/app.module.ts), [package.json](../package.json), [typeorm.config.ts](../src/core/configs/typeorm.config.ts), [swagger.config.ts](../src/core/configs/swagger.config.ts).

## Environment va runtime

`.env.example` quyidagi kalit nomlarini ko‘rsatadi: `NODE_ENV`, `DATABASE_URL`, `JWT_SECRET`, `TYPEORM_SYNCHRONIZE`. Ularning haqiqiy qiymatlari bu auditda ishlatilmagan. TypeORM `DATABASE_URL` talab qiladi; synchronize faqat production bo‘lmaganda va `TYPEORM_SYNCHRONIZE=true` bo‘lganda yoqiladi. Entity/migration glob’lari `dist/` ichiga qaraydi, shuning uchun migration ishga tushirishdan oldin build qilinadi (`db:migrate` skripti shunday qiladi).

RBAC seed scripti `Administrator` roli va kerakli permission’larni yaratadi. `ADMIN_USERNAME` berilsa, u mavjud user’ga administrator rolini biriktiradi; user’ni o‘zi yaratmaydi. Demak, yangi muhitda birinchi admin user’ni bootstrap qilish uchun alohida, xavfsiz provisioning yo‘li kerak. Seed manbasi: [seed.ts](../src/features/auth/seed.ts).

## Backend va database modeli

Initial migration’da 28 ta jadval to‘rtta guruhda tashkil qilingan:

1. **Auth/RBAC (6):** `users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `user_permissions`. User’da username, ism-familiya, profile image URL, gender, tug‘ilgan sana, password hash va telefon bor. Role-permission/user-role ko‘prik jadvallari composite primary key ishlatadi; user permission override’i `is_allowed` bilan grant yoki deny’ni ifodalaydi.
2. **Til metadata’si (8):** `languages`, `parts_of_speech`, `relation_rules`, `pronunciation_categories`, `property_categories`, `properties`, `pos_property_categories`, `domains`. Til `short_code` va `is_rtl`ni saqlaydi; domain ierarxik, grammatika/metadata tilga bog‘langan.
3. **Dictionary kontenti (10):** `dictionaries`, `words`, `pronunciations`, `meanings`, `examples`, `translations`, `collocations`, `meaning_domains`, `meaning_properties`, `meaning_relations`. Word dictionary va part-of-speech’ga, meaning esa word’ga tegishli. Translation dictionary/word/meaning’ni bog‘laydi. Meaning relation’lar thesaurus enum’idan foydalanadi; CEFR `a1`–`c2`.
4. **Learning (4):** `user_word_progress`, `word_list_categories`, `word_lists`, `word_list_items`. Progress user+word bo‘yicha composite key; ro‘yxatlar user’ga tegishli category ichida saqlanadi.

Enum’lar: gender `male|female`; learning status `new|learning|mastered`; thesaurus relation’lar migration’da berilgan; CEFR `a1|a2|b1|b2|c1|c2`. So‘z va ayrim matnlar uchun NFKC, trim, whitespace collapse va lowercase normalizatsiyasi mavjud.

Migration DB trigger/check’lari orqali til mosligi, relation qoidalari, category/dictionary mosligi, self-reference/cycle, mutually exclusive property’lar va word/list counter’larini tekshiradi yoki yangilaydi. Initial migration `down()` ataylab xato chiqaradi: uni avtomatik rollback qilib bo‘lmaydi va qaytarish data’ni yo‘qotishi mumkin. Entity/migration manbalari: [entities](../src/features), [initial migration](../src/database/migrations/InitialBlackPearlSchema20261206153000.ts), [enums.ts](../src/core/database/enums.ts), [normalize-value.ts](../src/core/database/normalize-value.ts).

## Authentication va authorization

- `POST /api/v1/users/sign-in` login sifatida `username` qabul qiladi va `{ accessToken, permissions }` qaytaradi. Token payload’i `{ id }`, amal qilish muddati 3 soat.
- Qolgan endpointlar global guard’lar orqali ishlaydi. `@Requires("resource:action")` permission’ni talab qiladi; permission’lar role’dan olinib, user-level override’lar bilan qo‘shiladi/olib tashlanadi. Natija `permissions:<userId>` cache key’da saqlanadi.
- Parollar yangi user’da scrypt bilan hash qilinadi va tekshirish constant-time. Eski, hash bo‘lmagan parollar login paytida qabul qilinib, muvaffaqiyatli login’dan keyin hash qilinadi; bu migration davri uchun backward compatibility.
- Sign-in endpoint’i yagona ko‘rilgan unauthenticated route. Public signup, refresh, logout/token revoke, password reset/change, email/telefon tasdiqlash va `me` endpoint’i yo‘q.
- `POST /api/v1/users/create` mavjud, lekin `user:create` permission talab qiladi; anonymous account creation emas.
- Admin user update DTO’si password’ni ham yangilay oladi. Self-service profil endpoint’i yo‘qligi sabab frontend bu API’ni oddiy user profile form’i uchun xavfsiz deb qabul qilmasin.
- Role va user permission o‘zgarishlarida permission cache invalidatsiyasi bor. JWT user ID’ni beradi, lekin role/permission token ichida emas; server permission’larni DB/cache’dan tekshiradi.

Guard’lar va password manbalari: [authentication.guard.ts](../src/core/guards/authentication.guard.ts), [authorization.guard.ts](../src/core/guards/authorization.guard.ts), [requires.decorator.ts](../src/core/decorators/requires.decorator.ts), [password.ts](../src/features/auth/user/password.ts), [jwt.config.ts](../src/core/configs/jwt.config.ts).

## Modul holati

“Tayyor” — asosiy CRUD/flow API mavjud degani; “qisman” — ayrim funksiyalar bor, ammo frontend sahifasi uchun kerak bo‘ladigan asosiy use case yoki qulay endpoint yetishmaydi. Bu belgilash API mavjudligini bildiradi, production-ready yoki to‘liq e2e tekshirilganini emas.

| Modul | Holat | Mavjud backend |
|---|---|---|
| Authentication | Qisman | Sign-in va access JWT. Register (public), logout, refresh, recovery yo‘q. |
| Users / profile | Qisman | Permission bilan admin CRUD va role/permission boshqaruvi. `me` va self-service profile yo‘q. |
| Roles | Tayyor | Role CRUD, permission biriktirish/olib tashlash, user role assignment yo‘llari. |
| Permissions | Tayyor | Permission CRUD, user/role bog‘lanishlari va override. |
| Languages | Tayyor | Language, POS, relation rule, pronunciation/property category, property, domain va POS/category link CRUD. |
| Dictionaries | Qisman | CRUD bor; public/browsable catalog, dictionary search va list filtering yo‘q. |
| Words | Qisman | CRUD va normalized value bor; qidiruv, pagination va detail aggregation yo‘q. |
| Pronunciations | Qisman | CRUD, audio maydoni optional string; audio upload/media servisi yo‘q. |
| Meanings | Qisman | CRUD va relation API’lari bor; so‘z bo‘yicha grouped detail endpoint/filter yo‘q. |
| Examples | Tayyor | Meaning’ga tegishli CRUD. |
| Translations | Qisman | CRUD; dictionary/word bo‘yicha query/filter endpoint yo‘q. |
| Collocations | Tayyor | Meaning’ga tegishli CRUD. |
| Domains | Tayyor | Hierarchical CRUD va DB cycle guard. |
| Word relations | Qisman | Meaning relations create/list-all/delete; per-word/meaning query va detail assembly yo‘q. |
| User vocabulary | Qisman | Progress hamda user-owned categories/lists orqali bilvosita model qilingan; “saved words”/vocabulary summary API yo‘q. |
| Word lists | Tayyor | Category/list/item CRUD, user ownership va dictionary consistency tekshiruvi bor. |
| Learning progress | Qisman | Status bo‘yicha save/read/update/delete bor; progress summary, streak, review schedule yoki quiz/session API yo‘q. |

## Response, validation va xavflar

- Muvaffaqiyatli javoblar ko‘pincha bevosita entity object yoki array; umumiy `{data, meta}` envelope yo‘q. Sign-in alohida `{accessToken, permissions}` qaytaradi. User CRUD `UserListDto` orqali parolni yashiradi, lekin shaxsiy ma’lumotlarni (tug‘ilgan sana, telefon) qaytaradi.
- Nest standart error response’i ishlatiladi; odatda `{ statusCode, message, error }`. Validation’da `message` array bo‘lishi mumkin. DB helper ayrim constraint kodlarini 409 yoki 400’ga map qiladi; mapping qilinmagan DB xatolari server xatosi bo‘lib qolishi mumkin.
- Global body validation unknown property’larni rad etadi. Path ID’lar `ParseIntPipe`; ko‘p query DTO yo‘q. Ochiq query imkoniyati faqat `word-lists?categoryId=...`.
- Hech bir list endpoint’ida pagination yo‘q. `find()` butun jadvalni qaytaradi; search, sort va ko‘p filtering yo‘q. Katta dataset va mobil tajriba uchun bu bevosita cheklov.
- CORS barcha origin’larga ochiq (`*`). Production’da aniq allowlist va deployment proxy/TLS siyosati talab qilinadi.
- Ko‘rilgan backend setup’da sign-in yoki boshqa endpoint’lar uchun rate limit/throttling ko‘rinmadi; brute-force himoyasi deploy qatlamida tekshirilsin yoki backend’da alohida qo‘shilsin.
- JWT 3 soatlik bearer token; refresh/revocation yo‘q. XSS yuzasi va logout semantikasi frontend saqlash strategiyasiga ta’sir qiladi.
- `user:create` public emas, birinchi admin’ni seed scripti o‘zi yaratmaydi: fresh install bootstrap bo‘shlig‘i.
- Sign-in response’da token va permission’lar bor, ammo profile fetch endpoint’i yo‘q. Client token payload’idan user detail’ni ishonchli tarzda ololmaydi.
- `UserUpdateDto.firstName` limiti create DTO/entity bilan nomuvofiq (update 64, create/entity 32); `UserUpdateDto.username` 32, create/entity 64. `Role/Permission` va turli DTO’larda ayrim `MaxLength` tekshiruvlari yo‘q yoki entity limitiga mos emas; DB xatosi 400/409 bo‘lishi mumkin.
- Dictionary resource’larining GET list/detail’lari oddiy entity qaytaradi; relation’lar default yuklanmaydi. Frontend Word Details uchun ko‘p so‘rov yoki client-side “barcha ma’lumotni olib filterlash”ga majbur bo‘lishi mumkin.
- API’dagi `Languages` dictionary kontentining tillari; UI tarjimalari yoki UI locale endpoint’i emas. Frontend i18n mustaqil bo‘lishi kerak.
- `down()` initial migration’ni qaytara olmaydi. Migration rollback uchun backup/recovery rejasi zarur.

## Frontend integratsiya uchun xulosa

Frontendni auth, learning collections va read UX jihatidan hozirgi API chegaralariga moslab rejalash mumkin, lekin barcha foydalanuvchi oqimlari to‘liq ta’minlanmagan. Sign In mavjud; Create Account, Password Recovery, Dictionary Search, aggregatsiyalangan Word Details va Profile/Settings uchun backend contract yoki aniq vaqtinchalik UX qarori kerak. Tafsilotlar [API_MAP.md](./API_MAP.md), tavsiya [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md) va bajarish bosqichlari [FRONTEND_TASKS.md](./FRONTEND_TASKS.md)da.
