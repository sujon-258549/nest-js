# Postman Collection

## How to import

1. Open **Postman**
2. Click **Import** (top-left)
3. Drag `Smart-Education-Platform.postman_collection.json` into the modal
4. Click **Import**

## Folders (11 total)

| # | Folder | Endpoints |
|---|--------|-----------|
| 01 | Institution Type | 5 (CRUD) |
| 02 | Institution | 5 (CRUD) |
| 03 | Role | 8 (CRUD + 3 sample roles + assign-permissions) |
| 04 | Permission | 5 (CRUD) |
| 05 | Designation | 5 (CRUD) |
| 06 | User | 5 (CRUD with auto-Profile) |
| 07 | Profile | 5 |
| 08 | Student | 5 (full admission flow nested) |
| 09 | Faculty | 5 (full hire flow nested) |
| 10 | Blog | 5 (CRUD) |
| 11 | Category | 5 (CRUD) |

## Collection Variables

After import, set these variables (Collection → Variables tab):

| Variable | When to set |
|----------|-------------|
| `baseUrl` | Already set: `http://localhost:5001/api` (change for prod) |
| `institutionTypeId` | After "Create Institution Type" — copy `data.id` from response |
| `institutionId` | After "Create Institution" |
| `studentRoleId` | After creating STUDENT role |
| `teacherRoleId` | After creating TEACHER role |
| `adminRoleId` | After creating ADMIN role |
| `permissionId` | After "Create Permission" |
| `designationId` | After "Create Designation" |
| `userId` | After "Create User" |
| `profileId` | After user creation, from `data.profile.id` |
| `studentId` | After "Admit Student" |
| `facultyId` | After "Hire Faculty" |
| `blogId` | After "Create Blog" |
| `categoryId` | After "Create Category" |

## Recommended Run Order (full onboarding)

```
1. 01 → Create Institution Type (SCHOOL)
2. 02 → Create Institution         (save institutionId)
3. 03 → Create Role (Admin)        (save adminRoleId)
4. 03 → Create Role (Teacher)      (save teacherRoleId)
5. 03 → Create Role (Student)      (save studentRoleId)
6. 04 → Create Permission          (save permissionId)
7. 03 → Assign Permissions to Role
8. 05 → Create Designation         (save designationId)
9. 06 → Create User + Profile      (save userId)
10. 08 → Admit Student              (save studentId)
11. 09 → Hire Faculty              (save facultyId)
12. 11 → Create Category            (save categoryId)
13. 10 → Create Blog                (save blogId)
```

## Auto-extract IDs to variables (Postman Tests tab)

To automate variable saving, paste this into the **Tests** tab of each "Create X" request:

```js
const response = pm.response.json();
if (response.success && response.data?.id) {
  pm.collectionVariables.set("institutionId", response.data.id);
  // change variable name per request
}
```

Or for user creation (extracts user + profile):
```js
const r = pm.response.json();
if (r.success) {
  pm.collectionVariables.set("userId", r.data.id);
  pm.collectionVariables.set("profileId", r.data.profile.id);
}
```
