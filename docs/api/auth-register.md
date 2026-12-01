# POST /auth/register

Create a new user account.

> **Status: draft.** The route exists but does not read the body, validate it or save anything yet; it returns `201` with an empty body. The contract below is the target and may change.

| | |
|---|---|
| **Method** | `POST` |
| **Path** | `/auth/register` |
| **Auth** | None (public) |
| **Content-Type** | `application/json` |

## Request body

| Field | Type | Required | Rules |
|---|---|---|---|
| `email` | string | yes | Valid email address. Must not already be registered. |
| `password` | string | yes | Plain-text password, hashed before it is stored. Minimum length to be decided. |
| `displayName` | string | no | Name shown on the profile. |

Unknown fields are ignored.

```json
{
  "email": "jane@example.com",
  "password": "correct-horse-battery-staple",
  "displayName": "Jane Doe"
}
```

## Responses

### 201 Created

The user was created. The user is wrapped in `data`, which holds exactly these fields and nothing else (the password hash is never returned):

| Field | Type | Notes |
|---|---|---|
| `id` | string | UUID v7 |
| `email` | string | |
| `displayName` | string \| null | |
| `bio` | string \| null | |
| `profileImageUrl` | string \| null | |
| `coverImageUrl` | string \| null | |
| `createdAt` | string | ISO 8601, UTC |
| `updatedAt` | string | ISO 8601, UTC |

```json
{
  "data": {
    "id": "0193a7f2-6c1e-7b3a-9f4d-2e8c1a5b7d90",
    "email": "jane@example.com",
    "displayName": "Jane Doe",
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": null,
    "createdAt": "2026-12-01T05:30:00.000Z",
    "updatedAt": "2026-12-01T05:30:00.000Z"
  }
}
```

### Error format

Every error is wrapped in `error`:

| Field | Type | Required | Notes |
|---|---|---|---|
| `code` | string | yes | Stable, machine-readable `UPPER_SNAKE_CASE` code. Clients branch on this. |
| `message` | string | yes | Human-readable summary. For display or logs; clients should not parse it. |
| `details` | array | no | Optional. Present only when there is more to say, such as which fields failed validation; otherwise omitted. |

For validation errors, `details` lists one entry per problem:

| Field | Type | Notes |
|---|---|---|
| `field` | string | Path to the field in the request body, dot-separated for nested fields (e.g. `address.city`, `tags.0`). |
| `message` | string | Human-readable reason for this field. |

A field can appear more than once if it breaks several rules.

### 400 Bad Request: validation failed

The body is valid JSON but is missing a required field or a field breaks a rule.

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Invalid email address" },
      { "field": "password", "message": "Too small: expected string to have >=8 characters" },
      { "field": "password", "message": "Invalid string: must match pattern /\\d/" }
    ]
  }
}
```

### 400 Bad Request: invalid JSON

The body cannot be parsed as JSON (for example a trailing comma or a missing quote). No `details` are returned.

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Request body is not valid JSON"
  }
}
```

### 409 Conflict

An account with this email already exists.

```json
{
  "error": {
    "code": "EMAIL_ALREADY_REGISTERED",
    "message": "Email is already registered"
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
| 400 | `VALIDATION_ERROR` | Body is valid JSON but is missing a required field or breaks a rule. |
| 409 | `EMAIL_ALREADY_REGISTERED` | Email is already in use. |
| 500 | `INTERNAL_ERROR` | Unexpected server error. |

## Open questions

- Minimum (and maximum) password length.
- Whether `email` is normalized (trimmed, lower-cased) before the uniqueness check.
- Whether registration also signs the user in and returns a token.
- The `{ data }` / `{ error }` envelopes are not Nest's default shape; they need a response interceptor and a global exception filter, which do not exist yet.
