# Frontend ishlab chiqish uchun task backlog

Bu backlog auditdan keyingi rejalashtirish hujjati. Hozircha frontend kodi yoki package’lar yaratilmagan; backend implementatsiyasi ham audit doirasidan tashqarida. Backend endpoint’lari mavjud deb taxmin qilingan joylar alohida ko‘rsatilgan.

## 0. Contract va design gate

- [ ] Figma link/access, target viewport’lar, brand token’lar va user flows’ni tasdiqlash. Repository’da Figma fayli topilmadi.
- [ ] Backend jamoasi bilan signup, `/me`, profile update, password recovery, refresh/logout, dictionary search/detail va vocabulary summary contract’larini kelishish.
- [ ] Error response, pagination format, anonymous vs authenticated dictionary reads, locale preference persistence’ni kelishish.
- [ ] Birinchi admin user bootstrap usulini va development/test data seed jarayonini hujjatlashtirish.

**Dependency:** UI sahifalarining real API integration’i 0-bosqichdagi backend contract’lariga bog‘liq. Sign In’dan boshqa authenticated sahifalarni test qilish uchun RBAC seed va test user kerak.

## 1. Frontend app foundation

- [ ] Backend’dan alohida `frontend/` package tashkil qilish; React + TypeScript + Vite bootstrap.
- [ ] Lint, typecheck, unit/e2e runner va CI command’lari.
- [ ] Env config (`VITE_API_BASE_URL`), app provider, router, query client, global error boundary.
- [ ] Figma design token’lari, base typography, color, spacing, focus/contrast, responsive breakpoints.
- [ ] UI shell, navigation, loading/empty/error/not-found states.

**Dependency:** Task 0’da Figma va repository/package boundary kelishiladi.

## 2. API client va session

- [ ] Typed `fetch` client; URL prefix, JSON, abort signal, bearer header.
- [ ] API error parser: Nest string/array message format, 401/403/404/409 va network errors.
- [ ] Sign-in mutation: `login/password` yuborib `{accessToken, permissions}`ni qabul qilish.
- [ ] Session expiry va reload behavior’ni token persistence qaroriga muvofiq implement qilish; refresh endpoint yo‘q ekanini UI’da hisobga olish.
- [ ] Permission-based navigation affordance, server-side authorization’ni yagona security control deb saqlash.

**Mavjud API:** `POST /api/v1/users/sign-in`. Refresh, logout, current user/profile API yo‘q.

## 3. UI i18n va design system

- [ ] i18next setup, default locale, locale switcher va translation-key lint/coverage.
- [ ] UI locale va dictionary language selector’ni ajratish.
- [ ] Glass surfaces, cards, buttons, form controls, dialog, toast, tabs, responsive navigation komponentlari.
- [ ] Reduced transparency/motion fallback, keyboard, screen reader, contrast va touch-target audit.

**Dependency:** Figma token’lari va locale ro‘yxati Task 0’da tasdiqlanadi.

## 4. Authentication/profile

- [ ] Sign In form + pending/error/invalid credentials flow (`POST /api/v1/users/sign-in`).
- [ ] Create Account UI va validation. **Blocked:** anonymous signup endpoint yo‘q; `POST /api/v1/users/create` `user:create` permission talab qiladi.
- [ ] Password Recovery/Reset. **Blocked:** endpoint’lar yo‘q.
- [ ] Profile & Settings. **Blocked:** `/me`, self-service profile, preferences va password-change endpoint’lari yo‘q.
- [ ] Admin user/role screens keyin alohida scope; admin CRUD’ni self-service profile o‘rnida ishlatmaslik.

## 5. Dictionary discovery va word detail

- [ ] Dictionary/language selection uchun til va dictionary katalogini ko‘rsatish.
- [ ] Search input, debounce, no-results, loading, pagination/filter state.
- [ ] Word Details view: pronunciation/audio, meanings, CEFR, examples, translations, collocations, domains, properties, relations.
- [ ] API schema/typed types va component fixtures.

**Blocked:** hozirgi `GET /words` qidiruv parametri olmaydi, pagination/filter yo‘q; `GET /words/:id` faqat word entity qaytaradi. Child resource’larda word/meaning filter yo‘q; detail view uchun backend composite endpoint yoki query contract talab qilinadi. API mavjud emas deb faraz qilib mock endpointga ulanmang.

## 6. My Vocabulary va Learning

- [ ] User category/list CRUD, list selection, add/remove word, reorder.
- [ ] Progress status actions: `new`, `learning`, `mastered`.
- [ ] Progress dashboard, summary empty state, loading/error.
- [ ] Bulk/query response’larda word detail’ni ko‘rsatish va client cache invalidation.

**Mavjud API:** category/list/item va word progress CRUD. **Yetishmaydi:** vocabulary summary, due review, streak/statistics va word item detail aggregation. Existing `GET /word-lists/:id/items` item link’larini beradi, `word` relation default load qilinmaydi.

## 7. Mobile Home va responsive polishing

- [ ] Mobile Home information hierarchy’ni Figma bilan moslash.
- [ ] Search quick action, recent words, vocabulary/progress summary — summary API tayyor bo‘lmasa real data boundary’ni ko‘rsatish.
- [ ] Breakpoint layout, touch interactions, responsive dialogs/navigation.
- [ ] Slow network, offline/error recovery va accessibility e2e tekshiruvi.

**Dependency:** Dictionary discovery, My Vocabulary va Learning API contract’lari.

## 8. Verification/release gate

- [ ] OpenAPI response types va frontend API types’ni taqqoslash.
- [ ] Unit/component tests; API contract tests; Playwright sign-in, permission denied, responsive routes.
- [ ] Keyboard/accessibility, reduced motion/transparency, mobile performance va browser compatibility.
- [ ] Production base URL, HTTPS, CORS allowlist, token persistence, CSP va source-map policy’ni security review’dan o‘tkazish.
- [ ] Backend’da migration/seed/test data bo‘yicha release runbook tayyorlash.

## Tavsiya etilgan ketma-ketlik

`0 Contract/design gate` → `1 Foundation` → parallel `2 API/session` va `3 Design/i18n` → `4 Auth` → `5 Dictionary` va `6 Vocabulary/Learning` → `7 Mobile polish` → `8 Release verification`.

Backend’dagi auth/profile va dictionary endpoint bo‘shliqlari hal qilinmaguncha tegishli UI task’lar mock’langan demo sifatida aniq belgilanmasdan production-ready deb qabul qilinmasin.
