# Designation Module

## Purpose

Job titles for faculties (Principal, Vice Principal, Senior Teacher, etc.). Tenant-specific. Different from auth roles — designation is HR/organizational hierarchy.

## Schema

```prisma
model Designation {
  id            String   @id @default(uuid())
  name          String
  description   String?
  institutionId String
  faculties     Faculty[]

  @@unique([name, institutionId])
}
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/designation` | Create |
| GET | `/api/designation` | List |
| GET | `/api/designation/:id` | Get one |
| PATCH | `/api/designation/:id` | Update |
| DELETE | `/api/designation/:id` | Delete |

## DTO

### CreateDesignationDto

| Field | Type | Required |
|-------|------|----------|
| name | string | ✅ min 2 |
| description | string | ❌ |
| institutionId | UUID | ✅ |

## Search Fields

`name`, `description`

## Dependencies

- Institution (FK)
- Faculty (1-M)

## Business Logic

- Unique per institution (same designation name allowed in different institutions)
- Cannot delete if faculties reference it
- Suggestions: Principal, Vice Principal, Head of Department, Senior Teacher, Junior Teacher, Accountant, Librarian, Office Assistant

## Sample Request

```json
POST /api/designation
{
  "name": "Head of Computer Science Department",
  "description": "Manages CSE department",
  "institutionId": "<uuid>"
}
```
