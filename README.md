# 💈 Western Barber Shop — Полная документация

> Premium barbershop website for Phnom Penh, Cambodia.
> Стек: Next.js 14 · TypeScript · Tailwind CSS · React DatePicker

---

## 📁 Структура проекта

```
western-barber/
├── public/
│   └── images/
│       ├── barbers/         ← фото барберов
│       └── gallery/         ← фото галереи
├── src/
│   ├── app/                 ← страницы Next.js (App Router)
│   │   ├── page.tsx         ← главная
│   │   ├── services/        ← услуги
│   │   ├── barbers/         ← команда
│   │   ├── gallery/         ← галерея
│   │   ├── booking/         ← онлайн-бронирование
│   │   ├── contacts/        ← контакты
│   │   └── api/
│   │       └── booking/
│   │           └── calendar/ ← Google Calendar API
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   └── sections/
│   │       ├── HeroSection.tsx
│   │       ├── ServicesPreview.tsx
│   │       ├── BarbersPreview.tsx
│   │       ├── GalleryPreview.tsx
│   │       └── CTASection.tsx
│   ├── data/
│   │   ├── services.ts      ← ВСЕ УСЛУГИ И ЦЕНЫ ЗДЕСЬ ✏️
│   │   ├── barbers.ts       ← ВСЕ БАРБЕРЫ ЗДЕСЬ ✏️
│   │   └── booking.ts       ← настройки бронирования
│   ├── hooks/
│   │   └── useBooking.ts    ← логика бронирования
│   ├── i18n/
│   │   ├── index.tsx        ← провайдер переводов
│   │   └── locales/
│   │       ├── en.json      ← английский
│   │       ├── ru.json      ← русский
│   │       ├── km.json      ← кхмерский
│   │       └── zh.json      ← китайский
│   └── styles/
│       └── globals.css      ← глобальные стили
├── .env.example             ← шаблон переменных окружения
├── next.config.js
├── tailwind.config.ts
└── package.json
```

---

## 🚀 Запуск локально

### 1. Установка зависимостей

```bash
cd western-barber
npm install
```

### 2. Настройка окружения

```bash
cp .env.example .env.local
# Откройте .env.local и заполните нужные значения
```

### 3. Запуск в режиме разработки

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000)

### 4. Продакшн-сборка

```bash
npm run build
npm start
```

---

## ✏️ Как редактировать контент

### Изменить цены и услуги

Откройте `src/data/services.ts`:

```typescript
{
  id: "mens-haircut",
  price: 8,          // ← ЦЕНА В USD
  duration: 30,      // ← ДЛИТЕЛЬНОСТЬ В МИНУТАХ
  popular: true,     // ← ПОКАЗЫВАТЬ ЗНАЧОК "ПОПУЛЯРНОЕ"
}
```

Описания хранятся в переводах: `src/i18n/locales/en.json` → ключ `services.mens_haircut.description`

### Добавить нового барбера

1. Добавьте фото в `public/images/barbers/`
2. В `src/data/barbers.ts` добавьте объект:

```typescript
{
  id: "new-barber",
  name: "Name Surname",
  role: "Barber",
  bioKey: "barbers.new.bio",
  specialties: ["Fades", "Beards"],
  image: "/images/barbers/new-barber.jpg",
  experience: 3,
  available: true,
}
```

3. Добавьте перевод биографии в `src/i18n/locales/en.json`:
```json
"barbers": {
  "new": { "bio": "Bio text here..." }
}
```

### Добавить новый язык

1. Создайте файл `src/i18n/locales/de.json` (пример для немецкого)
2. Скопируйте содержимое `en.json` и переведите все строки
3. В `src/i18n/index.tsx` добавьте:

```typescript
import de from "./locales/de.json";

export type Locale = "en" | "ru" | "km" | "zh" | "de";

export const LOCALES = [
  ...
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
];

const translations = { en, ru, km, zh, de };
```

### Изменить контакты

Откройте `src/data/booking.ts` → `SHOP_CONFIG`:

```typescript
export const SHOP_CONFIG = {
  phone: "+855 12 345 678",    // ← ваш телефон
  whatsapp: "+85512345678",    // ← WhatsApp (с кодом страны)
  address: "Street 240...",    // ← адрес
  instagram: "your_instagram", // ← Instagram handle
};
```

---

## 📅 Google Calendar — Настройка

1. Перейдите на [Google Cloud Console](https://console.cloud.google.com)
2. Создайте проект → включите **Google Calendar API**
3. Перейдите в **IAM & Admin** → **Service Accounts** → создайте аккаунт
4. Создайте JSON-ключ, скачайте файл
5. Откройте [Google Calendar](https://calendar.google.com) → создайте новый calendar
6. В настройках calendar → **Share with specific people** → добавьте email сервисного аккаунта с правами **Make changes to events**
7. Скопируйте Calendar ID из настроек calendar
8. В `.env.local`:

```env
GOOGLE_CALENDAR_ID=xxxxxxxxxx@group.calendar.google.com
GOOGLE_SERVICE_ACCOUNT_EMAIL=western-barber@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY_HERE\n-----END PRIVATE KEY-----"
```

После настройки все онлайн-брони будут автоматически появляться в calendar. Вы также сможете добавлять события вручную для телефонных и walk-in бронирований.

---

## 🌐 Деплой на Vercel (рекомендуется)

### Автоматический деплой

1. Зарегистрируйтесь на [vercel.com](https://vercel.com)
2. Подключите GitHub-репозиторий
3. Vercel автоматически определит Next.js

### Переменные окружения на Vercel

В дашборде Vercel → **Settings** → **Environment Variables** добавьте все переменные из `.env.example`.

### Деплой через CLI

```bash
npm i -g vercel
vercel --prod
```

---

## 🌐 Альтернативный деплой: Netlify

```bash
npm run build
# Папка для деплоя: .next
# Команда сборки: npm run build
```

---

## 🎨 Дизайн-токены

Основная палитра определена в CSS-переменных (`globals.css`):

| Переменная     | Цвет    | Назначение         |
|---------------|---------|-------------------|
| `--charcoal`  | #1a1a1a | Основной фон       |
| `--brass`     | #c9963a | Акцентный (золото) |
| `--cream`     | #f5f0e8 | Основной текст     |
| `--burgundy`  | #8b1a2a | Дополнительный акцент |

Шрифты (Google Fonts):
- **Playfair Display** — заголовки (serif)
- **Oswald** — навигация, кнопки (sans)
- **Lato** — тело (sans)

---

## 📱 WhatsApp

Кнопка WhatsApp работает из коробки. Настройте номер в:
- `src/data/booking.ts` → `SHOP_CONFIG.whatsapp`

Формат: `+85512345678` (с кодом страны, без пробелов и скобок)

---

## ⚡ Производительность

- Изображения оптимизированы через `next/image` (автоматический WebP)
- Шрифты загружаются через Google Fonts с `display=swap`
- Статические страницы (ISR-ready)

---

## 🆘 Частые проблемы

**Ошибка при запуске `npm install`:**
```bash
node --version  # нужен Node.js 18+
```

**Страница не открывается на порту 3000:**
```bash
npm run dev -- --port 3001
```

**Google Calendar не синхронизируется:**
- Проверьте переменные в `.env.local`
- Убедитесь, что сервисный аккаунт добавлен в calendar с правами
- Бронирование продолжит работать локально даже без Calendar

---

## 📞 Поддержка

При вопросах по настройке обратитесь к документации:
- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Google Calendar API](https://developers.google.com/calendar)
