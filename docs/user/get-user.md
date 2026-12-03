# Get user

ดึงโปรไฟล์ของผู้ใช้คนหนึ่งจากรหัสผู้ใช้ ใช้กับหน้าโปรไฟล์ เช่น `/profile/<userId>` ของ web ได้ทั้งโปรไฟล์ตัวเองและของคนอื่น

> **สถานะ:** ออกแบบแล้ว ยังไม่ได้ implement

## Endpoint

| | |
|---|---|
| Method | `GET` |
| Path | `/users/:id` |
| Authentication | ต้องใช้ access token จาก [Login](../auth/login.md) |

## Request

ไม่มี body และ query string ส่งรหัสผู้ใช้ใน path และส่ง access token ใน header `Authorization` แบบ Bearer:

```http
GET /users/019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d HTTP/1.1
Authorization: Bearer <access-token>
```

| ส่วน | ชื่อ | Required | เงื่อนไข |
|---|---|---|---|
| Path | `id` | ใช่ | รหัสผู้ใช้ (`id` จาก [Me](../auth/me.md) หรือ [Register](../auth/register.md)) รูปแบบ UUID ไม่สนตัวพิมพ์เล็กใหญ่ |
| Header | `Authorization` | ใช่ | `Bearer` ตามด้วยช่องว่างหนึ่งตัวแล้วตามด้วย token เหมือน [Me](../auth/me.md#request) |

## Responses

| Status | `error.code` | ความหมาย |
|---|---|---|
| [`200 OK`](#200-ok) | – | สำเร็จ |
| [`401 Unauthorized`](#401-unauthorized) | `UNAUTHENTICATED` | ไม่ได้ส่ง token, token ไม่ถูกต้องหรือหมดอายุ หรือไม่พบผู้ใช้ของ token แล้ว |
| [`404 Not Found`](#404-not-found) | `USER_NOT_FOUND` | ไม่พบผู้ใช้ตาม `id` หรือ `id` ไม่ใช่ UUID |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_SERVER_ERROR` | เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ |

### 200 OK

คืนโปรไฟล์ใน key `data` โดยมีเฉพาะ field ที่คนอื่นเห็นได้ ไม่มี `email` และ `updatedAt` เพราะโปรไฟล์อาจเป็นของคนอื่น ถ้าต้องการอีเมลของตัวเองให้ใช้ [Me](../auth/me.md)

โปรไฟล์ของตัวเองได้ field เท่ากับของคนอื่น client รู้ว่าเป็นโปรไฟล์ตัวเองได้โดยเทียบ `data.id` กับ `id` จาก [Me](../auth/me.md)

Response มี header `Cache-Control: no-store` เพราะต้อง login ถึงจะเห็น และโปรไฟล์ที่เพิ่งแก้ต้องเห็นทันที

```json
{
  "data": {
    "id": "019ad8c2-7f3e-7b1a-9c4d-2e5f6a7b8c9d",
    "displayName": null,
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": null,
    "createdAt": "2026-12-01T05:30:00.000Z"
  }
}
```

| Field | Type | คำอธิบาย |
|---|---|---|
| `data.id` | string (UUID v7) | รหัสผู้ใช้ |
| `data.displayName` | string \| null | ชื่อที่แสดง |
| `data.bio` | string \| null | ข้อความแนะนำตัว |
| `data.profileImageUrl` | string \| null | URL รูปโปรไฟล์ |
| `data.coverImageUrl` | string \| null | URL รูปปก |
| `data.createdAt` | string (ISO 8601, UTC) | เวลาที่สมัคร ใช้แสดง "เข้าร่วมเมื่อ" |

### รูปแบบ error

Error ทุกแบบอยู่ใน key `error`

| Field | Type | คำอธิบาย |
|---|---|---|
| `error.code` | string | รหัสคงที่ ใช้เช็กเงื่อนไขในโค้ด |
| `error.message` | string | คำอธิบายสำหรับคนอ่าน ข้อความอาจเปลี่ยนได้ |

Error ที่ไม่ได้กำหนด `code` ไว้จะใช้ชื่อของ status แทน เช่น `404` เป็น `NOT_FOUND`

### 401 Unauthorized

#### `UNAUTHENTICATED`

เหมือน [Me](../auth/me.md#401-unauthorized) ทุกกรณี ตรวจ token ก่อน `id` เสมอ คนที่ไม่ได้ login จึงได้ `401` ไม่ว่า `id` จะมีอยู่จริงหรือไม่ และใช้ endpoint นี้เช็กไม่ได้ว่ามีผู้ใช้รหัสไหนบ้าง

```json
{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Access token is invalid or expired"
  }
}
```

### 404 Not Found

#### `USER_NOT_FOUND`

ใช้ `code` เดียวกันทั้งสองกรณี เพราะ client ต้องทำเหมือนกัน คือแสดงหน้า "ไม่พบโปรไฟล์นี้"

| สาเหตุ | `message` |
|---|---|
| ไม่มีผู้ใช้รหัสนี้ เช่น บัญชีถูกลบไปแล้ว | `User not found` |
| `id` ไม่ใช่ UUID เช่น `/users/abc` | `User not found` |

`id` ที่ไม่ใช่ UUID ตอบ `404` ไม่ใช่ `400 VALIDATION_ERROR` เพราะ `id` มาจาก URL ไม่ใช่จากฟอร์ม รหัสผิดรูปแบบจึงหมายความว่าไม่มีผู้ใช้คนนี้ API ต้องตรวจรูปแบบก่อนค้นในฐานข้อมูล เพราะคอลัมน์ `id` เป็นชนิด `uuid` ค่าที่ไม่ใช่ UUID จะทำให้ query error กลายเป็น `500`

```json
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User not found"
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
