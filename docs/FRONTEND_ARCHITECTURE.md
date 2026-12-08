# BlackPearl frontend arxitektura tavsiyasi

## Maqsad va integratsiya chegarasi

Hozirgi repository faqat NestJS backend. Frontend’ni alohida `frontend/` package sifatida tashkil qilish tavsiya qilinadi; bu backend `package.json`, TypeScript build va deploy oqimlarini buzmaydi. Figma manbasi repository’da ko‘rinmadi, shuning uchun komponent o‘lchami, ranglar va yakuniy interaction’lar dizayn fayli bilan solishtirilishi kerak.

Backend API base: `/api`; endpoint prefix’i `/v1`; local backend port `8888`; Swagger `/api/docs`. Frontend `VITE_API_BASE_URL` bilan base URL’ni olsin; production’da frontend host ortidagi reverse proxy `/api`ni backend’ga yuborishi yoki aniq backend origin ishlatilishi mumkin. API CORS hozir `*`; production deployment oldidan origin allowlist backend tomonda muvofiqlashtirilsin.

## Tavsiya etiladigan stack

- **React + TypeScript + Vite**: mustaqil SPA; backend NestJS bo‘lgani uchun UI build/runtime’ini alohida saqlaydi.
- **React Router**: public va authenticated route/layout’lar.
- **TanStack Query**: backend state, cache, loading/error va mutation invalidation. Local form state’ni server state’dan ajratadi.
- **Typed fetch client** (yoki Axios): base URL, bearer header, abort signal va yagona error parser. Backend response’lari turli shape’da, shuning uchun barcha response’larni `data` envelope deb qabul qilmaslik.
- **React Hook Form + Zod**: client validation. Server DTO validatsiyasi yakuniy authority; UI schema backend DTO’lar bilan sync saqlansin.
- **i18next + react-i18next**: UI localization. `Language` API dictionary language catalog’ini model qiladi, UI tarjimalarini emas.
- **CSS Modules** (ya’ni Figma token’lariga mos plain CSS) yoki Tailwind: bitta usulni tanlab dizayn token’larini markaziy boshqarish; ikkisini parallel ishlatmaslik. Dastlab mavjud backend package’iga UI dependency qo‘shmaslik.
- **Testlar**: Vitest + Testing Library komponent/form; Playwright e2e (auth state, route guards, mobile layouts). O‘rnatish va repo’ga qo‘shish keyingi frontend implementation scope’ida.

## Tavsiya etilgan papka tuzilmasi

```text
frontend/
  src/
    app/
      router.tsx
      providers.tsx
      query-client.ts
    api/
      client.ts
      errors.ts
      auth.ts
      dictionary.ts
      learning.ts
      types/
    components/
      ui/
      layout/
      feedback/
    features/
      auth/
      dictionary/
      vocabulary/
      learning/
      profile/
    i18n/
      index.ts
      locales/
    pages/
    styles/
      tokens.css
      globals.css
    lib/
  public/
```

`features/` ichida API hook, UI, form schema va feature type’larini birga saqlash mumkin; `api/client.ts` esa auth header/error transport’ini markazlashtiradi. Backend DTO’larini avtomatik TypeScript import qilish hozircha mumkin emas; agar OpenAPI schema’dan type generation tanlansa, u `/api/docs`dan olinadigan schema bilan CI’da tekshirilsin va manual type’lar bilan ikki xil source of truth bo‘lib qolmasin.

## Routing va sahifa access

| Route tavsiyasi | Sahifa | Gate |
|---|---|---|
| `/sign-in` | Sign In | Public |
| `/create-account` | Create Account | Public; hozirgi API’da backend signup yo‘q, shuning uchun feature block |
| `/recover-password` | Password Recovery | Public; recovery API yo‘q |
| `/` | Mobile/Desktop Home | Authenticated home yoki Figma qaroriga ko‘ra public landing; backend summary API yo‘q |
| `/dictionary` | Dictionary Search | API qidiruv va public read qo‘shilmaguncha backend integration block |
| `/words/:wordId` | Word Details | Protected API’larni yig‘ish yoki composite endpoint talabi |
| `/my-vocabulary` | My Vocabulary | Authenticated; user lists/progress endpoint’lari bor |
| `/learning` | Learning Progress | Authenticated; mavjud basic status endpoint’lari |
| `/profile` | Profile & Settings | `/me`/self-service API talab qilinadi |

Page guard’ni faqat client UX sifatida ko‘ring; authorization backend `401/403` javobiga asoslanadi. Frontend API permission’larini nav/menu gating uchun ishlatsa ham, server permission’larini client-side check bilan almashtirmasligi kerak.

## API client va error handling

1. `baseURL = import.meta.env.VITE_API_BASE_URL`; request path’lariga `/api/v1` prefix’ini faqat bitta joyda qo‘shish.
2. JSON request’larda `Content-Type: application/json`; authenticated call’larda `Authorization: Bearer <token>`.
3. Response parsing endpoint type’iga ko‘ra bo‘lsin: arrays, entity objects, sign-in DTO va empty DELETE response’larini farqlash.
4. Bitta backend error parser `{ statusCode, message, error }` va `message: string[]` variantlarini UI notification/form error’lariga aylantirsin. Network/timeout va server error’larini validation error deb ko‘rsatmasin.
5. `401` sessionni expired deb belgilab sign-in’ga yo‘naltiradi; hozir refresh endpoint yo‘q. `403` permission denied UX’i; `404` empty/not-found; `409` duplicate/conflict form message.
6. User’s token ichidagi ID’ga qarab profile yaratmang. Frontend `id` yoki user data’ni token decode’dan UI uchun taxmin qilmasin; JWT verification server vazifasi va profile endpoint hozir yo‘q.
7. Query cancellation, search debounce (backend search API implement qilingandan keyin) va per-page result limit API paydo bo‘lgach qo‘shilsin.

