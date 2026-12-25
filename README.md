# Globify Education: фронтенд

React 19, Vite, React Router, Tailwind CSS 4, Framer Motion, React Hook Form, TanStack Query, Axios, i18next, three.js.

## Запуск

Нужен Node.js 22.12 или новее.

```bash
npm install
cp .env.example .env
npm run dev        # http://localhost:5173
```

| Команда | Что делает |
| --- | --- |
| `npm run build` | Сборка, пререндеринг страниц, `sitemap.xml` и `robots.txt` в `dist` |
| `npm run preview` | Просмотр готовой сборки |
| `npm run lint` | Проверка кода |
| `npm test` | Тесты маски телефона, квиза и калькулятора |
| `npm run assets:images -- <папка> [подпапка]` | Фото → AVIF/WebP в `public/images` |
| `npm run assets:globe` | Пересоздать маску стран, границы и картинку глобуса |

## Переменные окружения

- `VITE_API_URL`: адрес бэкенда без `/api`. Если пусто, работают mock-данные.
- `VITE_SITE_URL`: адрес сайта для canonical, Open Graph и sitemap.

Значения подставляются при сборке. Если `VITE_API_URL` задан, API должен быть доступен во время `npm run build`: страницы пререндерятся с его данными. После изменения контента сборку нужно повторить, чтобы обновился HTML для поисковиков; посетители получают свежие данные сразу.

Формат API описан в `backend/README.md` (в этот репозиторий не входит), примеры ответов лежат в `src/mocks`.

## Проверка формы на mock-данных

Любой правильный номер даёт успех, номер `+996 555 000 000` имитирует ошибку сервера.

## Что заменить перед запуском

- `src/config/site.js`: телефон, WhatsApp, почта, Instagram, координаты карты.
- `src/i18n/*.json`: адрес (`footer.address`), часы работы, текст политики (сейчас черновик, нужен юрист).
- `src/components/ui/Logo.jsx`, `public/favicon.svg`, `public/og.jpg`: официальный логотип.
- `src/mocks`: менторы, отзывы и цены услуг вымышлены и помечены «Пример»; цены, сроки и визы по странам ориентировочные.
- Кыргызский перевод: вычитка носителем языка.

## Структура

```
src/api         клиент Axios и запросы TanStack Query
src/mocks       mock-данные и адаптер с теми же адресами, что у API
src/pages       страницы
src/components  блоки; home/ для главной, globe/ для 3D, ui/ общие
src/i18n        тексты RU и KG (код языка ky)
src/lib         маска телефона, квиз, калькулятор, SEO
scripts         пререндеринг и подготовка изображений
```

Новая страна появляется в списках сама из API. Для глобуса, фильтра менторов и квиза её нужно добавить в `src/config/site.js`, `src/i18n`, `src/lib/quiz.js` и положить флаг в `src/assets/flags`.

## Vercel

1. Add New → Project → импортировать этот репозиторий. Настройки сборки уже заданы в `vercel.json`.
2. В Environment Variables при необходимости указать `VITE_API_URL` (адрес бэкенда) и `VITE_SITE_URL` (свой домен). Без них сайт работает на mock-данных и берёт домен проекта Vercel.
3. Deploy. После изменения переменных нужен Redeploy.

## GitHub Pages

Сайт: https://dantikal.github.io/globify/. Каждый push в `main` публикует его через `.github/workflows/pages.yml`. Один раз нужно включить: Settings → Pages → Source → GitHub Actions. Подпапку задаёт переменная сборки `BASE_PATH=/globify/`.

## Другой хостинг

Страницы лежат как `dist/countries.html`, `dist/countries/italy.html`. Сервер должен открывать их без `.html` и отдавать `404.html` для остальных адресов. Nginx:

```nginx
root /var/www/globify/dist;
error_page 404 /404.html;
location / { try_files $uri $uri.html =404; }
location = / { try_files /index.html =404; }
location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
```

Фото городов и студентов: Unsplash.
