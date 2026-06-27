# Functional Specification Document (FSD)

## Smart Education Management Platform — SaaS

**Version:** 0.1.0
**Last Updated:** 2026-06-27
**Project Type:** Multi-tenant SaaS REST API
**Target Users:** Schools, Colleges, Universities

---

## Table of Contents

1. [Overview](#1-overview)
2. [Goals & Objectives](#2-goals--objectives)
3. [Architecture](#3-architecture)
4. [User Roles](#4-user-roles)
5. [Core Modules (Phase 1)](#5-core-modules-phase-1)
6. [Data Models](#6-data-models)
7. [Multi-Tenancy Strategy](#7-multi-tenancy-strategy)
8. [Authentication & Authorization (RBAC)](#8-authentication--authorization-rbac)
9. [API Conventions](#9-api-conventions)
10. [Future Roadmap (Phase 2+)](#10-future-roadmap-phase-2)

---

## 1. Overview

**Smart Education Management Platform** is a multi-tenant SaaS application that helps educational institutions (schools, colleges, universities) manage their day-to-day administrative operations through a unified REST API.

Each tenant (institution) has isolated data — students, faculties, blogs, categories — under a single platform deployment.

### Key Capabilities (Phase 1)

- Tenant (institution) onboarding
- Student lifecycle management (admission → graduation)
- Faculty management (teachers + non-teaching staff)
- Role-based access control with custom permissions
- Designation-based faculty hierarchy
- Multi-tenant blog/notice system with categories

---

## 2. Goals & Objectives

| # | Goal |
|---|------|
| G1 | Single deployment serves multiple institutions (SaaS) |
| G2 | Strict data isolation per institution |
| G3 | Granular permission system (not just role-based) |
| G4 | Comprehensive student data capture (academic + personal + guardian + medical) |
| G5 | Faculty management with designation + payroll basics |
| G6 | Consistent JSON response/error format for all endpoints |
| G7 | Production-ready validation, pagination, search, filtering |

---

## 3. Architecture

### Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | NestJS 11 (TypeScript) |
| **ORM** | Prisma 7 |
| **Database** | PostgreSQL 18 |
| **Auth** | JWT (planned) |
| **Validation** | class-validator + class-transformer |
| **Deployment** | Single Node.js instance (horizontally scalable) |

### High-level Flow

```
Client (Web/Mobile)
       ↓ HTTPS
NestJS API (/api/*)
   ├── Global ValidationPipe
   ├── Global ResponseInterceptor
   ├── Global ExceptionFilter
   └── Modules (User, Student, Faculty, ...)
       ↓
   PrismaService (PostgreSQL + pg adapter)
       ↓
   PostgreSQL (multi-tenant: row-level via institutionId)
```

---

## 4. User Roles

Roles are stored in the `roles` table (not enum) so each institution can extend or customize them.

### System Roles (seeded)

| Role | Scope | Description |
|------|-------|-------------|
| `SUPER_ADMIN` | Platform | Manages all institutions; platform-level access |
| `ADMIN` | Institution | Full access within one institution |
| `TEACHER` | Institution | Class management, results, attendance |
| `STUDENT` | Institution | View own profile, results, fees |
| `PARENT` | Institution | View linked student data |
| `ACCOUNTANT` | Institution | Fee management |
| `LIBRARIAN` | Institution | Library module (future) |
| `STAFF` | Institution | Non-teaching staff |

### Designation (under Faculty)

Designations are job titles within an institution (not auth roles).

| Designation | Example |
|-------------|---------|
| Principal | Top of academic hierarchy |
| Vice Principal | Second-in-command |
| Head of Department | Department head |
| Senior Teacher | Experienced teaching staff |
| Junior Teacher | New teaching staff |
| Accountant | Finance staff |
| Librarian | Library staff |
| Office Assistant | Administrative staff |

---

## 5. Core Modules (Phase 1)

| # | Module | Description | Status |
|---|--------|-------------|--------|
| 1 | **Institution** | Tenant management (signup, profile) | 🔄 Planned |
| 2 | **User** | Auth account (email/password) | ✅ Schema ready |
| 3 | **Role** | RBAC role definitions | ✅ Schema ready |
| 4 | **Permission** | Granular permissions (e.g., `student.create`) | ✅ Schema ready |
| 5 | **Designation** | Job titles for faculties | ✅ Schema ready |
| 6 | **Student** | Student profile + academic + guardian | ✅ Schema ready |
| 7 | **Faculty** | Teachers + non-teaching staff | ✅ Schema ready |
| 8 | **Blog** | Announcements / news per institution | ✅ Schema ready |
| 9 | **Category** | Blog/notice categorization | ✅ Schema ready |

---

## 6. Data Models

### 6.1 Institution (Tenant)

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | PK |
| name | String | Institution name |
| type | Enum | SCHOOL / COLLEGE / UNIVERSITY |
| slug | String | Unique URL/subdomain identifier |
| email | String | Primary contact email |
| phone | String? | Optional |
| address, logo, website | String? | Optional |
| status | Boolean | Active flag |

### 6.2 User (Auth account — minimal, pure auth)

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | PK |
| email | String | Unique global |
| password | String | Hashed |
| isActive | Boolean | Account status |
| isVerified | Boolean | Email verified |
| lastLoginAt | DateTime? | Audit |
| institutionId | UUID FK | Tenant |
| roleId | UUID FK | Role |
| → profile | Relation 1-1 | Personal info (Profile model) |

**Design rule:** User contains ONLY auth-relevant fields. All personal info (name, DOB, contact, address) lives in **Profile**.

### 6.2b Profile (Shared personal info)

Used by ALL users (admin, teacher, student, parent, staff).

| Group | Fields |
|-------|--------|
| **Identity** | firstName, lastName, middleName, nickname |
| **Personal** | dateOfBirth, gender, bloodGroup, maritalStatus, religion, nationality, photoUrl, bio |
| **Contact** | phone, alternatePhone, emergencyContact, address, city, state, country, postalCode |
| **Relations** | userId (1-1), student (1-1), faculty (1-1) |

**Design rule:** Profile is the **only** place common personal fields live. Student/Faculty never duplicate them.

### 6.3 Role

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | PK |
| name | String | SUPER_ADMIN, TEACHER, etc. |
| description | String? | Optional |
| isSystem | Boolean | true = global; false = tenant-specific |
| institutionId | UUID? | Null for system roles |
| → permissions | M-M via RolePermission | |

### 6.4 Permission

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | PK |
| name | String | `<module>.<action>` (e.g., `student.create`) |
| module | String | "student", "fee", etc. |
| action | String | "create", "read", "update", "delete" |
| description | String? | Optional |

### 6.5 RolePermission (Join)

Many-to-many between Role and Permission.

### 6.6 Designation

| Field | Type | Notes |
|-------|------|-------|
| id | UUID | PK |
| name | String | Principal, Senior Teacher, etc. |
| institutionId | UUID FK | Tenant-specific |

### 6.7 Student (role-specific data only)

Personal info → use Profile. Auth → use User.

| Group | Fields |
|-------|--------|
| **Academic Identity** | admissionNumber (unique per institution), rollNumber |
| **Academic** | admissionDate, classGrade, section, academicYear, previousSchool |
| **Guardian** | fatherName/Phone/Occupation, motherName/Phone/Occupation, guardianName/Phone/Relation, parentEmail |
| **Medical** | medicalConditions, allergies |
| **Status** | ACTIVE, INACTIVE, GRADUATED, TRANSFERRED, SUSPENDED, DROPPED_OUT |
| **Relations** | profileId (1-1), institutionId |

### 6.8 Faculty (role-specific data only)

Personal info → use Profile. Auth → use User.

| Group | Fields |
|-------|--------|
| **Professional Identity** | facultyId (unique per institution) |
| **Professional** | joiningDate, facultyType, department, qualification, specialization, experienceYears |
| **Salary** | basicSalary (Decimal), bankName, bankAccount, bankBranch, panNumber |
| **Status** | ACTIVE, ON_LEAVE, TERMINATED, RETIRED, RESIGNED |
| **Relations** | profileId (1-1), institutionId, designationId |

### 6.9 Blog & Category

Tenant-scoped content. Blog has optional author (User), optional category, required institutionId.

---

## 7. Multi-Tenancy Strategy

**Approach:** Shared database, shared schema, **row-level isolation** via `institutionId`.

### Rules

1. Every "business" table (Student, Faculty, Blog, Category, Designation) **must have `institutionId`**.
2. Every list query **must filter by `institutionId`** of the authenticated user.
3. A user logs in → their `institutionId` is in JWT → every query is auto-scoped.
4. `SUPER_ADMIN` (system role) bypasses tenant filter.
5. Cross-tenant data access is forbidden at the service layer (enforced by guards).

### Why this approach?

| Pro | Con |
|-----|-----|
| Single DB to maintain | Risk of accidental data leak if filter forgotten |
| Cheap to operate | Backups are shared |
| Easy to add tenants | Schema migrations affect everyone |

For initial SaaS phase, this is the recommended pattern. Larger tenants can later be moved to dedicated databases (sharding).

---

## 8. Authentication & Authorization (RBAC)

### 8.1 Authentication Flow (planned)

1. `POST /api/auth/login` → email + password
2. Server validates → issues JWT with `{ userId, institutionId, roleId }`
3. Client sends JWT in `Authorization: Bearer <token>` header
4. `JwtAuthGuard` validates token, attaches `request.user`

### 8.2 RBAC Three-Tier Model

```
User → assigned ONE Role → Role has MANY Permissions
```

```
User                    Role                  Permission
┌──────────┐         ┌──────────┐          ┌─────────────────┐
│ id       │         │ id       │          │ name            │
│ roleId   │────────▶│ name     │◀────M:M──│ ("student.read")│
│ instId   │         │ instId   │  via     │ module          │
└──────────┘         └──────────┘  Role-   │ action          │
                                   Permis- └─────────────────┘
                                   sion
```

### 8.3 Permission naming convention

`<module>.<action>`

| Module | Actions |
|--------|---------|
| student | create, read, update, delete, export |
| faculty | create, read, update, delete |
| result | create, read, publish, delete |
| fee | create, read, collect, refund |
| attendance | mark, view, edit |
| blog | create, publish, delete |

Seed example:

```ts
const permissions = [
  { name: 'student.create', module: 'student', action: 'create' },
  { name: 'student.read',   module: 'student', action: 'read' },
  // ...
];
```

### 8.4 Permission check (planned)

```ts
@RequirePermission('student.create')
@Post()
create(@Body() dto: CreateStudentDto) { ... }
```

Guard checks `request.user.role.permissions` for the required permission.

---

## 9. API Conventions

### 9.1 URL Structure

```
/api/<resource>           List + Create
/api/<resource>/:id       Read + Update + Delete
```

Examples:
- `POST /api/student`
- `GET /api/student?page=1&limit=10`
- `GET /api/student/:id`
- `PATCH /api/student/:id`
- `DELETE /api/student/:id`

### 9.2 Response Format

**Success:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Students retrieved successfully",
  "data": [ /* ... */ ],
  "meta": { "total": 50, "page": 1, "limit": 10, "totalPages": 5, ... }
}
```

**Error:**
```json
{
  "success": false,
  "statusCode": 400,
  "message": ["dateOfBirth must be a valid date"],
  "error": "Bad Request",
  "path": "/api/student",
  "timestamp": "2026-06-27T12:00:00.000Z"
}
```

### 9.3 Query Parameters (list endpoints)

| Param | Default | Description |
|-------|---------|-------------|
| page | 1 | Page number |
| limit | 10 | Page size (max 100) |
| search | - | Full-text search |
| sortBy | createdAt | Sort field |
| order | desc | asc / desc |
| startDate | - | createdAt >= |
| endDate | - | createdAt <= |

---

## 10. Future Roadmap (Phase 2+)

### Phase 2 — Academic Core

- **Class / Section** — academic class management
- **Subject / Course** — subject catalog
- **Enrollment** — student-to-class mapping
- **Timetable** — class schedule

### Phase 3 — Day-to-Day Operations

- **Attendance** — daily/period attendance for students + staff
- **Exam** — exam scheduling
- **Result** — marks, grades, GPA, transcripts
- **Assignment / Homework** — submission + grading

### Phase 4 — Finance

- **Fee Structure** — class-wise fee setup
- **Fee Collection** — invoices, payments, dues
- **Payroll** — faculty salary disbursement

### Phase 5 — Communication & Resources

- **Notice / Announcements** — institution-wide circulars
- **Library** — books, issue, return, fines
- **Hostel** — room allocation, attendance
- **Transport** — bus routes, student mapping

### Phase 6 — Advanced

- **Reports & Analytics** — academic performance dashboards
- **Parent Portal** — dedicated parent app
- **Mobile App** — student/parent mobile clients
- **Integrations** — SMS, email, payment gateways

---

## Appendix A — Glossary

| Term | Definition |
|------|------------|
| **Tenant** | An institution using the platform |
| **SaaS** | Software-as-a-Service |
| **RBAC** | Role-Based Access Control |
| **JWT** | JSON Web Token |
| **DTO** | Data Transfer Object |
| **FSD** | Functional Specification Document |
| **CRUD** | Create, Read, Update, Delete |

---

## Appendix B — Schema Reference

See [prisma/schema.prisma](../prisma/schema.prisma) for the live schema.

## Appendix C — Sample Migration Path

If pivoting from the existing `User`-only schema (with enum role):

```bash
# 1. Reset database (WARNING: deletes all data)
npx prisma migrate reset

# 2. Apply new schema migration
npm run migrate -- --name init_education_platform

# 3. Generate Prisma client
npm run generate

# 4. Seed system roles + permissions
node prisma/seed.ts   # (to be created)
```

⚠️ **Data loss warning:** Moving from enum-based role to model-based role + adding `institutionId` to all tables is a breaking schema change. Plan migration carefully.
