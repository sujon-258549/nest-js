# Institution Type Module

## Purpose

Manages dynamic institution categories (SCHOOL, COLLEGE, UNIVERSITY, KINDERGARTEN, POLYTECHNIC, MADRASA, etc.). Was previously a hardcoded enum; now a dynamic table so admins can add new types via API without code changes.

## Schema

```prisma
model InstitutionType {
  id          String   @id @default(uuid())
  name        String   @unique
  description String?
  icon        String?
  status      Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  institutions Institution[]
}
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/institution-type` | Create type |
| GET | `/api/institution-type` | List with pagination/search |
| GET | `/api/institution-type/:id` | Get one |
| PATCH | `/api/institution-type/:id` | Update |
| DELETE | `/api/institution-type/:id` | Delete |

## DTO Fields

### CreateInstitutionTypeDto

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| name | string | ✅ | min 2 chars |
| description | string | ❌ | - |
| icon | string | ❌ | - |
| status | boolean | ❌ | default true |

### UpdateInstitutionTypeDto

All fields optional.

## Search Fields

`name`, `description`

## Dependencies

- PrismaService

## Business Logic

- Cannot delete a type if institutions reference it (Prisma will throw FK error)
- `name` is globally unique
- `status: false` indicates the type is deprecated but kept for historical institutions

## Sample Request

```json
POST /api/institution-type
{
  "name": "POLYTECHNIC",
  "description": "Vocational training institute",
  "icon": "🛠️"
}
```
