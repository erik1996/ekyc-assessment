#!/bin/bash

# API Testing Script
# Usage: ./test-api.sh [base_url]
# Example: ./test-api.sh http://localhost:3000

BASE_URL="${1:-http://localhost:3005}"
EMAIL="${2:-user@example.com}"
PASSWORD="${3:-password123}"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Generate request ID
generate_request_id() {
  echo "req-$(date +%s)-$(openssl rand -hex 6)"
}

print_section() {
  echo -e "\n${BLUE}========================================${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}========================================${NC}\n"
}

print_success() {
  echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
  echo -e "${RED}✗ $1${NC}"
}

print_info() {
  echo -e "${YELLOW}ℹ $1${NC}"
}

# Step 1: Health Check
print_section "1. Health Check"
REQUEST_ID=$(generate_request_id)
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/health" \
  -H "X-Request-ID: $REQUEST_ID")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ]; then
  print_success "Health check passed"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
else
  print_error "Health check failed (HTTP $HTTP_CODE)"
  echo "$BODY"
  exit 1
fi

# Step 2: Login
print_section "2. Login"
REQUEST_ID=$(generate_request_id)
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/v1/auth/login" \
  -H "Content-Type: application/json" \
  -H "X-Request-ID: $REQUEST_ID" \
  -d "{
    \"email\": \"$EMAIL\",
    \"password\": \"$PASSWORD\"
  }")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ]; then
  print_success "Login successful"
  ACCESS_TOKEN=$(echo "$BODY" | jq -r '.session.accessToken' 2>/dev/null)
  REFRESH_TOKEN=$(echo "$BODY" | jq -r '.session.refreshToken' 2>/dev/null)
  
  if [ -z "$ACCESS_TOKEN" ] || [ "$ACCESS_TOKEN" = "null" ]; then
    print_error "Failed to extract access token"
    echo "$BODY"
    exit 1
  fi
  
  print_info "Access Token: ${ACCESS_TOKEN:0:20}..."
  print_info "Refresh Token: ${REFRESH_TOKEN:0:20}..."
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
else
  print_error "Login failed (HTTP $HTTP_CODE)"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
  exit 1
fi

# Step 3: Get User Profile
print_section "3. Get User Profile (GET /v1/me)"
REQUEST_ID=$(generate_request_id)
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/v1/me" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: $REQUEST_ID")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ]; then
  print_success "User profile retrieved"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
else
  print_error "Failed to get user profile (HTTP $HTTP_CODE)"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
fi

# Step 4: Check Verification Status (before submission)
print_section "4. Check Verification Status (before submission)"
REQUEST_ID=$(generate_request_id)
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/v1/verification/status" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: $REQUEST_ID")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ]; then
  print_success "Verification status retrieved"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
else
  print_error "Failed to get verification status (HTTP $HTTP_CODE)"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
fi

# Step 5: Submit Onboarding
print_section "5. Submit Onboarding"
REQUEST_ID=$(generate_request_id)
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/v1/onboarding/submit" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: $REQUEST_ID" \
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
  }')

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ] || [ "$HTTP_CODE" -eq 201 ]; then
  print_success "Onboarding submitted"
  REF_NUMBER=$(echo "$BODY" | jq -r '.refNumber' 2>/dev/null)
  print_info "Reference Number: $REF_NUMBER"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
elif [ "$HTTP_CODE" -eq 400 ]; then
  print_error "Onboarding submission failed - validation error or already submitted"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
else
  print_error "Onboarding submission failed (HTTP $HTTP_CODE)"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
fi

# Step 6: Check Verification Status (after submission)
print_section "6. Check Verification Status (after submission)"
REQUEST_ID=$(generate_request_id)
RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/v1/verification/status" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Request-ID: $REQUEST_ID")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ]; then
  print_success "Verification status retrieved"
  STATUS=$(echo "$BODY" | jq -r '.status' 2>/dev/null)
  print_info "Status: $STATUS"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
else
  print_error "Failed to get verification status (HTTP $HTTP_CODE)"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
fi

# Step 7: Refresh Token
print_section "7. Refresh Token"
REQUEST_ID=$(generate_request_id)
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/v1/auth/refresh" \
  -H "Content-Type: application/json" \
  -H "X-Request-ID: $REQUEST_ID" \
  -d "{
    \"refreshToken\": \"$REFRESH_TOKEN\"
  }")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ]; then
  print_success "Token refreshed"
  NEW_ACCESS_TOKEN=$(echo "$BODY" | jq -r '.session.accessToken' 2>/dev/null)
  NEW_REFRESH_TOKEN=$(echo "$BODY" | jq -r '.session.refreshToken' 2>/dev/null)
  print_info "New Access Token: ${NEW_ACCESS_TOKEN:0:20}..."
  print_info "New Refresh Token: ${NEW_REFRESH_TOKEN:0:20}..."
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
else
  print_error "Token refresh failed (HTTP $HTTP_CODE)"
  echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
fi

print_section "Testing Complete"
print_success "All API endpoints tested!"
