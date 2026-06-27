# Functional Specification Documents — Per Module

This folder contains detailed FSD per module. Each document describes the module's purpose, schema, API endpoints, validation rules, dependencies, and business logic.

## Index

### Tenant & Auth
- [institution-type.md](institution-type.md) — Institution types (SCHOOL, COLLEGE, etc.)
- [institution.md](institution.md) — Multi-tenant institution management
- [user.md](user.md) — Auth account (email/password)
- [profile.md](profile.md) — Shared personal info
- [role.md](role.md) — RBAC roles
- [permission.md](permission.md) — Granular permissions
- [designation.md](designation.md) — Faculty job titles

### Operations
- [student.md](student.md) — Student lifecycle
- [faculty.md](faculty.md) — Teachers + staff
- [blog.md](blog.md) — Tenant-scoped blog/news
- [category.md](category.md) — Blog categorization

### Planning (not yet implemented)
- [auth.md](auth.md) — JWT auth flow (planned)

---

## FSD template

Each module doc follows this structure:

```
# Module Name

## Purpose
## Schema
## DTO Fields
## API Endpoints
## Validation Rules
## Dependencies
## Business Logic
## Future Enhancements
```
