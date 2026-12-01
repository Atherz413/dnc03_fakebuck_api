# POST /auth/register

Create a new user account.

> **Status: implemented.** Every response below is what the route returns today. The `500` has not been exercised.

| | |
|---|---|
| **Method** | `POST` |
| **Path** | `/auth/register` |
| **Auth** | None (public) |
| **Content-Type** | `application/json` |

## Request body

| Field | Type | Required | Rules |
|---|---|---|---|
| `email` | string | yes | Valid email address. Trimmed and lower-cased before it is checked and stored. Must not already be registered. |
| `password` | string | yes | 8 to 72 characters. Plain text; hashed with argon2id before it is stored. |

Unknown fields are ignored.

```json
{
  "email": "jane@example.com",
  "password": "correct-horse-battery-staple"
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
    "displayName": null,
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
      { "field": "password", "message": "Password must be at least 8 characters" }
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
| `password` | Shorter than 8 characters | `Password must be at least 8 characters` |
| `password` | Longer than 72 characters | `Password must be at most 72 characters` |

When the body itself is the problem, there is no field to point at: `message` gives the reason and `details` is omitted.

| Problem | `message` |
|---|---|
| No body sent | `Request body is required` |
| Body is JSON but not an object (e.g. an array) | `Request body must be a JSON object` |

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request body is required"
  }
}
```

### 400 Bad Request: invalid JSON

The body cannot be parsed as JSON (for example a trailing comma or a missing quote). A bare `null` body is also answered this way. No `details` are returned.

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Request body is not valid JSON"
  }
}
```

### 409 Conflict

An account with this email already exists. Emails are compared after trimming and lower-casing, so `Jane@Example.com ` conflicts with `jane@example.com`.

This answer tells the caller that the email has an account. That is accepted for now; rate limiting on this route is planned.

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
| 400 | `VALIDATION_ERROR` | Body is missing, is not a JSON object, is missing a required field, or breaks a rule. |
| 409 | `EMAIL_ALREADY_REGISTERED` | Email is already in use. |
| 500 | `INTERNAL_ERROR` | Unexpected server error. |

## Open questions

- Whether registration also signs the user in and returns a token.
- Whether the `{ data }` envelope moves from this controller into a response interceptor once more routes use it.
