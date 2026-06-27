# Frontend API Guide

> Complete reference for frontend developers — every endpoint, JSON samples, required vs optional fields, and explanations.

**Base URL:** `http://localhost:5001/api`
**Content-Type:** `application/json` (all POST/PATCH)

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Required |
| ⚪ | Optional |
| 🔗 | Foreign key (must reference existing record) |

---

## Universal Response Format

### Success (single)
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Created successfully",
  "data": { /* the resource */ }
}
```

### Success (list with pagination)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Retrieved successfully",
  "data": [ /* array */ ],
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Error
```json
{
  "success": false,
  "statusCode": 400,
  "message": ["email must be an email", "password must be longer than 6 characters"],
  "error": "Bad Request",
  "path": "/api/user",
  "timestamp": "2026-06-27T12:00:00.000Z"
}
```

---

## Universal Query Parameters (for all GET list endpoints)

| Param | Type | Default | Example |
|-------|------|---------|---------|
| `page` | number | 1 | `?page=2` |
| `limit` | number | 10 (max 100) | `?limit=20` |
| `search` | string | - | `?search=sujon` |
| `sortBy` | string | `createdAt` | `?sortBy=name` |
| `order` | `asc` \| `desc` | `desc` | `?order=asc` |
| `startDate` | ISO date | - | `?startDate=2026-01-01` |
| `endDate` | ISO date | - | `?endDate=2026-12-31` |

**Combine:** `GET /api/student?page=1&limit=10&search=karim&sortBy=admissionDate&order=desc`

---

# 1. Institution Type

> Dynamic institution categories: SCHOOL, COLLEGE, UNIVERSITY, KINDERGARTEN, etc.

### POST `/api/institution-type` — Create

```json
{
  "name": "SCHOOL",              // ✅ unique, min 2 chars
  "description": "K-12 schools", // ⚪ optional
  "icon": "🏫",                  // ⚪ optional
  "status": true                 // ⚪ default: true
}
```

### GET `/api/institution-type` — List
Query params: pagination, search (`name`, `description`)

### GET `/api/institution-type/:id` — Get one
### PATCH `/api/institution-type/:id` — Update (all fields optional)
### DELETE `/api/institution-type/:id` — Delete

---

# 2. Institution

> Tenant — each school/college/university.

### POST `/api/institution` — Create

```json
{
  "name": "Dhaka Public School",          // ✅ min 2 chars
  "typeId": "uuid-of-SCHOOL-type",        // ✅ 🔗 InstitutionType
  "slug": "dhaka-public-school",          // ✅ lowercase + dashes only
  "email": "info@dps.edu.bd",             // ✅ valid email
  "phone": "+880123456789",               // ⚪ optional
  "address": "Dhanmondi, Dhaka",          // ⚪ optional
  "logo": "https://...logo.png",          // ⚪ optional URL
  "website": "https://dps.edu.bd",        // ⚪ optional valid URL
  "status": true                          // ⚪ default: true
}
```

**Notes:**
- `slug` = unique URL identifier (e.g., for subdomain `dhaka-public-school.platform.com`)
- `slug` must match regex: `/^[a-z0-9-]+$/` — only lowercase letters, numbers, dashes

### GET `/api/institution` — List (with type included)
### GET `/api/institution/:id` — Get one (with type)
### PATCH `/api/institution/:id` — Update
### DELETE `/api/institution/:id` — Delete (cascades to all tenant data!)

---

# 3. Role

> RBAC roles. Each user has ONE role. `userType` determines if the role represents Student/Faculty/Staff/Management.

### POST `/api/role` — Create

```json
{
  "name": "TEACHER",                              // ✅ unique per institution
  "userType": "FACULTY",                          // ✅ STUDENT | FACULTY | STAFF | MANAGEMENT
  "description": "Teaching staff with class access", // ⚪
  "isSystem": false,                              // ⚪ default false
  "institutionId": "uuid"                         // ⚪ null = system role
}
```

**userType values:**
- `STUDENT` — for student panel users
- `FACULTY` — teachers, faculty (instructors)
- `STAFF` — non-teaching staff (accountant, librarian)
- `MANAGEMENT` — admin, principal, super_admin

**System roles** (`isSystem: true`, `institutionId: null`) are global — managed by super admin only.

### POST `/api/role/:id/permissions` — Assign permissions (REPLACES existing)

```json
{
  "permissionIds": [
    "uuid-of-student.create",
    "uuid-of-student.read",
    "uuid-of-student.update"
  ]
}
```

### GET `/api/role` — List (with permissions nested)
### PATCH `/api/role/:id` — Update name/description
### DELETE `/api/role/:id` — Delete (fails if users assigned)

---

# 4. Permission

> Granular permission strings in `<module>.<action>` format.

### POST `/api/permission` — Create

```json
{
  "name": "student.create",                  // ✅ unique global, format: module.action
  "module": "student",                       // ✅ min 2 chars
  "action": "create",                        // ✅ min 2 chars
  "description": "Admit new students"        // ⚪
}
```

**Common actions:** `create`, `read`, `update`, `delete`, `export`, `import`, `publish`, `approve`

### GET `/api/permission` — List
### GET `/api/permission/:id` — Get one
### PATCH `/api/permission/:id` — Update
### DELETE `/api/permission/:id` — Delete

---

# 5. Designation

> Job titles (Principal, Senior Teacher, Class 10 Student, etc.). Tenant-specific. Linked to Profile (not Faculty directly).

### POST `/api/designation` — Create

```json
{
  "name": "Senior Mathematics Teacher",      // ✅ unique per institution
  "description": "Math dept senior faculty", // ⚪
  "institutionId": "uuid"                    // ✅ 🔗 Institution
}
```

### GET `/api/designation` — List
### PATCH `/api/designation/:id` — Update
### DELETE `/api/designation/:id` — Delete

---

# 6. User (Auth + Profile auto-created)

> Creating a User auto-creates its Profile in one transaction.
> `userType` auto-derived from the role.

### POST `/api/user` — Create user + profile

```json
{
  "email": "admin@school.com",          // ✅ unique global, valid email
  "password": "secret123",              // ✅ min 6 chars
  "institutionId": "uuid",              // ✅ 🔗 Institution
  "roleId": "uuid",                     // ✅ 🔗 Role (determines userType)
  "isActive": true,                     // ⚪ default true
  "isVerified": false,                  // ⚪ default false

  "profile": {                          // ✅ REQUIRED nested
    "firstName": "Sujon",               // ✅ min 1
    "lastName": "Ahmed",                // ✅ min 1
    "middleName": "Md.",                // ⚪
    "nickname": "Sujon",                // ⚪
    "designationId": "uuid",            // ⚪ 🔗 Designation
    "dateOfBirth": "1990-05-15",        // ⚪ ISO date
    "gender": "MALE",                   // ⚪ MALE | FEMALE | OTHER
    "bloodGroup": "B_POSITIVE",         // ⚪ A_POSITIVE / A_NEGATIVE / B_POSITIVE / B_NEGATIVE / O_POSITIVE / O_NEGATIVE / AB_POSITIVE / AB_NEGATIVE
    "maritalStatus": "SINGLE",          // ⚪ SINGLE | MARRIED | DIVORCED | WIDOWED
    "religion": "Islam",                // ⚪
    "nationality": "Bangladeshi",       // ⚪
    "photoUrl": "https://.../photo.jpg",// ⚪
    "bio": "Short bio...",              // ⚪
    "phone": "+880123456789",           // ⚪
    "alternatePhone": "+880198765432",  // ⚪
    "emergencyContact": "+880111222333",// ⚪
    "address": "Road 5, House 7",       // ⚪
    "city": "Dhaka",                    // ⚪
    "state": "Dhaka",                   // ⚪
    "country": "Bangladesh",            // ⚪
    "postalCode": "1209"                // ⚪
  }
}
```

**What happens behind the scenes:**
1. Role lookup → get `userType` (e.g., MANAGEMENT)
2. Transaction begins:
   - Create User (with auto userType)
   - Create Profile (linked to User)
   - Log to UserHistory ("CREATED")
3. Return full user with profile + role nested

### GET `/api/user` — List
### GET `/api/user/:id` — Get with role + permissions + profile + student + faculty
### PATCH `/api/user/:id` — Update auth fields
```json
{
  "email": "new@email.com",      // ⚪
  "password": "newpass123",      // ⚪ min 6
  "roleId": "uuid",              // ⚪ change role
  "isActive": false,             // ⚪
  "isVerified": true             // ⚪
}
```
### DELETE `/api/user/:id` — Delete (cascades to profile, student, faculty)

---

# 7. Profile (managed via User usually)

> Personal info. Usually auto-created via User. Standalone CRUD available for edge cases.

### POST `/api/profile` — Manual create (rare)
```json
{
  "userId": "uuid",                 // ✅ 🔗 User (must not already have profile)
  "firstName": "X",                 // ✅
  "lastName": "Y",                  // ✅
  // ... all other fields same as profile above (optional)
}
```

### GET `/api/profile` — List
### GET `/api/profile/:id` — Get by id
### GET `/api/profile/user/:userId` — **Get by userId** (useful!)
### PATCH `/api/profile/:id` — Update profile fields
```json
{
  "firstName": "Updated",        // ⚪
  "phone": "+880999",            // ⚪
  "designationId": "uuid",       // ⚪ 🔗
  // ... any profile field optional
}
```
### DELETE `/api/profile/:id` — Delete

---

# 8. Student (creates User + Profile + Student)

> Full admission flow in one request.

### POST `/api/student` — Admit a student

```json
{
  "user": {                                          // ✅ nested user data
    "email": "student@school.com",                   // ✅
    "password": "secret123",                         // ✅ min 6
    "institutionId": "uuid",                         // ✅ 🔗
    "roleId": "uuid-of-STUDENT-role",                // ✅ 🔗 must have userType=STUDENT
    "isActive": true,                                // ⚪
    "isVerified": false                              // ⚪
  },

  "profile": {                                       // ✅ nested profile data
    "firstName": "Karim",                            // ✅
    "lastName": "Ahmed",                             // ✅
    "middleName": "Md.",                             // ⚪
    "nickname": "Karim",                             // ⚪
    "designationId": "uuid",                         // ⚪ 🔗 e.g., "Class 10 Student"
    "dateOfBirth": "2010-05-15",                     // ⚪
    "gender": "MALE",                                // ⚪
    "bloodGroup": "B_POSITIVE",                      // ⚪
    "religion": "Islam",                             // ⚪
    "nationality": "Bangladeshi",                    // ⚪
    "photoUrl": "https://...",                       // ⚪
    "phone": "+880123456789",                        // ⚪
    "address": "Road 5, House 7",                    // ⚪
    "city": "Dhaka",                                 // ⚪
    "country": "Bangladesh",                         // ⚪
    "postalCode": "1209"                             // ⚪
  },

  "student": {                                       // ✅ nested student-specific data
    "admissionNumber": "ADM-2026-001",               // ✅ unique per institution
    "rollNumber": "10A-15",                          // ⚪
    "admissionDate": "2026-01-15",                   // ✅ ISO date
    "classGrade": "Class 10",                        // ✅ min 1
    "section": "A",                                  // ⚪
    "academicYear": "2026-2027",                     // ✅ min 4 chars
    "previousSchool": "Greenfield School",           // ⚪

    "fatherName": "Karim Ahmed Sr.",                 // ⚪
    "fatherPhone": "+880987654321",                  // ⚪
    "fatherOccupation": "Engineer",                  // ⚪
    "motherName": "Salma Ahmed",                     // ⚪
    "motherPhone": "+880987654322",                  // ⚪
    "motherOccupation": "Doctor",                    // ⚪
    "guardianName": "Karim Ahmed Sr.",               // ⚪
    "guardianPhone": "+880987654321",                // ⚪
    "guardianRelation": "Father",                    // ⚪
    "parentEmail": "father@email.com",               // ⚪ valid email

    "medicalConditions": "Asthma",                   // ⚪
    "allergies": "Peanuts",                          // ⚪

    "status": "ACTIVE"                               // ⚪ ACTIVE | INACTIVE | GRADUATED | TRANSFERRED | SUSPENDED | DROPPED_OUT (default ACTIVE)
  }
}
```

**What happens:**
1. Role looked up → must be `userType: STUDENT`
2. Transaction:
   - Create User (auto userType)
   - Create Profile (linked)
   - Create Student (linked, institutionId auto-copied)
   - Log to UserHistory
3. Returns User with `profile` + `student` + `role` nested.

### GET `/api/student` — List
### GET `/api/student/:id` — Get with user + profile + designation + institution
### PATCH `/api/student/:id` — Update student-only fields
```json
{
  "rollNumber": "10A-16",         // ⚪
  "classGrade": "Class 11",       // ⚪
  "section": "B",                 // ⚪
  "academicYear": "2027-2028",    // ⚪
  "fatherPhone": "+880999",       // ⚪
  "status": "GRADUATED"           // ⚪
  // ... any student field optional
}
```
### DELETE `/api/student/:id` — Delete

---

# 9. Faculty (creates User + Profile + Faculty)

> Full hire flow in one request.

### POST `/api/faculty` — Hire an faculty

```json
{
  "user": {                                          // ✅
    "email": "teacher@school.com",                   // ✅
    "password": "secret123",                         // ✅
    "institutionId": "uuid",                         // ✅
    "roleId": "uuid-of-TEACHER-role"                 // ✅ 🔗 must have userType=FACULTY/STAFF/MANAGEMENT
  },

  "profile": {                                       // ✅
    "firstName": "Karim",                            // ✅
    "lastName": "Ahmed",                             // ✅
    "designationId": "uuid",                         // ⚪ 🔗 e.g., "Senior Math Teacher"
    "dateOfBirth": "1985-03-20",                     // ⚪
    "gender": "MALE",                                // ⚪
    "maritalStatus": "MARRIED",                      // ⚪
    "phone": "+880123456789",                        // ⚪
    "address": "Road 5, House 7",                    // ⚪
    "city": "Dhaka"                                  // ⚪
    // ... rest optional
  },

  "faculty": {                                      // ✅
    "facultyId": "EMP-2026-007",                    // ✅ unique per institution
    "joiningDate": "2026-01-10",                     // ✅ ISO date
    "facultyType": "PERMANENT",                   // ✅ PERMANENT | CONTRACT | PART_TIME | GUEST | INTERN
    "department": "Mathematics",                     // ⚪
    "qualification": "M.Sc Mathematics, B.Ed",       // ⚪
    "specialization": "Algebra",                     // ⚪
    "experienceYears": 8,                            // ⚪ >= 0

    "basicSalary": 45000,                            // ⚪ >= 0
    "bankName": "Sonali Bank",                       // ⚪
    "bankAccount": "0123456789",                     // ⚪
    "bankBranch": "Dhanmondi",                       // ⚪
    "panNumber": "ABCDE1234F",                       // ⚪

    "status": "ACTIVE"                               // ⚪ ACTIVE | ON_LEAVE | TERMINATED | RETIRED | RESIGNED
  }
}
```

### GET `/api/faculty` — List
### GET `/api/faculty/:id` — Get with user + profile + designation + institution
### PATCH `/api/faculty/:id` — Update faculty fields
```json
{
  "department": "Physics",        // ⚪
  "basicSalary": 50000,           // ⚪
  "status": "ON_LEAVE"            // ⚪
  // ... any field optional
}
```
### DELETE `/api/faculty/:id` — Delete

---

# 10. Blog (tenant-scoped notice / news)

### POST `/api/blog` — Create

```json
{
  "title": "Annual Sports Day",                // ✅ min 3 chars
  "content": "Join us for the annual sports day on Jan 15...", // ✅ min 10 chars
  "institutionId": "uuid",                     // ✅ 🔗 Institution
  "authorId": "uuid-of-user",                  // ⚪ 🔗 User (null = anonymous)
  "categoryId": "uuid-of-category"             // ⚪ 🔗 Category
}
```

### GET `/api/blog` — List with author + category
### GET `/api/blog/:id` — Get one
### PATCH `/api/blog/:id` — Update
```json
{
  "title": "Updated title",      // ⚪
  "content": "Updated content",  // ⚪
  "categoryId": "uuid"           // ⚪
}
```
### DELETE `/api/blog/:id` — Delete

---

# 11. Category (blog categorization)

### POST `/api/category` — Create

```json
{
  "name": "Sports",                          // ✅ unique per institution, min 2
  "institutionId": "uuid",                   // ✅ 🔗 Institution
  "description": "Sports related notices",   // ⚪
  "icon": "⚽",                              // ⚪
  "status": true                             // ⚪ default true
}
```

### GET `/api/category` — List
### PATCH `/api/category/:id` — Update
### DELETE `/api/category/:id` — Delete

---

## Frontend Onboarding Flow

Typical SaaS sign-up flow for a new school:

```
1. POST /api/institution-type      → ensures "SCHOOL" type exists (one-time setup)
2. POST /api/institution            → onboard "Dhaka Public School"
3. POST /api/role                   → create "ADMIN" role (userType=MANAGEMENT)
4. POST /api/role                   → create "TEACHER" role (userType=FACULTY)
5. POST /api/role                   → create "STUDENT" role (userType=STUDENT)
6. POST /api/permission             → create basic permissions
7. POST /api/role/:id/permissions   → assign permissions to roles
8. POST /api/designation            → create "Principal", "Senior Teacher" designations
9. POST /api/user                   → create first ADMIN user (with profile)
10. (Later) POST /api/student       → admit students
11. (Later) POST /api/faculty      → hire teachers/staff
```

---

## Common Errors

| Status | When |
|--------|------|
| `400` | Validation failed (check `message` array for details) |
| `404` | Resource not found by ID |
| `409` | Unique constraint violation (e.g., duplicate email/slug) |
| `500` | Server / DB error (check logs) |

### Example validation error response

```json
{
  "success": false,
  "statusCode": 400,
  "message": [
    "user.email must be an email",
    "user.password must be longer than or equal to 6 characters",
    "student.admissionNumber should not be empty"
  ],
  "error": "Bad Request",
  "path": "/api/student",
  "timestamp": "2026-06-27T12:00:00.000Z"
}
```

---

## Enums Reference

| Enum | Values |
|------|--------|
| `UserType` | STUDENT, FACULTY, STAFF, MANAGEMENT |
| `Gender` | MALE, FEMALE, OTHER |
| `BloodGroup` | A_POSITIVE, A_NEGATIVE, B_POSITIVE, B_NEGATIVE, O_POSITIVE, O_NEGATIVE, AB_POSITIVE, AB_NEGATIVE |
| `MaritalStatus` | SINGLE, MARRIED, DIVORCED, WIDOWED |
| `FacultyType` | PERMANENT, CONTRACT, PART_TIME, GUEST, INTERN |
| `StudentStatus` | ACTIVE, INACTIVE, GRADUATED, TRANSFERRED, SUSPENDED, DROPPED_OUT |
| `FacultyStatus` | ACTIVE, ON_LEAVE, TERMINATED, RETIRED, RESIGNED |

---

## Tips for Frontend

1. **Always send ISO date strings:** `"2026-01-15"` or `"2026-01-15T10:30:00.000Z"` for date fields. Server auto-parses to Date.
2. **Boolean values:** Send actual `true`/`false`, NOT `"true"`/`"false"` strings.
3. **Numbers:** Send actual numbers, NOT strings.
4. **Enums:** Send EXACT uppercase value (e.g., `"MALE"`, not `"male"`).
5. **UUIDs:** Always 36-char format `"550e8400-e29b-41d4-a716-446655440000"`. Get from previous create responses.
6. **Pagination:** Always check `meta.totalPages` before requesting next page.
7. **Search:** Case-insensitive partial match across configured fields per module.
8. **Empty filter params:** Don't send `""` — omit the key entirely.