## Authentication state

Sign-in’dan `{ accessToken, permissions }` olinadi. Token 3 soat yaroqli; refresh/logout/revoke endpoint yo‘q. Hozirgi backend bilan eng kichik xavf yuzasi — access token’ni memory’da saqlash va reload’dan keyin qayta login talab qilish. Agar sessionStorage/localStorage persistence mahsulot talabi bo‘lsa, XSS ta’sirini security qarori sifatida hujjatlashtirish kerak; browser storage’ni refresh-token yoki secure session cookie deb ko‘rsatmaslik.

Production uchun tavsiya qilinadigan backend bilan kelishilgan yo‘l: short-lived access token + rotate qilinadigan refresh token, HttpOnly/Secure/SameSite cookie, logout/revoke va CSRF/CORS siyosati. Bu mavjud endpoint emas, alohida backend scope.

Permission array formatidagi `"resource:action"` qiymatlarini UI elementlarini ko‘rsatish uchun ishlatish mumkin. Menu state token session’i bilan birga saqlansin, lekin API call har doim server authorization’iga tayanadi.

## Form validation

- Create Account UI’da name, username, password, gender, birth date va phone so‘ralishi kerak bo‘ladi — ammo public endpoint hali mavjud emas.
- Sign-in `login` field’i backend’dagi `username`ga map qilinadi; label “Login/username” bo‘lsin, email deb taxmin qilinmasin.
- Server enum: gender `male|female`; CEFR `a1`–`c2`; learning status `new|learning|mastered`.
- Client field length’larini DTO/entity bilan muvofiqlashtiring; audit’da firstName/username limit nomuvofiqligi bor, buni frontend boshlashdan oldin backend jamoasi bilan kelishish.
- Har bir submit paytida pending/disabled state va server validation array’larini field/form level’da ko‘rsatish.
- Parol qoidalari backend’da minimum 1/max 128 bilan cheklangan; frontend’da kuchliroq password UX berish mumkin, ammo backend policy bilan mos kelishini talab qiling.

## Multilingual UI

UI locale’ni i18next resource bundle orqali boshqaring (masalan, `uz`, `en`, kerak bo‘lsa keyinchalik `ru`); user preference saqlash endpoint’i yo‘qligi sabab boshlang‘ich locale browser/user setting’dan olinadi va local preference sifatida saqlanadi. Matnlarni komponent ichiga qattiq yozmang. Locale switcher UI language’ni o‘zgartirsin; dictionary source/target language selector esa `/languages` backend katalogi bilan boshqa tushuncha sifatida ishlasin. `isRtl` qo‘llab-quvvatlansa `dir` document/layout darajasida belgilanadi.

## Glassmorphism design system va responsive

- Figma’dan color/type/spacing/radius/elevation token’larini olib CSS custom properties’ga ko‘chiring; audit bosqichida aniq rang yoki Figma qiymati topilmadi.
- Glass surface’lar uchun yarim shaffof background, border, yumshoq shadow va me’yoriy backdrop blur; matn contrast’ini WCAG AA maqsadida alohida tekshiring.
- Blur/transparency ishlamaydigan yoki `prefers-reduced-transparency`/reduced motion muhitida opaque fallback qo‘shing. Blur’ni katta scrollable region’larning har biriga qo‘llab mobil GPU’ni ortiqcha yuklamang.
- Focus ring, klaviatura navigatsiyasi, semantic form labels, modal focus management va screen-reader status’lari glass overlay’dan qat’i nazar saqlansin.
- Breakpoint’lar Figma frame’lardan chiqarilsin; mobile-first layout, touch target min 44px, dictionary search/filter drawer, bottom navigation yoki compact nav variantlarini Figma bilan tasdiqlang.
- Loading/skeleton, empty state, API error, no-permission state va offline/network error har bir list/detail page’da dizayn qilinsin.

## Frontend boshlashdan oldingi backend contract qarorlari

1. Public registration qoidalari va user create endpoint’i.
2. `/auth/me` yoki `/users/me`, self-service profile update va password change.
3. Password recovery, logout/revocation, refresh-token/session strategiyasi.
4. Dictionary public read/search: `q`, dictionary/language filter, pagination, sorting; `GET /words/:id` uchun meanings/examples/pronunciations/translations/relations’ni birlashtiruvchi response.
5. My vocabulary endpoint’i: category/list/item va progress summary; list item API’da word detail payload qaytarish yoki bulk detail endpoint’i.
6. UI locale/preferences backend’da saqlanishi kerakmi yoki faqat client-local qoladimi.
7. Production CORS allowlist, error schema, status code va API versioning siyosati.

Bu bo‘shliqlar hozircha frontend tomonidan yashirin mock yoki “mavjuddek” endpoint bilan yopilmasin; API contract tasdiqlangach implementation boshlansin.
