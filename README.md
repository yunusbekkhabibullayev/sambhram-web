# Sambhram Universiteti sayti

Sambhram Universiteti (Jizzax) rasmiy sayti. Sayt uch tilda ishlaydi: o'zbek (asosiy), ingliz va rus. Kontentni universitet xodimlari admin paneldan boshqaradi.

**Texnologiyalar:**
- Next.js 16 (App Router)
- Payload CMS 3
- PostgreSQL 17
- Tailwind CSS 4
- next-intl

Dizayn ma'lumotnomasi `docs/design/` papkasida turadi.

## Tuzilma

```
src/
  app/(frontend)/[locale]/   sayt sahifalari (13 ta marshrut)
  app/(frontend)/actions.ts  ariza va murojaat formalari (server action)
  app/(payload)/             admin panel va API
  collections/  globals/     CMS sxemasi
  components/                UI komponentlar (client/ — brauzerda ishlaydiganlar)
  i18n/  messages/           interfeys tarjimalari (uz/en/ru)
  lib/                       CMS, sana, SEO va rate-limit yordamchilari
  migrations/                production uchun baza migratsiyalari
  seed/                      boshlang'ich kontent
tests/  int/ (vitest)  e2e/ (Playwright)
deploy/nginx/  scripts/backup.sh  docker-compose.prod.yml  Dockerfile
```

## Kompyuterda ishga tushirish

Kerakli dasturlar: Node 24, npm va Docker Desktop.

```bash
cp .env.example .env          # PAYLOAD_SECRET ni to'ldiring (fayl ichidagi buyruq bilan)
npm install
npm run db:up                 # PostgreSQL, 5435-port
npm run seed                  # namuna kontent (qayta ishga tushirsa takrorlamaydi)
npm run dev                   # http://localhost:3000
```

- **Birinchi admin:** `http://localhost:3000/admin` sahifasini oching va email hamda parol kiriting. Birinchi yaratilgan foydalanuvchi avtomatik `admin` rolini oladi.
- **Seed'ni boshidan:** `npm run seed -- --fresh` buyrug'i namuna kontentni o'chirib, qaytadan yozadi.
- **Real kontent:** `npm run seed` dan keyin `npm run seed:real` ishga tushiring.
  - sambhram.uz'dan olingan matnlarni (`src/seed/data/*.json`) yozadi: 54 ta yangilik, rahbariyat, hamkorlar, yo'nalishlar, aloqa va sahifa matnlari.
  - Rasmlar va memorandum PDF'larini birinchi marta sambhram.uz'dan `seed-data/sambhram/` papkasiga yuklab oladi. Bu papka git'ga qo'shilmaydi. Keyingi ishga tushirishlarda fayllar qayta yuklanmaydi.
  - Yangiliklar, rahbariyat, hamkorlar va ilm-fan tadbirlarini o'chirib, qaytadan yozadi. Admin panelda bu bo'limlarga qo'lda kiritilgan o'zgarishlar yo'qoladi, shuning uchun skriptni faqat boshlang'ich to'ldirish uchun ishlating.

## Admin panel va rollar

| Rol | Nima qila oladi |
|---|---|
| `admin` | Hammasi, jumladan foydalanuvchilar, ariza va murojaatlarni o'chirish |
| `editor` | Yangiliklar, hujjatlar, sahifa matnlari, media |
| `admissions` | Kelgan arizalar va murojaatlarni ko'rish, holatini o'zgartirish |

- Ariza va murojaatlarni faqat sayt formalari yaratadi. Ommaviy API orqali ularni yaratib ham, o'qib ham bo'lmaydi.
- `[...]` belgisi bilan qolgan joylar haqiqiy ma'lumot kiritilishini kutyapti. Ularni admin paneldan to'ldiring.
- Sayt **uz** tilidagi matnni asos qilib oladi. Inglizcha yoki ruscha tarjima kiritilmagan maydonda o'zbekcha matn ko'rinadi. Tarjimani admin panelning yuqori qismidagi til tanlagichi orqali kiriting.
- Kontent saqlanganda tegishli sahifalar avtomatik yangilanadi (ISR).
- Ijtimoiy tarmoqlar, HEMIS va boshqa havolalar "Sayt sozlamalari" bo'limida kiritilmaguncha saytda ko'rinmaydi.

## Testlar

```bash
npm run test:int     # unit testlar (vitest)
npm run test:e2e     # brauzer testlari
```

- **Unit testlar** bazasiz ishlaydi.
- **Brauzer testlari** (Playwright) uchun ishlab turgan baza va `npm run seed` kerak.
  - Ular kompyuterdagi Microsoft Edge'ni ishlatadi. Chrome bilan ishga tushirish uchun `PW_CHANNEL=chrome` qo'shing.
  - Qamrovi: barcha sahifalar 3 tilda, til almashtirgich, filtrlar, FAQ, qidiruv, formalar tekshiruvi, mobil menyu va 390/768/1024/1440 px kengliklar.

## Serverga joylash (O'zbekistondagi server)

1. Serverga Docker o'rnating va repozitoriyni, masalan `/opt/sambhram-web` papkasiga, ko'chiring.
2. `.env.production` faylini yarating:
   ```
   POSTGRES_USER=sambhram
   POSTGRES_PASSWORD=<kuchli parol>
   POSTGRES_DB=sambhram
   PAYLOAD_SECRET=<64 belgili tasodifiy qator>
   NEXT_PUBLIC_SERVER_URL=https://sambhram.uz
   ```
3. SSL sertifikatini (masalan certbot bilan olingan) `deploy/certs/fullchain.pem` va `deploy/certs/privkey.pem` fayllariga joylang.
4. Ishga tushiring:
   ```bash
   docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
   ```
   - Birinchi ishga tushishda `src/migrations` dagi migratsiyalar bazani avtomatik yaratadi.
   - Keyin `https://sambhram.uz/admin` sahifasida birinchi admin foydalanuvchini yarating.
5. **Zaxira nusxa.** `scripts/backup.sh` skripti baza va yuklangan fayllarni `backups/` papkasiga saqlaydi va 14 kundan eski nusxalarni o'chiradi. Uni cron'ga qo'shing:
   ```
   0 3 * * * cd /opt/sambhram-web && ./scripts/backup.sh >> backups/backup.log 2>&1
   ```
   Zaxiradan tiklash buyrug'i skriptning oxirida yozilgan.

### Sxemani o'zgartirganda

Collection yoki global maydonlari o'zgarsa, deploy'dan oldin yangi migratsiya yarating:

```bash
npx payload migrate:create <nomi>
```

Dev rejimda baza sxemasi avtomatik moslashadi. Production'da esa faqat migratsiya orqali o'zgaradi.

## Xavfsizlik eslatmalari

- `.env` va `.env.production` repozitoriyga qo'shilmaydi. Ularda sirli kalitlar saqlanadi.
- **Formalar himoyasi:**
  - zod tekshiruvi;
  - yashirin "honeypot" maydoni;
  - bitta IP'dan 10 daqiqada 5 tadan ko'p so'rov qabul qilinmaydi;
  - IP manzil bazada faqat xesh ko'rinishida saqlanadi.
- **Rate-limit chegarasi.** Rate-limit server xotirasida ishlaydi, ya'ni bitta app nusxasi uchun mo'ljallangan. Bir nechta nusxa ishga tushirilsa, Redis kerak bo'ladi.
- **nginx.** U `X-Forwarded-For` sarlavhasini o'zi qo'yadi. Shu sababli rate-limit haqiqiy IP bo'yicha ishlaydi.
