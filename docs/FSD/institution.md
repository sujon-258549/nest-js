# Institution Module

## Purpose

Manages tenants in the SaaS platform. Each institution is an isolated workspace with its own users, students, faculties, blogs, etc.

## Schema

```prisma
model Institution {
  id        String   @id @default(uuid())
  name      String
  typeId    String       // → InstitutionType
  slug      String   @unique
  email     String
  phone     String?
  address   String?
  logo      String?
  website   String?
  status    Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/institution` | Onboard new institution |
| GET | `/api/institution` | List (super admin only) |
| GET | `/api/institution/:id` | Get one |
| PATCH | `/api/institution/:id` | Update |
| DELETE | `/api/institution/:id` | Soft-delete recommended (sets cascade) |

## DTO Fields

### CreateInstitutionDto

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| name | string | ✅ | min 2 |
| typeId | UUID | ✅ | references InstitutionType |
| slug | string | ✅ | lowercase + dashes only |
| email | email | ✅ | valid email |
| phone | string | ❌ | - |
| address | string | ❌ | - |
| logo | string | ❌ | URL/path |
| website | URL | ❌ | valid URL |
| status | boolean | ❌ | default true |

## Search Fields

`name`, `email`, `slug`, `address`

## Dependencies

- InstitutionType (typeId FK)

## Business Logic

- `slug` is used for subdomain routing (e.g., `dhaka-public-school.platform.com`)
- Deleting an institution cascades to all users, students, faculties, etc. (use carefully)
- Set `status: false` to disable login for an institution without deleting data

## Sample Request

```json
POST /api/institution
{
  "name": "Dhaka Public School",
  "typeId": "uuid-of-SCHOOL",
  "slug": "dhaka-public-school",
  "email": "info@dps.edu.bd",
  "phone": "+880123456789",
  "address": "Dhanmondi, Dhaka"
}
```
