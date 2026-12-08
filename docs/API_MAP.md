# BlackPearl API map

## Umumiy qoidalar

- Base URL: `http://<host>:8888/api`; route’lar `/v1/...` bilan davom etadi.
- Ushbu audit controller’larda jami 127 ta method-route handler’ni aniqladi.
- Swagger UI: `/api/docs`.
- Himoyalangan endpoint’lar: `Authorization: Bearer <accessToken>` va route’da ko‘rsatilgan `resource:action` permission. `401` token yo‘q/noto‘g‘ri, `403` permission yo‘q, `400` validation/business-rule, `404` topilmadi, `409` duplicate/conflict holatlarida kutiladi.
- Public deb faqat `POST /api/v1/users/sign-in` tasdiqlangan. Qolgan jadvaldagi endpoint’lar `Requires` permission bilan himoyalangan.
- POST odatda `201`; sign-in `200`; GET/PATCH/DELETE odatda `200`. Delete handler’lari ko‘pincha qiymat qaytarmaydi, shuning uchun response body yo‘q bo‘lishi mumkin.
- Success javoblari bir xil envelope emas: DTO, TypeORM entity yoki array bevosita JSON bo‘lib qaytadi. Entity relation’lari faqat aniq `relations` bilan so‘ralganda ichma-ich ko‘rinadi.
- Barcha body’lar global `ValidationPipe`dan o‘tadi: noma’lum field’lar rad etiladi. Body field’lar JSON turlarini saqlasin (`number`, `boolean` string emas). Path ID’lar integer bo‘lishi shart.
- Pagination/search/filter endpoint’lari yo‘q; yagona query parameter `GET /api/v1/word-lists?categoryId=<positive integer>`.

## Authentication va users

| Method va endpoint | Auth / permission | Request | Success response |
|---|---|---|---|
| `POST /api/v1/users/sign-in` | Public | `{ login: string, password: string }` | `200 { accessToken: string, permissions: string[] }`; noto‘g‘ri login/parol `401`. |
| `POST /api/v1/users/create` | `user:create` | `UserCreateDto`: `firstName`, `lastName`, `username`, `gender`, `birthDate`, `password`, `phoneNumber`; optional `profileImage` | `201 UserListDto`; duplicate username `409`. Bu public signup emas. |
| `GET /api/v1/users/get-all` | `user:get-all` | — | `UserListDto[]` |
| `GET /api/v1/users/get-by-id/:id` | `user:get-by-id` | `id` path | `UserListDto`; missing `404`. |
| `PATCH /api/v1/users/update/:id` | `user:update` | Partial `UserUpdateDto` (yuqoridagi profil field’lari va optional `password`) | `UserListDto`; missing `404`, duplicate username `409`. |
| `DELETE /api/v1/users/delete/:id` | `user:delete` | `id` path | User o‘chiriladi; success body yo‘q. |
| `POST /api/v1/users/assign-role/:id` | `user:assign-role` | `{ roleId: positive integer }` | `{ userId, roleId }`; missing `404`, takroriy assignment `409`. |
| `DELETE /api/v1/users/remove-role/:id/:roleId` | `user:remove-role` | `id`, `roleId` path | Assignment o‘chiriladi; yo‘q bo‘lsa `404`. |
| `GET /api/v1/users/get-roles/:id` | `user:get-by-id` | `id` path | UserRole qatorlari, har birida `role` relation; missing user `404`. |
| `GET /api/v1/users/get-permissions/:id` | `user:get-by-id` | `id` path | UserPermission qatorlari, har birida `permission` relation; missing user `404`. |
| `POST /api/v1/users/assign-permission/:id` | `user:assign-permission` | `{ permissionId: positive integer, isAllowed: boolean }` | `{ userId, permissionId, isAllowed }`; missing `404`. Bor override’ni yangilaydi. |
| `DELETE /api/v1/users/remove-permission/:id/:permissionId` | `user:remove-permission` | `id`, `permissionId` path | Override o‘chiriladi; yo‘q bo‘lsa `404`. |

`UserCreateDto` va `UserUpdateDto` validatsiyasi to‘liq aynan DTO’da belgilanadi. Create: first/last name max 32, username max 64, profile image max 256, password max 128, phone max 32, gender `male|female`, birthDate ISO date. Update DTO’sida ayrim max uzunliklar create/entity bilan mos emas; frontend server qaytargan validation xabariga tayyor bo‘lsin.

## Roles va permissions

