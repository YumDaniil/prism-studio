# Prism Studio — сайт студии

Лендинг Prism Studio: отсчёт до открытия 1 января 2027, 12:00 МСК, и три проекта:

- MindSheet — https://mindsheet.ru/
- BYOK Dock — https://byokdock.ru/
- Prism Agent — https://prismagent.ru/

## Файлы

- `index.html` — страница
- `styles.css` — оформление, адаптив, анимации
- `app.js` — отсчёт, прелоадер, частицы, 3D-наклон карточек, появление секций
- `favicon.svg` — иконка
- `CNAME` — домен `prismstudio.ru` для GitHub Pages

## Публикация на GitHub Pages

1. Создать публичный репозиторий, например `prismstudio`.
2. Загрузить туда файлы из этой папки в корень ветки `main`.
3. Settings → Pages → Source: `Deploy from a branch`, ветка `main`, папка `/ (root)`.
4. В Settings → Pages → Custom domain указать `prismstudio.ru` и включить Enforce HTTPS после выпуска сертификата.
5. DNS в Timeweb: A-записи на `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; AAAA на `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`; `www` — CNAME на `YumDaniil.github.io`.

Сайт статический: сборка не нужна, внешних библиотек и шрифтов нет.
