# Faculty Module

## Purpose

Manages teachers + non-teaching staff. Only faculty-specific data (professional, salary). Personal info → Profile. Auth → User.

## Schema

```prisma
model Faculty {
  id            String @id @default(uuid())
  profileId     String @unique
  institutionId String
  designationId String

  // Professional Identity
  facultyId    String

  // Professional
  joiningDate     DateTime
  facultyType  FacultyType    // PERMANENT, CONTRACT, PART_TIME, GUEST, INTERN
  department      String?
  qualification   String?            // "M.Sc Physics", "B.Ed", "PhD"
  specialization  String?
  experienceYears Int?

  // Salary & Banking
  basicSalary  Decimal(12,2)?
  bankName, bankAccount, bankBranch, panNumber

  // Status
  status       FacultyStatus @default(ACTIVE)
}

enum FacultyType { PERMANENT, CONTRACT, PART_TIME, GUEST, INTERN }
enum FacultyStatus { ACTIVE, ON_LEAVE, TERMINATED, RETIRED, RESIGNED }
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/faculty` | Hire faculty |
| GET | `/api/faculty` | List |
| GET | `/api/faculty/:id` | Get with profile + designation |
| PATCH | `/api/faculty/:id` | Update |
| DELETE | `/api/faculty/:id` | Delete |

## DTO

### CreateFacultyDto

| Field | Type | Required |
|-------|------|----------|
| profileId | UUID | ✅ |
| institutionId | UUID | ✅ |
| designationId | UUID | ✅ |
| facultyId | string | ✅ |
| joiningDate | Date | ✅ |
| facultyType | enum | ✅ |
| department | string | ❌ |
| qualification | string | ❌ |
| specialization | string | ❌ |
| experienceYears | int (≥0) | ❌ |
| basicSalary | number (≥0) | ❌ |
| bankName, bankAccount, bankBranch, panNumber | string | ❌ |
| status | enum | ❌ default ACTIVE |

## Search Fields

`facultyId`, `department`, `qualification`, `specialization`

## Dependencies

- Profile (1-1)
- Institution (multi-tenant)
- Designation (FK)

## Business Logic

- `facultyId` unique per institution
- `basicSalary` stored as Decimal(12,2) for monetary precision
- Creation flow: User → Profile → Designation (must exist) → Faculty
- Status transitions: ACTIVE → ON_LEAVE → ACTIVE → RESIGNED / RETIRED / TERMINATED

## Future Enhancements

- Salary history (track raises)
- Leave management
- Performance reviews
- Document storage (CV, certificates)
- Teaching schedule integration
- Subject-wise mapping

## Sample Request

```json
POST /api/faculty
{
  "profileId": "<profile-uuid>",
  "institutionId": "<institution-uuid>",
  "designationId": "<designation-uuid>",
  "facultyId": "EMP-2026-007",
  "joiningDate": "2026-01-10",
  "facultyType": "PERMANENT",
  "department": "Mathematics",
  "qualification": "M.Sc Mathematics, B.Ed",
  "specialization": "Algebra",
  "experienceYears": 8,
  "basicSalary": 45000,
  "bankName": "Sonali Bank",
  "bankAccount": "0123456789"
}
```
