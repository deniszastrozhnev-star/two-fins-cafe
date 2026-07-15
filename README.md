# Two Fins Кафе — учёт продаж и склада

Веб-приложение для учёта продаж, склада и прибыли кафе при бассейне. Next.js (App Router) + Prisma/PostgreSQL (Neon) + Vercel.

## Роли

- **Владелец** — товары, приход/закупки, продажи, отчёты по прибыли, управление продавцами.
- **Продавец** — только оформление продаж и просмотр текущих остатков (без закупочных цен и прибыли).

## Локальный запуск (первый раз)

1. **Создать базу данных в Neon** (бесплатно):
   - Зайти на [neon.tech](https://neon.tech), создать аккаунт и новый проект.
   - В разделе Connection Details скопировать строку подключения (Connection string, вариант "Pooled connection").
2. Скопировать `.env.example` в `.env` и вставить:
   - `DATABASE_URL` — строка из Neon.
   - `JWT_SECRET` — любая случайная строка не короче 32 символов (например, сгенерировать командой `openssl rand -base64 32`).
   - `OWNER_USERNAME` / `OWNER_INITIAL_PASSWORD` — логин и пароль владельца, которые создаст сид-скрипт.
3. Установить зависимости и применить схему:
   ```bash
   npm install
   npx prisma migrate dev --name init
   npx prisma db seed
   ```
4. Запустить:
   ```bash
   npm run dev
   ```
   Открыть [http://localhost:3000](http://localhost:3000), войти под `OWNER_USERNAME`/`OWNER_INITIAL_PASSWORD`.

После первого запуска сид создаёт владельца и несколько примеров товаров (напитки, мороженое, снеки) — можно сразу проверить экраны.

## Деплой на Vercel

1. Залить проект в GitHub-репозиторий (или загрузить папку через Vercel CLI).
2. На [vercel.com](https://vercel.com) — "Add New Project" → выбрать репозиторий.
3. В настройках проекта (Environment Variables) добавить те же переменные, что и в `.env`: `DATABASE_URL`, `JWT_SECRET`, `OWNER_USERNAME`, `OWNER_INITIAL_PASSWORD`.
4. Deploy. После первого деплоя один раз выполнить миграцию и сид на продовой базе:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```
   (можно локально, указав в `.env` продовый `DATABASE_URL`, либо через Vercel CLI `vercel env pull`).

## Дальнейшие шаги (не в этой версии)

- Интеграция с кассой — модель продаж уже фиксирует цену и себестоимость на момент продажи, что не блокирует будущую синхронизацию с кассовым аппаратом.