| Method va endpoint | Auth / permission | Request | Success response |
|---|---|---|---|
| `POST /api/v1/roles/create` | `role:create` | `{ title: string (1–128), description?: string|null }` | `201 Role` (id, title, description); duplicate `409`. |
| `GET /api/v1/roles/get-all` | `role:get-all` | — | `RoleListDto[]` |
| `GET /api/v1/roles/get-by-id/:id` | `role:get-by-id` | `id` path | Role object; missing `404`. |
| `PATCH /api/v1/roles/update/:id` | `role:update` | Partial `{ title?, description? }` | Role object; missing `404`, duplicate `409`. |
| `DELETE /api/v1/roles/delete/:id` | `role:delete` | `id` path | Body yo‘q; ishlatilayotgan role `400`. |
| `GET /api/v1/roles/get-permissions/:id` | `role:get-by-id` | `id` path | RolePermission qatorlari, `permission` relation bilan. |
| `POST /api/v1/roles/assign-permission/:id` | `role:assign-permission` | `{ permissionId: positive integer }` | `201 { roleId, permissionId }`; missing `404`, takroriy `409`. |
| `DELETE /api/v1/roles/remove-permission/:id/:permissionId` | `role:remove-permission` | path IDs | Body yo‘q; assignment yo‘q bo‘lsa `404`. |
| `POST /api/v1/permissions/create` | `permission:create` | `{ resource: string (1–32), action: string (1–32), description?: string|null }` | `201 Permission`; duplicate resource/action `409`. |
| `GET /api/v1/permissions/get-all` | `permission:get-all` | — | `PermissionListDto[]` |
| `GET /api/v1/permissions/get-by-id/:id` | `permission:get-by-id` | `id` path | Permission object; missing `404`. |
| `PATCH /api/v1/permissions/update/:id` | `permission:update` | Partial `{ resource?, action?, description? }` | Permission object; missing `404`, duplicate `409`. |
| `DELETE /api/v1/permissions/delete/:id` | `permission:delete` | `id` path | Body yo‘q; ishlatilayotgan permission `400`. |

## Til va tilga bog‘liq metadata

Quyidagi har bir resurs uchun aynan shu CRUD yo‘llari mavjud. Barcha endpoint’lar protected; permission `:<action>` ko‘rinishida.

| Resurs | `POST` (body DTO → response) | `GET` list (response) | `GET` detail | `PATCH` detail (body → response) | `DELETE` detail |
|---|---|---|---|---|---|
| Languages | `/api/v1/languages`, `language:create`; `CreateLanguageDto` → entity | `/api/v1/languages`, `language:get-all` → entity[] | `/api/v1/languages/:id`, `language:get-by-id` | `/api/v1/languages/:id`, `language:update`; partial `CreateLanguageDto` → entity | `/api/v1/languages/:id`, `language:delete` |
| Parts of speech | `/api/v1/parts-of-speech`, `part-of-speech:create`; `CreatePartOfSpeechDto` → entity | `/api/v1/parts-of-speech`, `part-of-speech:get-all` → entity[] | `/api/v1/parts-of-speech/:id`, `part-of-speech:get-by-id` | `/api/v1/parts-of-speech/:id`, `part-of-speech:update`; partial DTO → entity | `/api/v1/parts-of-speech/:id`, `part-of-speech:delete` |
| Relation rules | `/api/v1/relation-rules`, `relation-rule:create`; `CreateRelationRuleDto` → entity | `/api/v1/relation-rules`, `relation-rule:get-all` → entity[] | `/api/v1/relation-rules/:id`, `relation-rule:get-by-id` | `/api/v1/relation-rules/:id`, `relation-rule:update`; partial DTO → entity | `/api/v1/relation-rules/:id`, `relation-rule:delete` |
| Pronunciation categories | `/api/v1/pronunciation-categories`, `pronunciation-category:create`; `CreatePronunciationCategoryDto` → entity | `/api/v1/pronunciation-categories`, `pronunciation-category:get-all` → entity[] | `/api/v1/pronunciation-categories/:id`, `pronunciation-category:get-by-id` | `/api/v1/pronunciation-categories/:id`, `pronunciation-category:update`; partial DTO → entity | `/api/v1/pronunciation-categories/:id`, `pronunciation-category:delete` |
| Property categories | `/api/v1/property-categories`, `property-category:create`; `CreatePropertyCategoryDto` → entity | `/api/v1/property-categories`, `property-category:get-all` → entity[] | `/api/v1/property-categories/:id`, `property-category:get-by-id` | `/api/v1/property-categories/:id`, `property-category:update`; partial DTO → entity | `/api/v1/property-categories/:id`, `property-category:delete` |
| Properties | `/api/v1/properties`, `property:create`; `CreatePropertyDto` → entity | `/api/v1/properties`, `property:get-all` → entity[] | `/api/v1/properties/:id`, `property:get-by-id` | `/api/v1/properties/:id`, `property:update`; partial DTO → entity | `/api/v1/properties/:id`, `property:delete` |
| Domains | `/api/v1/domains`, `domain:create`; `CreateDomainDto` → entity | `/api/v1/domains`, `domain:get-all` → entity[] | `/api/v1/domains/:id`, `domain:get-by-id` | `/api/v1/domains/:id`, `domain:update`; partial DTO → entity | `/api/v1/domains/:id`, `domain:delete` |

