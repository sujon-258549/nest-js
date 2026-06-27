# Smart Education Management Platform

Multi-tenant SaaS REST API for managing schools, colleges, and universities. Built with NestJS, Prisma ORM, PostgreSQL.

**Target users:** Schools, Colleges, Universities
**Goal:** Unified smart education management — students, faculties, courses, results, attendance, fees, and more.
**Type:** Multi-tenant SaaS (single deployment serves multiple institutions)

📄 **Full specification:** See [docs/FSD.md](docs/FSD.md) for the complete Functional Specification Document — architecture, data models, RBAC, multi-tenancy strategy, and roadmap.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Features](#features)
3. [Project Structure](#project-structure)
4. [Setup From Scratch](#setup-from-scratch)
5. [Environment Variables](#environment-variables)
6. [Scripts (npm run)](#scripts-npm-run)
7. [Prisma Schema](#prisma-schema)
8. [Modules](#modules)
9. [Response Format](#response-format)
10. [Validation](#validation)
11. [Query Parameters (Pagination, Search, Sort, Filter)](#query-parameters)
12. [Error Handling](#error-handling)
13. [API Endpoints](#api-endpoints)
14. [Generating New Modules](#generating-new-modules)
15. [Common Issues](#common-issues)

---

## Tech Stack

- **Framework:** NestJS 11
- **Language:** TypeScript 5.7
- **ORM:** Prisma 7 (with `@prisma/adapter-pg`)
- **Database:** PostgreSQL 18
- **Validation:** class-validator + class-transformer
- **Env Loader:** dotenv (custom env file `.env.developemnt`)

---

## Features

- ✅ Modular structure (`src/modules/`)
- ✅ Global API prefix (`/api`)
- ✅ Prisma integration (User, Blog, Category models)
- ✅ Global ValidationPipe with whitelist + forbidNonWhitelisted
- ✅ Global ResponseInterceptor — consistent `{ success, statusCode, message, data, meta }`
- ✅ Global AllExceptionsFilter — consistent error format + logging
- ✅ Custom `@ResponseMessage('...')` decorator
- ✅ Reusable pagination, search, sort, date-range filter utility
- ✅ Custom env loader (`.env.developemnt`)
- ✅ Constants files per module (e.g., `BLOG_SEARCH_FIELDS`)
- ✅ Auto-generated REST Client requests in [requests.http](requests.http)

---

## Project Structure

```
src/
  common/
    decorators/
      response-message.decorator.ts    # @ResponseMessage('...')
    dto/
      query.dto.ts                     # page, limit, search, sortBy, order, startDate, endDate
    filters/
      all-exceptions.filter.ts         # Global error handler
    interceptors/
      response.interceptor.ts          # Wraps responses
    utils/
      pagination.util.ts               # buildListQuery + buildPaginationMeta + buildDateFilter
  config/
    index.ts                           # Loads .env.developemnt + exports config
  prisma/
    prisma.module.ts                   # @Global PrismaModule
    prisma.service.ts                  # PrismaClient + pg adapter
  modules/
    user/
      dto/
        create-user.dto.ts
        update-user.dto.ts
      user.constant.ts                 # USER_SEARCH_FIELDS
      user.controller.ts
      user.module.ts
      user.service.ts
    blog/
      dto/
        create-blog.dto.ts
        update-blog.dto.ts
      blog.constant.ts                 # BLOG_SEARCH_FIELDS
      blog.controller.ts
      blog.module.ts
      blog.service.ts
    category/
      dto/
        create-category.dto.ts
        update-category.dto.ts
      category.constant.ts             # CATEGORY_SEARCH_FIELDS
      category.controller.ts
      category.module.ts
      category.service.ts
    comment/
      comment.controller.ts
      comment.module.ts
      comment.service.ts
  app.controller.ts
  app.module.ts
  app.service.ts
  main.ts                              # Bootstrap + global setup
prisma/
  migrations/
  schema.prisma                        # User, Blog, Category models
.env.developemnt                       # PORT + DATABASE_URL
prisma.config.ts                       # Prisma 7 config (datasource url)
requests.http                          # REST Client testable endpoints
```

---

## Setup From Scratch

### 1. Install NestJS CLI (one-time, global)

```bash
npm i -g @nestjs/cli
```

### 2. Create project

```bash
nest new project-name
cd project-name
```

### 3. Install Prisma + adapter for PostgreSQL

```bash
npm install prisma --save-dev
npm install @prisma/client @prisma/adapter-pg pg
npm install -D @types/pg
```

### 4. Init Prisma

```bash
npx prisma init
```

This creates `prisma/schema.prisma` and `.env`. Rename `.env` to `.env.developemnt` if you want environment-named files (custom convention used here).

### 5. Install dotenv (custom env loader)

```bash
npm install dotenv
```

### 6. Install validation packages

```bash
npm install class-validator class-transformer
```

### 7. Configure `prisma.config.ts` (Prisma 7 requires this)

Schema files in Prisma 7 no longer accept `url`. Move it to `prisma.config.ts`:

```ts
import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { defineConfig } from 'prisma/config';

dotenv.config({
  path: resolve(process.cwd(), `.env.${process.env.NODE_ENV ?? 'developemnt'}`),
});

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set in environment file');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL },
});
```

### 8. First migration

```bash
npm run migrate -- --name init
```

### 9. Start dev server

```bash
npm run start:dev
```

App runs on **http://localhost:5001/api**

---

## Environment Variables

File: `.env.developemnt`

```env
PORT=5001
DATABASE_URL="postgresql://postgres:123456@localhost:5432/nest_db"
```

Loaded by [src/config/index.ts](src/config/index.ts) via dotenv.

---

## Scripts (npm run)

| Script | Command |
|--------|---------|
| `npm run start:dev` | Dev server (watch mode) |
| `npm run start:prod` | Production server |
| `npm run build` | Compile TypeScript |
| `npm run lint` | Run ESLint with `--fix` |
| `npm test` | Run Jest tests |
| `npm run migrate` | `prisma migrate dev` |
| `npm run push` | `prisma db push` (no migration file) |
| `npm run generate` | `prisma generate` (regenerate client) |
| `npm run studio` | Open Prisma Studio GUI |
| `npm run g:resource <path>` | Generate full CRUD resource |
| `npm run g:module <path>` | Generate module file |
| `npm run g:service <path>` | Generate service file |
| `npm run g:controller <path>` | Generate controller file |

### Generator usage example

```bash
npm run g:module modules/order
npm run g:service modules/order
npm run g:controller modules/order
```

To skip spec files: append `-- --no-spec`:

```bash
npm run g:module modules/order -- --no-spec
```

---

## Prisma Schema

```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  role      Role     @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  blogs     Blog[]

  @@map("users")
}

model Blog {
  id        String   @id @default(uuid())
  title     String
  content   String
  authorId  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  author    User?    @relation(fields: [authorId], references: [id], onDelete: SetNull)

  @@map("blogs")
}

model Category {
  id          String   @id @default(uuid())
  name        String
  description String?
  icon        String?
  status      Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("categories")
}

enum Role {
  USER
  ADMIN
}
```

---

## Modules

| Module | Path Prefix | Description |
|--------|-------------|-------------|
| **User** | `/api/user` | CRUD for users (name, email, password, role) |
| **Blog** | `/api/blog` | CRUD for blogs (optional author relation) |
| **Category** | `/api/category` | CRUD for categories (name, description, icon, status) |
| **Comment** | `/api/comment` | Scaffolded only — CRUD not yet implemented |

Each module has:
- `*.module.ts` — wires controller + service
- `*.controller.ts` — REST endpoints + `@ResponseMessage()` decorators
- `*.service.ts` — Prisma queries + business logic
- `*.constant.ts` — search field config
- `dto/create-*.dto.ts` + `dto/update-*.dto.ts` — validated DTOs

---

## Response Format

All responses are wrapped by `ResponseInterceptor`.

### Success (single resource)

```json
{
  "success": true,
  "statusCode": 201,
  "message": "Category created successfully",
  "data": {
    "id": "uuid",
    "name": "Technology",
    ...
  }
}
```

### Success (paginated list)

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Blogs retrieved successfully",
  "data": [ /* items */ ],
  "meta": {
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Custom success message

Use the `@ResponseMessage()` decorator on controller methods:

```ts
@Post()
@ResponseMessage('Blog created successfully')
create(@Body() dto: CreateBlogDto) {
  return this.blogService.create(dto);
}
```

---

## Validation

Global `ValidationPipe` is enabled in [src/main.ts](src/main.ts):

```ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,            // Strip non-DTO properties
    forbidNonWhitelisted: true, // Reject extra properties
    transform: true,            // Convert payload to DTO instance
    transformOptions: { enableImplicitConversion: true },
  }),
);
```

### DTO example

```ts
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}
```

---

## Query Parameters

All `GET /list` endpoints support these query params via [QueryDto](src/common/dto/query.dto.ts):

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `limit` | number | 10 | Items per page (max 100) |
| `search` | string | - | Search term (per-module fields) |
| `sortBy` | string | `createdAt` | Field to sort by |
| `order` | `asc` \| `desc` | `desc` | Sort order |
| `startDate` | ISO date | - | Filter `createdAt >= startDate` |
| `endDate` | ISO date | - | Filter `createdAt <= endDate` |

### Examples

```
GET /api/blog?page=1&limit=10
GET /api/blog?search=nestjs
GET /api/blog?sortBy=title&order=asc
GET /api/blog?startDate=2026-06-01&endDate=2026-06-30
GET /api/blog?page=2&limit=5&search=prisma&sortBy=createdAt&order=desc
```

### Per-module search fields

| Module | Search fields (constant file) |
|--------|------------------------------|
| User | `name`, `email` |
| Blog | `title`, `content` |
| Category | `name`, `description` |

### Reusable utility

[buildListQuery()](src/common/utils/pagination.util.ts) builds `where`, `skip`, `take`, `orderBy` from `QueryDto`. Used in every service `findAll()`.

---

## Error Handling

All errors go through `AllExceptionsFilter`:

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Blog xyz not found",
  "error": "Not Found",
  "path": "/api/blog/xyz",
  "timestamp": "2026-06-27T11:30:00.000Z"
}
```

Validation errors are arrays:

```json
{
  "success": false,
  "statusCode": 400,
  "message": [
    "email must be an email",
    "password must be longer than or equal to 6 characters"
  ],
  "error": "Bad Request",
  ...
}
```

---

## API Endpoints

### User

| Method | Endpoint |
|--------|----------|
| POST | `/api/user` |
| GET | `/api/user` (paginated, searchable) |
| GET | `/api/user/:id` |
| PATCH | `/api/user/:id` |
| DELETE | `/api/user/:id` |

### Blog

| Method | Endpoint |
|--------|----------|
| POST | `/api/blog` (authorId optional) |
| GET | `/api/blog` (paginated, includes author) |
| GET | `/api/blog/:id` |
| PATCH | `/api/blog/:id` |
| DELETE | `/api/blog/:id` |

### Category

| Method | Endpoint |
|--------|----------|
| POST | `/api/category` |
| GET | `/api/category` |
| GET | `/api/category/:id` |
| PATCH | `/api/category/:id` |
| DELETE | `/api/category/:id` |

See [requests.http](requests.http) for ready-to-run REST Client examples (install **REST Client** extension by Huachao Mao in VSCode).

---

## Generating New Modules

### Quick way (3 commands)

```bash
npm run g:module modules/order
npm run g:service modules/order
npm run g:controller modules/order
```

Each command auto-updates `app.module.ts` / `order.module.ts` registrations.

### Full CRUD scaffold (interactive)

```bash
npm run g:resource modules/order
```

Generates module + service + controller + DTOs + entity + spec files. Then choose **REST API** + **Yes** to CRUD prompts.

### Manual integration steps for any new module

1. Add Prisma model in `prisma/schema.prisma`
2. Run `npm run migrate -- --name add_order`
3. Run `npm run generate` (regenerate Prisma client)
4. Create `<module>.constant.ts` for search fields
5. Implement `<module>.service.ts` using `buildListQuery` + Prisma
6. Add `@ResponseMessage()` decorators in controller
7. Add DTOs with class-validator decorators

---

## Common Issues

### "Unsafe call of a type that could not be resolved"

VSCode TypeScript server cache after package install or Prisma generate.

**Fix:** `Ctrl+Shift+P` → **"Developer: Reload Window"**

### `P1000: Authentication failed`

Wrong PostgreSQL password in `DATABASE_URL`. Test:

```powershell
$env:PGPASSWORD='your-password'
& 'C:\Program Files\PostgreSQL\18\bin\psql.exe' -U postgres -h localhost -c "\l"
```

Update `.env.developemnt` with the working password.

### `EADDRINUSE: address already in use :::5001`

Port already in use (likely another instance of the server). Kill it or change `PORT` in `.env.developemnt`.

### Prisma 7 `url` removed from schema

Move `url = env("DATABASE_URL")` from `schema.prisma` to `datasource.url` in `prisma.config.ts`.

### `Property 'X' does not exist on type 'PrismaService'`

After adding a new model to schema, run:

```bash
npm run generate
```

Then reload VSCode window to refresh TypeScript types.

---

## License

UNLICENSED — private project.
