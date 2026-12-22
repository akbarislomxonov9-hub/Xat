# "Xat" loyihasini ishga tushirish bo‘yicha qadamma-qadam qo‘llanma

Bu qo‘llanma boshlovchilar uchun yozilgan: kodni GitHub’ga yuklash, Vercel’ga joylash, Supabase’ni ulash, domen qo‘shish va Telegram bot manzilini yangilash.

---

## 1. GitHub’ga yuklash

1. [github.com](https://github.com) saytida bepul hisob oching va **New repository** tugmasini bosing.
2. Repository nomini masalan `xat-app` deb kiriting (Private qilgan ma’qul) va **Create repository** bosing.
3. Kompyuterdagi loyiha papkasida terminal ochib quyidagi buyruqlarni ketma-ket bajaring:

```bash
git init
git add .
git commit -m "Xat v1"
git branch -M main
git remote add origin https://github.com/SIZNING_USERNAME/xat-app.git
git push -u origin main
```

> Muhim: `.env` yoki `.env.local` faylini **hech qachon** GitHub’ga yuklamang (`.gitignore` uni himoya qiladi).

---

## 2. Supabase ma’lumotlar bazasini sozlash

1. [supabase.com](https://supabase.com) saytida yangi loyiha yarating.
2. Chap menyudan **SQL Editor** bo‘limiga kiring va quyidagi SQL fayllarni navbat bilan ishga tushiring (**Run**):
   - `supabase/migrations/001_xat_schema.sql`
   - `supabase/migrations/002_part5_security_admin.sql`
   - `supabase/migrations/003_audio_voice.sql`
3. **Storage** bo‘limida `xat-images` nomli bucket yaratilganini tekshiring (fayl limiti 5 MB).
4. **Project Settings → API** bo‘limidan quyidagi 2 qiymatni nusxalab oling:
   - `Project URL` → `SUPABASE_URL`
   - `service_role` kaliti (**maxfiy!** faqat serverda) → `SUPABASE_SERVICE_ROLE_KEY`

---

## 3. Cloudflare Turnstile (spam himoyasi, ixtiyoriy lekin tavsiya etiladi)

1. [dash.cloudflare.com](https://dash.cloudflare.com) → **Turnstile** → **Add site**.
2. Domeningizni kiriting va 2 ta kalit oling:
   - **Site Key** → `VITE_TURNSTILE_SITE_KEY`
   - **Secret Key** → `TURNSTILE_SECRET_KEY` (faqat serverda!)

> Agar bu kalitlar hozircha kiritilmagan bo‘lsa, sayt lokal/test rejimida ishlayveradi, lekin ommaga chiqarishdan oldin qo‘shish tavsiya etiladi.

---

## 4. Vercel’ga joylash (Deploy)

1. [vercel.com](https://vercel.com) saytiga GitHub orqali kiring.
2. **Add New → Project** tugmasini bosib `xat-app` repository’sini tanlang.
3. **Environment Variables** bo‘limiga `.env.example` asosida quyidagilarni kiriting:

| O‘zgaruvchi | Qayerdan olinadi | Maxfiymi? |
|---|---|---|
| `SUPABASE_URL` | Supabase → API → Project URL | Ha (server) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → API → `service_role` | **Juda maxfiy!** |
| `SUPABASE_STORAGE_BUCKET` | `xat-images` | Yo‘q |
| `ADMIN_PASSWORD` | Kamida 12 belgili kuchli parol o‘zingiz o‘ylab toping | **Juda maxfiy!** |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile | **Juda maxfiy!** |
| `VITE_TURNSTILE_SITE_KEY` | Cloudflare Turnstile | Yo‘q (brauzer) |
| `APP_URL` | Saytingiz manzili (masalan `https://xat.uz`) | Yo‘q |

4. Build sozlamalarini tekshiring:
   - Build Command: `npm run build`
   - Start Command (Node server uchun): `npm start`
5. **Deploy** tugmasini bosing.

> Eslatma: loyihada `vercel.json` tayyor qo‘shilgan (`/x/...`, `/ready/...`, `/manage/...`, `/create/...` linklari Vercel’da 404 bermasdan ochiladi va `noindex` sarlavhalari qo‘llanadi). **Hikoyamni yuklash (1080×1920)** rasmi server bo‘lmasa ham brauzerda avtomatik yaratiladi. Ma’lumotlarni saqlash (`/api/*`) uchun Node server (Railway / Render / Cloud Run / VPS) yoki Vercel serverless handlerlar bilan `SUPABASE_URL` va `SUPABASE_SERVICE_ROLE_KEY` o‘zgaruvchilarini ulang.

---

## 5. Shaxsiy domenni ulash

1. Vercel (yoki xosting) loyihasida **Settings → Domains** bo‘limiga kiring.
2. Domeningizni kiriting (masalan `xat.uz`).
3. Domen sotib olgan saytingiz (DNS paneli) da ko‘rsatilgan `A` yoki `CNAME` yozuvlarini qo‘shing.
4. HTTPS (SSL) sertifikati avtomatik yoqilishini 5–15 daqiqa kuting.
5. So‘ngra `APP_URL` muhit o‘zgaruvchisini `https://xat.uz` ga yangilang va qayta deploy qiling.

---

## 6. Telegram Bot / Mini App manzilini yangilash

1. Telegram’da **@BotFather** botini oching.
2. `/mybots` buyrug‘ini yuboring va o‘z botingizni tanlang.
3. **Bot Settings → Menu Button → Configure menu button** (yoki `/setmenubutton`) ni tanlang.
4. Yangi HTTPS domen manzilingizni kiriting: `https://xat.uz`.
5. Agar Mini App yaratgan bo‘lsangiz: `/myapps` → ilovangiz → **Edit Web App URL** → `https://xat.uz`.
6. Telegram hikoyaga ulashish (`WebApp.shareToStory`) ishlashi uchun bot ichida HTTPS domeni bo‘lishi shart.

---

## 7. Ishga tushirgandan keyin tekshirish ro‘yxati

- [ ] Bosh sahifa `https://xat.uz` ochilmoqda va UZ / RU / EN til tugmasi ishlamoqda.
- [ ] Yangi xat yaratish, rasm yuklash (5 MB gacha), savol-test qo‘shish ishlayapti.
- [ ] `/ready/...` sahifasida QR kod va hikoya rasmi yuklanmoqda.
- [ ] `/x/...` sahifasida javob berish va **Shikoyat qilish** ishlayapti.
- [ ] `/admin` sahifasiga `ADMIN_PASSWORD` bilan kirib bo‘ladi; shikoyatsiz xatlar matni yashirin.
- [ ] `https://xat.uz/robots.txt` ochiladi va `/x/`, `/manage/`, `/ready/`, `/admin` yopilgan.
- [ ] `/privacy` va `/terms` sahifalari ochilmoqda.
