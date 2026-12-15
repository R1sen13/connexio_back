# Connexio Backend

Серверная часть Connexio — API для приложения, в котором можно хранить заметки, документы и конспекты, связывать их между собой, организовывать под себя, выгружать и делиться ими.

## Сейчас реализовано

- NestJS API с глобальной валидацией DTO;
- регистрация и вход по email и паролю;
- хэширование паролей через Argon2;
- access/refresh JWT в `httpOnly` cookies;
- refresh-сессии в Redis;
- PostgreSQL и Prisma;
- профиль текущего пользователя;
- Swagger-документация.

## Планируемые модули

- заметки и документы с версиями и статусами публикации;
- папки, теги и пользовательские рабочие пространства;
- граф связей между материалами;
- экспорт в Markdown/PDF и импорт документов;
- публичные ссылки и совместный доступ;
- поиск по содержимому.

## Стек

- NestJS + TypeScript;
- PostgreSQL + Prisma;
- Redis;
- JWT, cookie-parser и Argon2;
- Swagger.

## Переменные окружения

Скопируйте `.env.example` в `.env` и заполните значения:

```env
NODE=development
PORT=3000

POSTGRES_DB=connexio
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/connexio

REDIS_URL=redis://localhost:6379

JWT_ACCESS_SECRET=change-me-access
JWT_REFRESH_SECRET=change-me-refresh
JWT_ACCESS_EXP=900
JWT_REFRESH_EXP=2592000
```

## Локальный запуск

Установите зависимости и запустите PostgreSQL/Redis. Для docker-окружения используйте `compose.yaml` и файл `.env.docker`.

```bash
npm install
npm run db:generate
npm run db:migrate:dev
npm run start:dev
```

Swagger доступен по адресу `http://localhost:3000/api/docs`.

Проверки:

```bash
npm run check
npm run build
```

## API авторизации

- `POST /api/auth/register` — регистрация;
- `POST /api/auth/login` — вход;
- `POST /api/auth/refresh` — обновление токенов;
- `POST /api/auth/logout` — выход;
- `GET /api/auth/me` — профиль текущего пользователя.

В production глобальный префикс `api` отключается настройкой приложения, поэтому учитывайте это при конфигурации reverse proxy.