Detail GET’lar uchun yuqoridagi `/.../:id` route’larida `id` positive integer sifatida parse qilinadi; mavjud bo‘lmagan yozuv `404`. List’lar pagination’siz to‘liq array.

| Bog‘lanish endpoint’i | Auth / body yoki path | Response |
|---|---|---|
| `POST /api/v1/pos-property-categories` | `pos-property-category:create`; `{ partOfSpeechId, propertyCategoryId }` | 201 link entity |
| `GET /api/v1/pos-property-categories` | `pos-property-category:get-all` | link entity[] |
| `DELETE /api/v1/pos-property-categories/:partOfSpeechId/:propertyCategoryId` | `pos-property-category:delete` | Body yo‘q; link topilmasa `404` |

DTO body field’lari:

- `CreateLanguageDto`: `title`, `nativeTitle`, `shortCode`, optional `isRtl`.
- `CreatePartOfSpeechDto`: `languageId`, `title`, optional `shortTitle`, `description`, `position`.
- `CreateRelationRuleDto`: `languageId`, `sourcePartOfSpeechId`, `targetPartOfSpeechId`, `relationType`.
- `CreatePronunciationCategoryDto`: `languageId`, `title`, optional `description`, `position`.
- `CreatePropertyCategoryDto`: `languageId`, `title`, optional `description`, `isMutuallyExclusive`, `position`.
- `CreatePropertyDto`: `categoryId`, `value`, optional `description`, `position`.
- `CreateDomainDto`: `languageId`, optional/null `parentId`, `title`, optional `description`, `position`.
- `relationType`: `synonym`, `antonym`, `hypernym`, `hyponym`, `partMeronym`, `memberMeronym`, `substanceMeronym`, `partHolonym`, `memberHolonym`, `substanceHolonym`, `troponym`, `causeOf`, `entails`, `seeAlso`. Numeric IDs/position’lar positive integer.

## Dictionary va word content

Quyidagi resurslar bir xil CRUD yo‘l shakliga ega; har bir resurs uchun to‘liq URL’lar ustunda ko‘rsatilgan. Barcha endpoint’lar `resource:action` permission talab qiladi. POST body — ko‘rsatilgan Create DTO, PATCH body — uning `PartialType` varianti; create/update/get response — bevosita entity, list — entity array, delete — body yo‘q. Detail mavjud bo‘lmasa `404`; DB constraint’lar `400`/`409` bo‘lishi mumkin.

