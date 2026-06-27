# Profile Module

## Purpose

Single repository of personal information for ALL users (admin, teacher, student, parent, staff). Eliminates duplicate fields between Student/Faculty.

## Schema

```prisma
model Profile {
  id     String  @id @default(uuid())
  userId String  @unique

  // Identity
  firstName, lastName, middleName, nickname

  // Personal
  dateOfBirth, gender, bloodGroup, maritalStatus, religion, nationality, photoUrl, bio

  // Contact
  phone, alternatePhone, emergencyContact,
  address, city, state, country, postalCode
}
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/profile` | Create |
| GET | `/api/profile` | List |
| GET | `/api/profile/:id` | Get by id |
| GET | `/api/profile/user/:userId` | Get by userId |
| PATCH | `/api/profile/:id` | Update |
| DELETE | `/api/profile/:id` | Delete |

## DTO

### CreateProfileDto

| Field | Type | Required |
|-------|------|----------|
| userId | UUID | ✅ |
| firstName | string | ✅ |
| lastName | string | ✅ |
| middleName | string | ❌ |
| nickname | string | ❌ |
| dateOfBirth | Date | ❌ |
| gender | enum (MALE/FEMALE/OTHER) | ❌ |
| bloodGroup | enum | ❌ |
| maritalStatus | enum | ❌ |
| religion | string | ❌ |
| nationality | string | ❌ |
| photoUrl | string | ❌ |
| bio | string | ❌ |
| phone | string | ❌ |
| alternatePhone | string | ❌ |
| emergencyContact | string | ❌ |
| address, city, state, country, postalCode | string | ❌ |

## Search Fields

`firstName`, `lastName`, `phone`

## Dependencies

- User (1-1 mandatory)
- Student (1-1 optional)
- Faculty (1-1 optional)

## Business Logic

- One profile per user (enforced by `userId @unique`)
- Cascade delete from User
- A profile may have a linked Student OR Faculty (or neither — e.g., admin)

## Sample Request

```json
POST /api/profile
{
  "userId": "<uuid>",
  "firstName": "Sujon",
  "lastName": "Ahmed",
  "dateOfBirth": "2000-01-15",
  "gender": "MALE",
  "phone": "+880123456789"
}
```
