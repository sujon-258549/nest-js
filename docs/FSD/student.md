# Student Module

## Purpose

Student lifecycle management — admission to graduation. Stores only student-specific data (academic + guardian + medical). Personal info → Profile. Auth → User.

## Schema

```prisma
model Student {
  id              String @id @default(uuid())
  profileId       String @unique
  institutionId   String

  // Academic Identity
  admissionNumber String
  rollNumber      String?

  // Academic
  admissionDate   DateTime
  classGrade      String     // "Class 10", "Grade 5", "Year 1"
  section         String?
  academicYear    String     // "2026-2027"
  previousSchool  String?

  // Guardian / Parents
  fatherName, fatherPhone, fatherOccupation
  motherName, motherPhone, motherOccupation
  guardianName, guardianPhone, guardianRelation
  parentEmail

  // Medical
  medicalConditions, allergies

  // Status
  status          StudentStatus @default(ACTIVE)
}

enum StudentStatus { ACTIVE, INACTIVE, GRADUATED, TRANSFERRED, SUSPENDED, DROPPED_OUT }
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/student` | Admit new student |
| GET | `/api/student` | List with pagination/search |
| GET | `/api/student/:id` | Get with profile + user + institution |
| PATCH | `/api/student/:id` | Update |
| DELETE | `/api/student/:id` | Delete |

## DTO

### CreateStudentDto

| Field | Type | Required |
|-------|------|----------|
| profileId | UUID | ✅ |
| institutionId | UUID | ✅ |
| admissionNumber | string | ✅ |
| rollNumber | string | ❌ |
| admissionDate | Date | ✅ |
| classGrade | string | ✅ |
| section | string | ❌ |
| academicYear | string | ✅ |
| previousSchool | string | ❌ |
| fatherName, fatherPhone, fatherOccupation | string | ❌ |
| motherName, motherPhone, motherOccupation | string | ❌ |
| guardianName, guardianPhone, guardianRelation | string | ❌ |
| parentEmail | email | ❌ |
| medicalConditions, allergies | string | ❌ |
| status | enum | ❌ default ACTIVE |

## Search Fields

`admissionNumber`, `rollNumber`, `classGrade`, `section`

## Dependencies

- Profile (1-1, must exist first)
- Institution (multi-tenant)

## Business Logic

- `admissionNumber` unique per institution
- Creating student requires existing Profile (which requires existing User)
- Recommended creation flow: User → Profile → Student (in transaction)
- Status changes track lifecycle: ACTIVE → GRADUATED / TRANSFERRED / etc.
- Deleting a student does NOT delete the Profile/User (separate concern)

## Future Enhancements

- Bulk import (Excel/CSV)
- Document attachments (birth certificate, photo IDs)
- Sibling linking
- Multi-class enrollment (for university semesters)
- Attendance summary computed
- Result aggregate

## Sample Request

```json
POST /api/student
{
  "profileId": "<profile-uuid>",
  "institutionId": "<institution-uuid>",
  "admissionNumber": "ADM-2026-001",
  "admissionDate": "2026-01-15",
  "classGrade": "Class 10",
  "section": "A",
  "academicYear": "2026-2027",
  "fatherName": "Karim Ahmed",
  "fatherPhone": "+880123456789",
  "motherName": "Salma Ahmed",
  "guardianRelation": "Father",
  "parentEmail": "karim@example.com"
}
```
