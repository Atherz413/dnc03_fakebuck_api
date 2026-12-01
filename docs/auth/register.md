# Register

สมัครสมาชิกใหม่ด้วยอีเมลและรหัสผ่าน

> **สถานะ:** ฉบับร่าง ตอนนี้มีแค่ route ที่ตอบ `201` โดยไม่มี body ส่วนอื่นในเอกสารนี้ยังไม่ได้ implement

## Endpoint

| | |
|---|---|
| Method | `POST` |
| Path | `/auth/register` |
| Content-Type | `application/json` |
| Authentication | ไม่ต้องใช้ |

## Request body

| Field | Type | Required | เงื่อนไข |
|---|---|---|---|
| `email` | string | ใช่ | รูปแบบอีเมลถูกต้อง และไม่ซ้ำกับผู้ใช้อื่น ระบบแปลงเป็นตัวพิมพ์เล็กก่อนบันทึก |
| `password` | string | ใช่ | 8–128 ตัวอักษร |

Field อื่นที่ส่งมาจะถูกตัดทิ้ง

```json
{
  "email": "john@example.com",
  "password": "P@ssw0rd123"
}
```

## Responses

| Status | `error.code` | ความหมาย |
|---|---|---|
| [`201 Created`](#201-created) | – | สมัครสำเร็จ |
| [`400 Bad Request`](#400-bad-request) | `VALIDATION_ERROR` | ข้อมูลไม่ผ่านเงื่อนไข |
| [`400 Bad Request`](#400-bad-request) | `INVALID_JSON` | JSON ผิดรูปแบบ |
| [`409 Conflict`](#409-conflict) | `EMAIL_ALREADY_EXISTS` | อีเมลนี้ถูกใช้แล้ว |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_SERVER_ERROR` | เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ |

### 201 Created

คืนข้อมูลผู้ใช้ที่สร้างใหม่ใน key `data` โดยมีเฉพาะ field ด้านล่าง ไม่มีรหัสผ่านหรือ password hash

```json
{
  "data": {
    "id": "019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d",
    "email": "john@example.com",
    "displayName": null,
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": null,
    "createdAt": "2026-12-01T05:30:00.000Z",
    "updatedAt": "2026-12-01T05:30:00.000Z"
  }
}
```

| Field | Type | คำอธิบาย |
|---|---|---|
| `data.id` | string (UUID v7) | รหัสผู้ใช้ |
| `data.email` | string | อีเมลที่สมัคร |
| `data.displayName` | string \| null | ชื่อที่แสดง |
| `data.bio` | string \| null | ข้อความแนะนำตัว |
| `data.profileImageUrl` | string \| null | URL รูปโปรไฟล์ |
| `data.coverImageUrl` | string \| null | URL รูปปก |
| `data.createdAt` | string (ISO 8601, UTC) | เวลาที่สร้าง |
| `data.updatedAt` | string (ISO 8601, UTC) | เวลาที่แก้ไขล่าสุด |

### รูปแบบ error

Error ทุกแบบอยู่ใน key `error`

| Field | Type | คำอธิบาย |
|---|---|---|
| `error.code` | string | รหัสคงที่ ใช้เช็กเงื่อนไขในโค้ด |
| `error.message` | string | คำอธิบายสำหรับคนอ่าน ข้อความอาจเปลี่ยนได้ |
| `error.details` | array | มีเฉพาะ `VALIDATION_ERROR` กรณีอื่นไม่มี key นี้ |
| `error.details[].field` | string | field ที่ไม่ผ่าน field ซ้อนใช้จุดคั่น เช่น `address.zip` หรือ `tags.1` และเป็น string ว่างถ้าไม่ผูกกับ field ใด เช่น ไม่ได้ส่ง body |
| `error.details[].message` | string | สาเหตุที่ไม่ผ่าน |

Field เดียวกันอาจมีหลายรายการใน `details` ถ้าผิดหลายเงื่อนไข

### 400 Bad Request

#### `VALIDATION_ERROR`

ข้อมูลไม่ผ่านเงื่อนไข:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email address"
      },
      {
        "field": "password",
        "message": "Too small: expected string to have >=8 characters"
      }
    ]
  }
}
```

ไม่ได้ส่ง field ที่จำเป็น:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid input: expected string, received undefined"
      },
      {
        "field": "password",
        "message": "Invalid input: expected string, received undefined"
      }
    ]
  }
}
```

#### `INVALID_JSON`

JSON ผิดรูปแบบ:

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Request body is not valid JSON"
  }
}
```

### 409 Conflict

#### `EMAIL_ALREADY_EXISTS`

```json
{
  "error": {
    "code": "EMAIL_ALREADY_EXISTS",
    "message": "Email already exists"
  }
}
```

### 500 Internal Server Error

#### `INTERNAL_SERVER_ERROR`

```json
{
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "Internal server error"
  }
}
```
