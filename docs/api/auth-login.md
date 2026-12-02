# POST /auth/login

Sign in with email and password and receive an access token.

> **Status: implemented.** Every response below is what the route returns today. The `500` has not been exercised. No route checks the access token yet; see [Open questions](#open-questions).

| | |
|---|---|
| **Method** | `POST` |
| **Path** | `/auth/login` |
| **Auth** | None (public) |
| **Content-Type** | `application/json` |

## Request body

| Field | Type | Required | Rules |
|---|---|---|---|
| `email` | string | yes | Valid email address. Trimmed and lower-cased before lookup, as in [`POST /auth/register`](auth-register.md). |
| `password` | string | yes | At most 72 characters. No minimum length is checked here, so a password created under an older, shorter rule still works. |

Unknown fields are ignored.

```json
{
  "email": "jane@example.com",
  "password": "correct-horse-battery-staple"
}
```

## Responses

### 200 OK

The email and password match an account. Signing in creates nothing, so the status is `200`, not `201`.

The result is wrapped in `data`:

| Field | Type | Notes |
|---|---|---|
| `accessToken` | string | A JWT signed with HS256, whose `sub` claim is the user's `id`. Send it on later requests as `Authorization: Bearer <accessToken>`. Clients should treat it as opaque and not read its claims. |
| `tokenType` | string | Always `Bearer`. |
| `expiresIn` | number | Seconds until `accessToken` expires. Set by the server's `JWT_EXPIRES_IN`; `900` (15 minutes) by default. There is no refresh token: sign in again when it expires. |
| `user` | object | The signed-in user, with the same fields as the `data` of a `201` from [`POST /auth/register`](auth-register.md#201-created). The password hash is never returned. |

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "tokenType": "Bearer",
    "expiresIn": 900,
    "user": {
      "id": "0193a7f2-6c1e-7b3a-9f4d-2e8c1a5b7d90",
      "email": "jane@example.com",
      "displayName": null,
      "bio": null,
      "profileImageUrl": null,
      "coverImageUrl": null,
      "createdAt": "2026-12-01T05:30:00.000Z",
      "updatedAt": "2026-12-01T05:30:00.000Z"
    }
  }
}
```

### Error format

Errors use the same `{ error: { code, message, details? } }` envelope as [`POST /auth/register`](auth-register.md#error-format).

### 400 Bad Request: validation failed

The body is missing a field or a field breaks a rule.

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Invalid email address" },
      { "field": "password", "message": "Password is required" }
    ]
  }
}
```

Messages per field:

| Field | Problem | `message` |
|---|---|---|
| `email` | Missing | `Email is required` |
| `email` | Not a string | `Email must be a string` |
| `email` | Not a valid address | `Invalid email address` |
| `password` | Missing | `Password is required` |
| `password` | Not a string | `Password must be a string` |
| `password` | Longer than 72 characters | `Password must be at most 72 characters` |

When the body itself is the problem, `details` is omitted:

| Problem | `message` |
|---|---|
| No body sent | `Request body is required` |
| Body is JSON but not an object (e.g. an array) | `Request body must be a JSON object` |

### 400 Bad Request: invalid JSON

The body cannot be parsed as JSON. No `details` are returned.

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Request body is not valid JSON"
  }
}
```

### 401 Unauthorized

The email has no account, or the password is wrong. Both cases get exactly the same answer, and take the same time, so this route does not reveal which emails are registered.

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Email or password is incorrect"
  }
}
```

### 500 Internal Server Error

Unexpected server error, such as the database being unreachable. No internal details are returned.

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Internal server error"
  }
}
```

### Error codes

| HTTP status | `code` | When |
|---|---|---|
| 400 | `INVALID_JSON` | Body is not valid JSON. |
| 400 | `VALIDATION_ERROR` | Body is missing, is not a JSON object, is missing a required field, or breaks a rule. |
| 401 | `INVALID_CREDENTIALS` | Unknown email or wrong password. |
| 500 | `INTERNAL_ERROR` | Unexpected server error. |

## Open questions

- Protected routes: no route checks `Authorization: Bearer` yet, so the token is issued but not used.
- Refresh tokens: whether login also returns a refresh token, and whether it goes in the body or an `HttpOnly` cookie.
- Rate limiting: how many attempts per email and per IP, and the `429` response body.
- Whether [`POST /auth/register`](auth-register.md) should also return a token, with the same `data` shape as this route.
