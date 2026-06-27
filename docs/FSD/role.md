# Role Module

## Purpose

Defines RBAC roles. Each user has ONE role; each role has MANY permissions.

## Schema

```prisma
model Role {
  id            String   @id @default(uuid())
  name          String                // SUPER_ADMIN, ADMIN, TEACHER, ...
  description   String?
  isSystem      Boolean  @default(false)
  institutionId String?               // null = system role
  users         User[]
  permissions   RolePermission[]      // many-to-many

  @@unique([name, institutionId])
}
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/role` | Create role |
| GET | `/api/role` | List with permissions |
| GET | `/api/role/:id` | Get one |
| PATCH | `/api/role/:id` | Update |
| DELETE | `/api/role/:id` | Delete |
| POST | `/api/role/:id/permissions` | Assign permissions (replaces existing) |

## DTO

### CreateRoleDto

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| name | string | ✅ | unique per tenant |
| description | string | ❌ | - |
| isSystem | boolean | ❌ | global vs tenant-specific |
| institutionId | UUID | ❌ | null = system role |

### AssignPermissionDto

```json
{ "permissionIds": ["uuid1", "uuid2", ...] }
```

## Search Fields

`name`, `description`

## Dependencies

- Permission (M-M via RolePermission)
- Institution (optional FK)
- User (1-M)

## Business Logic

- System roles (`isSystem: true`, `institutionId: null`) are seeded and managed by SUPER_ADMIN only
- Tenant-specific roles override system roles when both names exist
- `assignPermissions()` REPLACES all existing permissions (not append)
- Cannot delete a role that has users assigned (FK constraint)

## Sample Requests

```json
POST /api/role
{
  "name": "LIBRARIAN",
  "description": "Manages library only",
  "institutionId": "<institution-uuid>"
}

POST /api/role/<role-uuid>/permissions
{
  "permissionIds": [
    "<library.create-uuid>",
    "<library.read-uuid>",
    "<library.update-uuid>"
  ]
}
```
