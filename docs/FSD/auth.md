# Auth Module (Planned)

## Purpose

Not yet implemented. Will provide JWT-based authentication and authorization for the platform.

## Planned Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Public sign-up (institution-bound) |
| POST | `/api/auth/login` | Email + password → JWT |
| POST | `/api/auth/refresh` | Refresh expired access token |
| POST | `/api/auth/logout` | Invalidate refresh token |
| POST | `/api/auth/forgot-password` | Send reset email |
| POST | `/api/auth/reset-password` | Reset with token |
| GET | `/api/auth/me` | Current user info |

## Planned Components

### `JwtAuthGuard`
Validates JWT on every protected route. Attaches `request.user` with `{ userId, institutionId, roleId }`.

### `PermissionsGuard`
Reads `@RequirePermission('student.create')` decorator, checks user's role permissions.

### `JwtStrategy`
Passport strategy for JWT validation.

### `BcryptHelper`
Password hashing / comparison utility.

## Planned Flow

```
1. Client → POST /auth/login { email, password }
2. AuthService:
   - Find user by email
   - Compare password (bcrypt)
   - Generate JWT { userId, institutionId, roleId }
   - Generate refresh token (stored in DB)
3. Response: { accessToken, refreshToken }
4. Client stores tokens, sends Authorization: Bearer <accessToken>
5. JwtAuthGuard validates on every request
6. PermissionsGuard checks per-endpoint permissions
```

## Required Packages (to install later)

```bash
npm install @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt
npm install -D @types/passport-jwt @types/bcrypt
```

## Security Notes

- Passwords ALWAYS hashed with bcrypt (cost factor ≥ 10)
- JWT secret in env var (`JWT_SECRET`)
- Access token TTL: 15 minutes
- Refresh token TTL: 7 days, rotated on use
- Tenant isolation enforced in every service layer
- Rate limiting on `/auth/login` (5 attempts / 15 min)

## Future Enhancements

- 2FA (TOTP)
- OAuth (Google, Microsoft)
- Magic link login
- Device tracking
- Session listing / revocation
