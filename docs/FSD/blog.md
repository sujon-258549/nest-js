# Blog Module

## Purpose

Tenant-scoped blog / news / announcement system. Each institution has its own blogs. Useful for notices, articles, event posts.

## Schema

```prisma
model Blog {
  id            String   @id @default(uuid())
  title         String
  content       String
  authorId      String?              // → User (optional, may be anonymous)
  institutionId String
  categoryId    String?              // → Category (optional)
  createdAt     DateTime
  updatedAt     DateTime
}
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/blog` | Create |
| GET | `/api/blog` | List (paginated, with author + category) |
| GET | `/api/blog/:id` | Get one |
| PATCH | `/api/blog/:id` | Update |
| DELETE | `/api/blog/:id` | Delete |

## DTO

### CreateBlogDto

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| title | string | ✅ | min 3 |
| content | string | ✅ | min 10 |
| institutionId | UUID | ✅ | - |
| authorId | UUID | ❌ | optional author |
| categoryId | UUID | ❌ | optional category |

## Search Fields

`title`, `content`

## Dependencies

- Institution
- User (optional author)
- Category (optional)

## Business Logic

- Author optional — supports anonymous notices / system-generated posts
- Category optional
- Deleting author sets `authorId` to null (SetNull)
- Deleting category sets `categoryId` to null (SetNull)
- Deleting institution cascades to all its blogs

## Future Enhancements

- Rich text / Markdown rendering
- Featured image upload
- Publish/draft status
- Comments
- Tags
- View count
- Reactions/likes
- Pinned posts
- Scheduled publishing
