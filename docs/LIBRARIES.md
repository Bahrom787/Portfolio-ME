# Внешние библиотеки: что использовано и почему

В задании перечислены библиотеки и галереи компонентов. Каждая проверена по трём вопросам: позволяет ли лицензия, есть ли она в виде пакета и что она стоит по скорости. Цель проекта — Lighthouse 95+ и LCP меньше 2,5 с, поэтому тяжёлые зависимости заменены собственными реализациями того же эффекта.

Лицензии проверены 17.12.2026 по страницам репозиториев на GitHub.

## Библиотеки из задания

| Библиотека | Лицензия | Решение | Причина |
| --- | --- | --- | --- |
| [dashersw/liquid-glass-js](https://github.com/dashersw/liquid-glass-js) | MIT | Не подключена | Не опубликована в npm, подключается тегами `<script>`. Для снимка страницы под «стеклом» загружает html2canvas с CDN и требует WebGL 2. Это сторонний запрос и перерисовка страницы в canvas. |
| [ruucm/shadergradient](https://github.com/ruucm/shadergradient) | MIT | Не подключена | Требует `three`, `@react-three/fiber`, `three-stdlib` и `camera-controls`: сотни килобайт JavaScript ради фона первого экрана. |
| [collidingScopes/liquid-logo](https://github.com/collidingScopes/liquid-logo) | MIT | Не подключена | Это отдельный веб-инструмент для создания анимации, а не пакет. Логотип в шапке каждой страницы потребовал бы собственного WebGL-контекста. |
| [ruvnet/ruflo](https://github.com/ruvnet/ruflo) | MIT | Не установлен | Инструмент оркестрации ИИ-агентов, не библиотека интерфейса. Устанавливает агентов, хуки и MCP-сервер в окружение разработчика; по условию задания такие инструменты без разрешения не ставятся. |

### Чем заменены

| Эффект | Реализация | Где |
| --- | --- | --- |
| Живой градиент (ShaderGradient) | Фрагментный шейдер на чистом WebGL: один треугольник на весь экран и симплексный шум, несколько килобайт. Загружается после первой отрисовки и только на экранах от 768 px, рисует в половинном разрешении не чаще 30 кадров в секунду, останавливается вне экрана и на скрытой вкладке. При `prefers-reduced-motion` показывает один кадр. Под ним всегда лежит градиент на CSS. | `components/animations/shader-gradient.tsx`, `.hero-gradient` |
| Liquid Glass | `backdrop-filter: blur() saturate()`, полупрозрачный фон и светлая внутренняя кромка. Без поддержки `backdrop-filter` — сплошной фон. | `.glass` в `app/globals.css` |
| Liquid Logo | Монограмма с «жидкометаллическим» градиентом: свет вращается за буквой, по ней проходит блик. Анимируются только трансформации. | `components/animations/liquid-logo.tsx`, `.liquid-logo` |

## Галереи компонентов

Magic UI, Eldora UI, Animata, Uiverse, React Bits и Aceternity UI — это коллекции исходников для копирования, а не пакеты. Их компоненты обычно тянут Motion и дополнительные зависимости на каждый эффект. Здесь взяты приёмы, код написан заново на CSS и небольшом количестве React.

| Источник идеи | Что сделано | Где |
| --- | --- | --- |
| Magic UI — Bento Grid | Сетки проектов, навыков и GitHub Dashboard | `components/sections/*` |
| Magic UI — Number Ticker | Счётчик, который доходит до настоящего значения при появлении на экране | `components/ui/number-ticker.tsx` |
| Magic UI — Border Beam | Свет, бегущий по рамке главной карточки проекта | `.beam` |
| Magic UI — Marquee | Лента технологий под первым экраном, пауза при наведении | `.marquee` |
| React Bits, Aceternity UI — Spotlight Card | Пятно света, которое следует за курсором; один обработчик на всю страницу | `.spotlight`, `components/ui/pointer-effects.tsx` |
| Eldora UI — Hero | Построчное появление заголовка | `.line-in` |
| Animata — микроанимации | Появление блоков при прокрутке, отклик кнопок | `[data-reveal]`, `components/ui/button.tsx` |
| Uiverse | Переключатели темы и языка | `components/layout/*` |
| shadcn/ui | Паттерн: компоненты лежат в проекте (`components/ui`), варианты описаны через `class-variance-authority`. Есть `components.json`, поэтому `npx shadcn add …` работает | `components/ui/*` |

## Зависимости проекта

| Пакет | Лицензия | Зачем |
| --- | --- | --- |
| next, react, react-dom | MIT | Каркас и статический экспорт |
| tailwindcss, @tailwindcss/typography | MIT | Стили и оформление длинных текстов |
| @radix-ui/react-dialog | MIT | Доступные диалоги: мобильное меню, просмотр скриншотов |
| cmdk | MIT | Палитра команд |
| lucide-react | ISC | Иконки интерфейса |
| simple-icons | CC0-1.0 | Логотипы технологий. Товарные знаки принадлежат их владельцам |
| next-mdx-remote, remark-gfm, rehype-slug, rehype-pretty-code, shiki, gray-matter, github-slugger | MIT / MPL-2.0 (next-mdx-remote) | MDX, оглавление и подсветка кода при сборке |
| class-variance-authority, clsx, tailwind-merge | Apache-2.0 / MIT | Варианты компонентов и объединение классов |
| zod | MIT | Проверка файлов данных в тестах |
| @fontsource-variable/* | OFL-1.1 (шрифты) | Space Grotesk, Inter, Manrope и JetBrains Mono хранятся вместе с сайтом |

Motion (Framer Motion), GSAP, Three.js и React Three Fiber не подключены: все анимации сайта сделаны на CSS и нескольких строках JavaScript, и задач, которым эти библиотеки необходимы, в проекте нет. Если понадобятся сложные жестовые или покадровые анимации, Motion ставится командой `npm install motion`.

## Шрифты

- **Space Grotesk** — заголовки. В нём нет кириллицы, поэтому русские заголовки набираются **Manrope**: браузер сам выбирает шрифт по диапазону символов и загружает только нужные файлы.
- **Inter** — основной текст на всех трёх языках.
- **JetBrains Mono** — код, плашки технологий, даты.
