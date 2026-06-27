# Category Module

## Purpose

Tenant-scoped categories for blog/notice classification (e.g., Academic, Sports, Events, Exams, Holidays).

## Schema

```prisma
model Category {
  id            String   @id @default(uuid())
  name          String
  description   String?
  icon          String?
  status        Boolean  @default(true)
  institutionId String
  blogs         Blog[]

  @@unique([name, institutionId])
}
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/category` | Create |
| GET | `/api/category` | List |
| GET | `/api/category/:id` | Get one |
| PATCH | `/api/category/:id` | Update |
| DELETE | `/api/category/:id` | Delete |

## DTO

### CreateCategoryDto

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| name | string | ✅ | min 2 |
| institutionId | UUID | ✅ | - |
| description | string | ❌ | - |
| icon | string | ❌ | - |
| status | boolean | ❌ | default true |

## Search Fields

`name`, `description`

## Dependencies

- Institution
- Blog (1-M)

## Business Logic

- Unique per institution
- Deleting category sets associated blogs' `categoryId` to null
- Inactive category (`status: false`) hidden from new posts but retained for history
