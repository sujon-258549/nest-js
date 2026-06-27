# Permission Module

## Purpose

Granular permission definitions in `<module>.<action>` format. Used by RBAC system to gate API endpoints.

## Schema

```prisma
model Permission {
  id          String   @id @default(uuid())
  name        String   @unique     // "student.create"
  module      String                // "student"
  action      String                // "create"
  description String?
}
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/permission` | Create permission |
| GET | `/api/permission` | List |
| GET | `/api/permission/:id` | Get one |
| PATCH | `/api/permission/:id` | Update |
| DELETE | `/api/permission/:id` | Delete |

## DTO

### CreatePermissionDto

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| name | string | ✅ | min 3, unique |
| module | string | ✅ | min 2 |
| action | string | ✅ | min 2 |
| description | string | ❌ | - |

## Search Fields

`name`, `module`, `action`

## Standard Modules + Actions

| Module | Actions |
|--------|---------|
| user | create, read, update, delete |
| student | create, read, update, delete, export |
| faculty | create, read, update, delete |
| result | create, read, update, delete, publish |
| attendance | mark, read, update |
| fee | create, read, collect, refund |
| blog | create, read, update, delete, publish |

## Dependencies

- Used by RolePermission (M-M with Role)

## Sample Request

```json
POST /api/permission
{
  "name": "result.publish",
  "module": "result",
  "action": "publish",
  "description": "Publish exam results to students"
}
```
