# API Testing - cURL Commands

Base URL: `http://localhost:3005` (update if your server runs on a different port)

## 1. Health Check

### GET /health
```bash
curl -X GET http://localhost:3005/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## 2. Authentication Endpoints

### POST /v1/auth/login
```bash
curl -X POST http://localhost:3005/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Expected Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "fullName": "John Doe"
  },
  "session": {
    "accessToken": "jwt-token",
    "refreshToken": "refresh-token",
    "expiresAt": "2024-01-01T00:15:00.000Z"
  }
}
```

**Save the tokens for subsequent requests:**
```bash
# Save access token
export ACCESS_TOKEN="your-access-token-here"

# Save refresh token
export REFRESH_TOKEN="your-refresh-token-here"
```

---

### POST /v1/auth/refresh
```bash
curl -X POST http://localhost:3005/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)" \
  -d '{
    "refreshToken": "'"$REFRESH_TOKEN"'"
  }'
```

**Expected Response:**
```json
{
  "session": {
    "accessToken": "new-jwt-token",
    "refreshToken": "new-refresh-token",
    "expiresAt": "2024-01-01T00:15:00.000Z"
  }
}
```

---

## 3. User Endpoints

### GET /v1/me
```bash
curl -X GET http://localhost:3005/v1/me \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)"
```

**Expected Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "fullName": "John Doe",
  "dob": "1990-01-15",
  "nationality": "US",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

---

## 4. Onboarding Endpoints

### POST /v1/onboarding/submit
```bash
curl -X POST http://localhost:3005/v1/onboarding/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)" \
  -d '{
    "draft": {
      "profile": {
        "fullName": "John Doe",
        "dob": "1990-01-15",
        "nationality": "US"
      },
      "document": {
        "documentType": "passport",
        "documentNumber": "AB123456"
      },
      "address": {
        "addressLine": "123 Main Street",
        "city": "New York",
        "country": "USA"
      },
      "consents": {
        "termsAccepted": true,
        "details": {}
      }
    }
  }'
```

**Expected Response:**
```json
{
  "submissionId": "uuid",
  "status": "IN_PROGRESS",
  "refNumber": "REF-abc12345-1234567890-abcdef",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

**Error Response (if already submitted):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Onboarding application already exists for this user",
    "details": {
      "fieldErrors": {
        "userId": "User has already submitted an onboarding application"
      },
      "path": "/v1/onboarding/submit",
      "method": "POST"
    }
  }
}
```

---

## 5. Verification Endpoints

### GET /v1/verification/status
```bash
curl -X GET http://localhost:3005/v1/verification/status \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)"
```

**Expected Response (with onboarding):**
```json
{
  "status": "IN_PROGRESS",
  "refNumber": "REF-abc12345-1234567890-abcdef",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "details": {}
}
```

**Expected Response (no onboarding):**
```json
{
  "status": null,
  "message": "No onboarding application found"
}
```

---

## Complete Testing Flow

### Step 1: Health Check
```bash
curl -X GET http://localhost:3005/health
```

### Step 2: Login
```bash
RESPONSE=$(curl -s -X POST http://localhost:3005/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }')

# Extract tokens (requires jq)
export ACCESS_TOKEN=$(echo $RESPONSE | jq -r '.session.accessToken')
export REFRESH_TOKEN=$(echo $RESPONSE | jq -r '.session.refreshToken')

echo "Access Token: $ACCESS_TOKEN"
echo "Refresh Token: $REFRESH_TOKEN"
```

### Step 3: Get User Profile
```bash
curl -X GET http://localhost:3005/v1/me \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)"
```

### Step 4: Submit Onboarding
```bash
curl -X POST http://localhost:3005/v1/onboarding/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)" \
  -d '{
    "draft": {
      "profile": {
        "fullName": "John Doe",
        "dob": "1990-01-15",
        "nationality": "US"
      },
      "document": {
        "documentType": "passport",
        "documentNumber": "AB123456"
      },
      "address": {
        "addressLine": "123 Main Street",
        "city": "New York",
        "country": "USA"
      },
      "consents": {
        "termsAccepted": true,
        "details": {}
      }
    }
  }'
```

### Step 5: Check Verification Status
```bash
curl -X GET http://localhost:3005/v1/verification/status \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)"
```

### Step 6: Refresh Token (if needed)
```bash
curl -X POST http://localhost:3005/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -H "X-Request-ID: req-$(date +%s)-$(openssl rand -hex 6)" \
  -d '{
    "refreshToken": "'"$REFRESH_TOKEN"'"
  }'
```

---

## Error Responses

All error responses follow this format:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {
      "fieldErrors": {
        "field.path": "Error message"
      },
      "path": "/v1/endpoint",
      "method": "GET|POST|PUT|DELETE"
    }
  }
}
```

### Common Error Codes:
- `VALIDATION_ERROR` (400) - Request validation failed
- `INVALID_CREDENTIALS` (401) - Invalid email or password
- `TOKEN_EXPIRED` (401) - Access token has expired
- `TOKEN_INVALID` (401) - Invalid or malformed token
- `UNAUTHORIZED` (401) - Authentication required
- `NOT_FOUND` (404) - Resource not found
- `INTERNAL_ERROR` (500) - Server error

---

## Notes

1. **X-Request-ID Header**: Optional but recommended. If not provided, the server will generate one automatically.

2. **Token Storage**: Save the `accessToken` and `refreshToken` from the login response for authenticated requests.

3. **Token Expiry**: Access tokens expire based on `ACCESS_TOKEN_EXPIRY_MINUTES` env variable. Use the refresh endpoint to get new tokens.

4. **Onboarding Status Values**:
   - `IN_PROGRESS` - Application submitted and being processed
   - `MANUAL_REVIEW` - Requires manual review
   - `APPROVED` - Application approved
   - `REJECTED` - Application rejected

5. **Testing with Multiple Users**: Use different email addresses to test with multiple users. Make sure to seed the database first with test users.
