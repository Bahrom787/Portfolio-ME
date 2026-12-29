# Публикация сайта

Сайт собирается в статические файлы (`out/`). Серверные функции Next.js не используются, поэтому подойдёт любой статический хостинг. Ниже — два проверенных варианта.

Перед публикацией:

```bash
npm run check        # типы, линтер, тесты, сборка
npm run test:e2e     # сквозные проверки в Chrome
```

## Переменные окружения

Полный список с пояснениями — в `.env.example`. Локально значения кладутся в `.env.local` (файл не попадает в git).

| Переменная | Когда нужна |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Всегда в production: адрес сайта без слэша в конце. Используется в canonical, sitemap, Open Graph |
| `NEXT_PUBLIC_BASE_PATH` | Только если сайт лежит в подпапке (GitHub Pages без своего домена): `/Portfolio-ME` |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | Чтобы включить контактную форму |
| `NEXT_PUBLIC_CONTACT_ACCESS_KEY` | Только для Web3Forms |
| `GITHUB_TOKEN` | Необязательно, только при сборке: повышает лимит GitHub API для `npm run github:sync` |

Всё с префиксом `NEXT_PUBLIC_` видно в коде сайта. Секретов там быть не должно.

## Вариант 1. Vercel

1. На [vercel.com](https://vercel.com) нажмите **Add New → Project** и выберите репозиторий `Portfolio-ME`.
2. Framework Preset определится как Next.js. Команду сборки и папку менять не нужно.
3. В **Settings → Environment Variables** добавьте `NEXT_PUBLIC_SITE_URL` (адрес сайта) и, при желании, переменные формы. `NEXT_PUBLIC_BASE_PATH` не задавайте.
4. Нажмите **Deploy**.

Если `NEXT_PUBLIC_SITE_URL` не задан, при сборке на Vercel используется основной адрес проекта (`VERCEL_PROJECT_PRODUCTION_URL`).

Заголовки безопасности и кэширование описаны в `vercel.json`.

**Обновление сайта:** каждый `git push` в основную ветку запускает новую сборку. Чтобы снимок GitHub-данных обновлялся при каждой сборке, задайте в настройках проекта Build Command: `npm run github:sync && npm run build`.

**Свой домен:** Settings → Domains → Add. Vercel покажет DNS-записи (обычно `A 76.76.21.21` для корня и `CNAME cname.vercel-dns.com` для `www`). Добавьте их у регистратора домена. Сертификат HTTPS выпускается и продлевается автоматически. После подключения домена обновите `NEXT_PUBLIC_SITE_URL` и пересоберите сайт.

## Вариант 2. GitHub Pages

В репозитории есть workflow `.github/workflows/pages.yml`. Он запускается **только вручную**.

1. В репозитории откройте **Settings → Pages** и в поле **Source** выберите **GitHub Actions**.
2. Откройте **Actions → Deploy to GitHub Pages → Run workflow**.
3. Сайт появится по адресу `https://bahrom787.github.io/Portfolio-ME/`.

Workflow сам обновляет GitHub-данные, задаёт подпапку `/Portfolio-ME` и адрес сайта, а перед публикацией прогоняет сквозные проверки. Слияние pull request сайт не публикует.

**Снять сайт с публикации:** **Settings → Pages**, меню **…** рядом с адресом сайта → **Unpublish site**.

Контактная форма: добавьте `CONTACT_ENDPOINT` (и `CONTACT_ACCESS_KEY` для Web3Forms) в **Settings → Secrets and variables → Actions → Variables**.

**Обновление сайта:** запустите workflow ещё раз. Если хотите публикацию при каждом push, добавьте в `pages.yml` триггер:

```yaml
on:
  push:
    branches: [main]
  workflow_dispatch:
```

**Свой домен:**

1. **Settings → Pages → Custom domain** — введите домен и сохраните.
2. У регистратора добавьте записи: для `www` — `CNAME bahrom787.github.io`; для корневого домена — четыре записи `A`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
3. Дождитесь проверки DNS и включите **Enforce HTTPS**. Сертификат GitHub выпускает сам.
4. Со своим доменом сайт лежит в корне, а не в подпапке. В **Settings → Secrets and variables → Actions → Variables** задайте `SITE_URL=https://ваш-домен` и запустите workflow снова: он соберёт сайт для корня домена.

### Ограничения GitHub Pages

- Заголовки из `vercel.json` не применяются: GitHub Pages не позволяет задавать свои HTTP-заголовки.
- `robots.txt` поисковики читают только в корне домена, а сайт лежит в подпапке. Поэтому адрес карты сайта `https://bahrom787.github.io/Portfolio-ME/sitemap.xml` нужно один раз добавить в [Google Search Console](https://search.google.com/search-console).
- Серверных функций нет. Сайту они и не нужны: форма отправляется во внешний сервис, GitHub-данные читаются при сборке и в браузере.

## Сборка вручную для другого хостинга

```bash
NEXT_PUBLIC_SITE_URL=https://example.com npm run build
```

Загрузите содержимое `out/` на хостинг. Требования к серверу:

- адрес `/en/projects/` должен отдавать `/en/projects/index.html` (так делает любой статический сервер);
- для неизвестных адресов — `404.html`;
- для nginx: `try_files $uri $uri/ $uri/index.html =404;` и `error_page 404 /404.html;`.

## Как устроены адреса

- `/` — небольшая страница, которая отправляет посетителя на его язык: сохранённый выбор, затем язык браузера, затем английский.
- `/en/…`, `/ru/…`, `/uz/…` — языковые версии. У каждой страницы есть canonical и ссылки `hreflang` на остальные языки; `x-default` указывает на английскую.
- `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` создаются при сборке.

## После публикации

- Откройте сайт в Chrome, Safari, Firefox и Edge, на iPhone и Android.
- Проверьте скорость на [pagespeed.web.dev](https://pagespeed.web.dev).
- Отправьте тестовое сообщение через контактную форму.
- Вставьте ссылку в Telegram или LinkedIn и проверьте превью.
