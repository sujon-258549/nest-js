# User Module (Auth Account)

## Purpose

Single source of truth for authentication. Contains ONLY auth-related fields: email, password, account status. Personal info lives in Profile.

## Schema

```prisma
model User {
  id            String    @id @default(uuid())
  email         String    @unique
  password      String
  isActive      Boolean   @default(true)
  isVerified    Boolean   @default(false)
  lastLoginAt   DateTime?
  institutionId String        // tenant
  roleId        String        // RBAC role
  createdAt     DateTime
  updatedAt     DateTime
}
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/user` | Create user (admin only — usually via registration flow) |
| GET | `/api/user` | List (tenant-scoped) |
| GET | `/api/user/:id` | Get with role + permissions + profile |
| PATCH | `/api/user/:id` | Update |
| DELETE | `/api/user/:id` | Delete (cascades to profile, student, faculty) |

## DTO Fields

### CreateUserDto

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| email | email | ✅ | unique global |
| password | string | ✅ | min 6 chars |
| institutionId | UUID | ✅ | tenant |
| roleId | UUID | ✅ | role |
| isActive | boolean | ❌ | default true |
| isVerified | boolean | ❌ | default false |

### UpdateUserDto

All fields optional. `institutionId` immutable.

## Search Fields

`email`

## Dependencies

- Institution
- Role
- Profile (1-1, optional — created separately)

## Business Logic

- Email must be globally unique (across all tenants)
- Password must be hashed before storage (auth module responsibility — not yet implemented here)
- `isActive: false` blocks login
- `isVerified: false` may restrict actions depending on tenant policy
- Deletion cascades to: Profile, Student, Faculty, Blog (authorId → null)

## Future Enhancements

- Bcrypt password hashing
- Email verification token system
- Password reset flow
- 2FA support
- Session management (refresh tokens)

## Sample Request

```json
POST /api/user
{
  "email": "teacher@school.com",
  "password": "secret123",
  "institutionId": "<uuid>",
  "roleId": "<uuid>"
}
```