| Resurs | POST `:create` / GET list `:get-all` / GET detail `:get-by-id` / PATCH `:update` / DELETE `:delete` | Body DTO |
|---|---|---|
| Dictionaries | `/api/v1/dictionaries` / `/api/v1/dictionaries` / `/api/v1/dictionaries/:id` / `/api/v1/dictionaries/:id` / `/api/v1/dictionaries/:id` | `CreateDictionaryDto`: `title`, `sourceLanguageId`, `targetLanguageId`; optional `description`, `isActive` |
| Words | `/api/v1/words` / `/api/v1/words` / `/api/v1/words/:id` / `/api/v1/words/:id` / `/api/v1/words/:id` | `CreateWordDto`: `dictionaryId`, `partOfSpeechId`, `value` |
| Pronunciations | `/api/v1/pronunciations` / `/api/v1/pronunciations` / `/api/v1/pronunciations/:id` / `/api/v1/pronunciations/:id` / `/api/v1/pronunciations/:id` | `CreatePronunciationDto`: `wordId`, `categoryId`, `value`; optional `audio` |
| Meanings | `/api/v1/meanings` / `/api/v1/meanings` / `/api/v1/meanings/:id` / `/api/v1/meanings/:id` / `/api/v1/meanings/:id` | `CreateMeaningDto`: `wordId`, `value`; optional `shortValue`, `notes`, `cefrLevel`, `position` |
| Examples | `/api/v1/examples` / `/api/v1/examples` / `/api/v1/examples/:id` / `/api/v1/examples/:id` / `/api/v1/examples/:id` | `CreateExampleDto`: `meaningId`, `value`, `usage` |
| Translations | `/api/v1/translations` / `/api/v1/translations` / `/api/v1/translations/:id` / `/api/v1/translations/:id` / `/api/v1/translations/:id` | `CreateTranslationDto`: `dictionaryId`, `wordId`, `meaningId`, `value`; optional `notes`, `position` |
| Collocations | `/api/v1/collocations` / `/api/v1/collocations` / `/api/v1/collocations/:id` / `/api/v1/collocations/:id` / `/api/v1/collocations/:id` | `CreateCollocationDto`: `meaningId`, `value`; optional `notes`, `position` |

Har bir resurs qatoridagi besh route’ning permission tartibi: `POST` uchun `resource:create`, list `GET` uchun `resource:get-all`, detail `GET` uchun `resource:get-by-id`, `PATCH` uchun `resource:update`, `DELETE` uchun `resource:delete`. Masalan, `GET /api/v1/words` `word:get-all` talab qiladi. `cefrLevel`: `a1`, `a2`, `b1`, `b2`, `c1`, `c2`.

Meaning bog‘lanish endpoint’lari:

| Method va endpoint | Auth / request | Response |
|---|---|---|
| `POST /api/v1/meanings/:meaningId/domains` | `meaning-domain:create`; body `{ domainId }` | 201 link entity |
| `GET /api/v1/meaning-domains` | `meaning-domain:get-all` | link entity[] |
| `DELETE /api/v1/meanings/:meaningId/domains/:domainId` | `meaning-domain:delete` | Body yo‘q; link topilmasa `404` |
| `POST /api/v1/meanings/:meaningId/properties` | `meaning-property:create`; body `{ propertyId }` | 201 link entity |
| `GET /api/v1/meaning-properties` | `meaning-property:get-all` | link entity[] |
| `DELETE /api/v1/meanings/:meaningId/properties/:propertyId` | `meaning-property:delete` | Body yo‘q; link topilmasa `404` |
| `POST /api/v1/meanings/:meaningId/relations` | `meaning-relation:create`; body `{ targetMeaningId, relationType }` | 201 link entity; DB relation-rule/business validation `400` |
| `GET /api/v1/meaning-relations` | `meaning-relation:get-all` | link entity[] |
| `DELETE /api/v1/meanings/:meaningId/relations/:targetMeaningId/:relationType` | `meaning-relation:delete`; relation enum path | Body yo‘q; link topilmasa `404` |

## User vocabulary va learning

Barcha endpoint’lar bearer token va quyidagi permission’ni talab qiladi. Service current `request.user.id` bilan user-owned category/list/progress scope’ini tekshiradi.

| Method va endpoint | Permission | Request | Response |
|---|---|---|---|
| `GET /api/v1/learning/progress` | `learning-progress:get-all` | — | Joriy user’ning progress entity[] |
| `GET /api/v1/learning/progress/:wordId` | `learning-progress:get-by-id` | `wordId` path | Progress entity; topilmasa `404` |
| `POST /api/v1/learning/progress` | `learning-progress:create` | `{ wordId, status? }` | 201 progress; mavjud bo‘lsa upsert/update xulqi |
| `PATCH /api/v1/learning/progress/:wordId` | `learning-progress:update` | `{ status }` | Progress entity; yo‘q bo‘lsa `404` |
| `DELETE /api/v1/learning/progress/:wordId` | `learning-progress:delete` | `wordId` path | Body yo‘q; yo‘q bo‘lsa `404` |
| `POST /api/v1/word-list-categories` | `word-list-category:create` | `CreateWordListCategoryDto`: `dictionaryId`, `title`; optional/null `parentId`, `description`, `position` | 201 category entity |
| `GET /api/v1/word-list-categories` | `word-list-category:get-all` | — | Joriy user category[] |
| `GET /api/v1/word-list-categories/:id` | `word-list-category:get-by-id` | `id` path | Category; topilmasa `404` |
| `PATCH /api/v1/word-list-categories/:id` | `word-list-category:update` | Partial create DTO | Category entity |
| `DELETE /api/v1/word-list-categories/:id` | `word-list-category:delete` | `id` path | Body yo‘q |
| `POST /api/v1/word-lists` | `word-list:create` | `CreateWordListDto`: `categoryId`, `title`; optional `description`, `position` | 201 list entity |
| `GET /api/v1/word-lists` | `word-list:get-all` | Optional query `categoryId` positive integer | Joriy user list[] |
| `GET /api/v1/word-lists/:id` | `word-list:get-by-id` | `id` path | List entity va category relation |
| `PATCH /api/v1/word-lists/:id` | `word-list:update` | Partial create DTO | List entity |
| `DELETE /api/v1/word-lists/:id` | `word-list:delete` | `id` path | Body yo‘q |
| `POST /api/v1/word-lists/:id/items` | `word-list-item:create` | `{ wordId, position? }` | 201 item entity; word list dictionary’iga tegishli bo‘lishi shart |
| `GET /api/v1/word-lists/:id/items` | `word-list-item:get-all` | `id` path | Item[] (word relation avtomatik yuklanmaydi) |
| `GET /api/v1/word-lists/:id/items/:wordId` | `word-list-item:get-by-id` | path IDs | Item entity |
| `PATCH /api/v1/word-lists/:id/items/:wordId` | `word-list-item:update` | `{ position: positive integer }` | Item entity |
| `DELETE /api/v1/word-lists/:id/items/:wordId` | `word-list-item:delete` | path IDs | Body yo‘q |

`LearningStatus` enum: `new`, `learning`, `mastered`. List/category/item DTO’larida `position` positive integer. Kategoriya/list va progress response’lari entity’larning camelCase field’laridan iborat; created/updated timestamp’lar schema’da yo‘q.

## Frontend sahifalari bo‘yicha mavjud API qamrovi

| Sahifa | Hozir foydalanish mumkin bo‘lgan endpoint’lar | Cheklov / yo‘q endpoint |
|---|---|---|
| Sign In | `POST /api/v1/users/sign-in` | Refresh, logout/revoke va profile fetch yo‘q. |
| Create Account | Public endpoint yo‘q | `POST /api/v1/users/create` `user:create` talab qiladi; anonymous registration sifatida ishlatib bo‘lmaydi. |
| Password Recovery | Yo‘q | Recovery/request, token verification, reset/change API yo‘q. |
| Dictionary Search | `GET /api/v1/dictionaries`, `GET /api/v1/words` — ikkalasi ham permission bilan | Query search, dictionary selector/filter, pagination va anonymous read yo‘q. `GET /words` barcha so‘zlarni beradi. |
| Word Details | `GET /api/v1/words/:id`; alohida meanings, pronunciations, examples, translations, collocations, relations, domains/properties collection/detail API’lari | Word ID bo‘yicha child filter yoki composite detail API yo‘q; list’larni olib client-side bog‘lash mumkin emas, chunki filters yo‘q. |
| My Vocabulary | progress va category/list/item endpoint’lari (`/learning/progress`, `/word-list-categories`, `/word-lists`) | “barcha saqlangan so‘zlar” yoki count/stat summary endpoint’i yo‘q; so‘zlar item list response’ida relation sifatida kelmaydi. |
| Learning Progress | progress GET/POST/PATCH/DELETE | Dashboard summary, daily streak, review due, quiz/session endpoint’lari yo‘q. |
| Profile & Settings | Admin user GET/PATCH endpoint’lari bor | Oddiy current user uchun `/me`, self profile update, locale/preferences va password-change yo‘q. Admin endpoint’larni self-service sifatida ishlatmang. |
| Mobile Home | Mavjud list/progress API’larni qayta ishlatish mumkin | Dashboard aggregatsiyasi va public search yo‘q; client ko‘p va hajmi cheklanmagan collection so‘rovlariga tayanib qoladi. |

## Source of truth

Endpoint’lar controller decorator’lari va `@Requires` metadata’sidan, payload’lar DTO’lardan, response’lar controller/service return value’dan olingan: [auth controllers](../src/features/auth), [language controller](../src/features/language/language.controller.ts), [dictionary controller](../src/features/dictionary/dictionary.controller.ts), [learning controller](../src/features/learning/learning.controller.ts), [DTO’lar](../src/features).
