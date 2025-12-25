# Backend Testing Guide

## Prerequisites
- ✅ MongoDB running on `mongodb://localhost:27017/`
- ✅ Backend `.env` configured
- ✅ Dependencies installed (`npm install` in backend folder)

---

## Test Sequence

### 1. Health Check (No Auth Required)
```bash
curl http://localhost:5000/health
```
**Expected Response:**
```json
{"status":"OK","timestamp":"2025-12-15T08:30:00.000Z"}
```

---

### 2. Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"John Doe",
    "email":"john@example.com",
    "password":"password123"
  }'
```
**Expected Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "USER_ID_HERE",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

### 3. Login & Get Token
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"john@example.com",
    "password":"password123"
  }'
```
**Expected Response:**
```json
{
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "USER_ID",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**⚠️ Save the `accessToken` value - you'll need it for authenticated requests**

---

### 4. Get User Profile (Authenticated)
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```
**Expected Response:**
```json
{
  "message": "Profile retrieved",
  "user": {
    "id": "USER_ID",
    "name": "John Doe",
    "email": "john@example.com",
    "bio": "",
    "techStack": [],
    "interests": [],
    "availability": "OPEN",
    "currentProject": null
  }
}
```

---

### 5. Update User Profile
```bash
curl -X PUT http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "bio":"Full-stack developer passionate about AI",
    "techStack":["React","Node.js","MongoDB","TypeScript"],
    "interests":["AI","Web Development"],
    "availability":"OPEN"
  }'
```
**Expected Response:**
```json
{
  "message": "Profile updated",
  "user": { ... updated profile ... }
}
```

---

### 6. Create a Project
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title":"AI Chat Application",
    "description":"Building an intelligent chat application with real-time features",
    "requiredTechStack":["React","Node.js","Python"]
  }'
```
**Expected Response:**
```json
{
  "message": "Project created",
  "project": {
    "id": "PROJECT_ID",
    "title": "AI Chat Application",
    "description": "...",
    "owner": { ... },
    "members": [ ... ],
    "requiredTechStack": ["React","Node.js","Python"],
    "status": "OPEN"
  }
}
```

**⚠️ Save the PROJECT_ID for further tests**

---

### 7. Get All Projects
```bash
curl -X GET http://localhost:5000/api/projects \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```
**Expected Response:**
```json
{
  "message": "Projects retrieved",
  "count": 1,
  "projects": [ ... ]
}
```

---

### 8. Get Project Details
```bash
curl -X GET http://localhost:5000/api/projects/PROJECT_ID_HERE \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```
**Expected Response:**
```json
{
  "message": "Project retrieved",
  "project": { ... project details ... }
}
```

---

### 9. Create a Community Post
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title":"React Performance Optimization Tips",
    "content":"Here are some useful tips for optimizing React applications for better performance...",
    "type":"POST",
    "tags":["React","Performance","Web Development"]
  }'
```
**Expected Response:**
```json
{
  "message": "Post created",
  "post": {
    "id": "POST_ID",
    "title": "React Performance Optimization Tips",
    "content": "...",
    "type": "POST",
    "tags": ["React","Performance","Web Development"],
    "userId": { ... },
    "createdAt": "2025-12-15T08:30:00.000Z"
  }
}
```

**⚠️ Save the POST_ID for further tests**

---

### 10. Get All Posts
```bash
curl -X GET http://localhost:5000/api/posts \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```
**Expected Response:**
```json
{
  "message": "Posts retrieved",
  "count": 1,
  "posts": [ ... ]
}
```

---

### 11. Like a Post
```bash
curl -X POST http://localhost:5000/api/posts/POST_ID_HERE/like \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```
**Expected Response:**
```json
{
  "message": "Post like toggled",
  "post": {
    "id": "POST_ID",
    "likeCount": 1,
    "isLiked": true
  }
}
```

---

### 12. Add Comment to Post
```bash
curl -X POST http://localhost:5000/api/posts/POST_ID_HERE/comment \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "content":"Great tips! I especially liked the memoization part."
  }'
```
**Expected Response:**
```json
{
  "message": "Comment added",
  "post": {
    "id": "POST_ID",
    "commentCount": 1,
    "comments": [ ... ]
  }
}
```

---

### 13. Send Message (HTTP)
```bash
curl -X POST http://localhost:5000/api/messages/PROJECT_ID_HERE \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "content":"Hello team! Let'\''s start working on the project."
  }'
```
**Expected Response:**
```json
{
  "message": "Message sent",
  "data": {
    "id": "MESSAGE_ID",
    "projectId": "PROJECT_ID",
    "userId": { ... },
    "content": "Hello team! Let's start working on the project.",
    "createdAt": "2025-12-15T08:30:00.000Z"
  }
}
```

---

### 14. Get Project Messages
```bash
curl -X GET "http://localhost:5000/api/messages/PROJECT_ID_HERE?limit=50" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```
**Expected Response:**
```json
{
  "message": "Messages retrieved",
  "count": 1,
  "data": [ ... ]
}
```

---

## Error Scenarios

### Invalid Token
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer invalid_token_here"
```
**Expected Response:** `401 Unauthorized`
```json
{"message":"Invalid or expired token"}
```

### Missing Authorization Header
```bash
curl -X GET http://localhost:5000/api/users/profile
```
**Expected Response:** `401 Unauthorized`
```json
{"message":"Missing or invalid authorization header"}
```

### Duplicate Email Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"John Doe",
    "email":"john@example.com",
    "password":"password123"
  }'
```
**Expected Response:** `400 Bad Request`
```json
{"message":"User already exists with this email","status":400}
```

### Invalid Email/Password Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"wrong@example.com",
    "password":"wrong"
  }'
```
**Expected Response:** `401 Unauthorized`
```json
{"message":"Invalid email or password","status":401}
```

---

## Automated Test Script

Save this as `test_backend.sh` and run with `bash test_backend.sh`:

```bash
#!/bin/bash

API_URL="http://localhost:5000"
EMAIL="test_$(date +%s)@example.com"
TOKEN=""
PROJECT_ID=""
POST_ID=""

echo "🧪 BuildHub Backend Test Suite"
echo "=============================="

# 1. Health Check
echo -e "\n1️⃣  Health Check..."
curl -s "$API_URL/health" | jq .

# 2. Register
echo -e "\n2️⃣  Registering user..."
REGISTER=$(curl -s -X POST "$API_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test User\",\"email\":\"$EMAIL\",\"password\":\"password123\"}")
echo "$REGISTER" | jq .

# 3. Login
echo -e "\n3️⃣  Logging in..."
LOGIN=$(curl -s -X POST "$API_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"password123\"}")
echo "$LOGIN" | jq .
TOKEN=$(echo "$LOGIN" | jq -r '.accessToken')

# 4. Get Profile
echo -e "\n4️⃣  Getting profile..."
curl -s -X GET "$API_URL/api/users/profile" \
  -H "Authorization: Bearer $TOKEN" | jq .

# 5. Create Project
echo -e "\n5️⃣  Creating project..."
PROJECT=$(curl -s -X POST "$API_URL/api/projects" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Project","description":"Testing backend","requiredTechStack":["React","Node.js"]}')
echo "$PROJECT" | jq .
PROJECT_ID=$(echo "$PROJECT" | jq -r '.project.id')

# 6. Create Post
echo -e "\n6️⃣  Creating post..."
POST=$(curl -s -X POST "$API_URL/api/posts" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Post","content":"Testing community feature","type":"POST","tags":["test"]}')
echo "$POST" | jq .
POST_ID=$(echo "$POST" | jq -r '.post.id')

# 7. Like Post
echo -e "\n7️⃣  Liking post..."
curl -s -X POST "$API_URL/api/posts/$POST_ID/like" \
  -H "Authorization: Bearer $TOKEN" | jq .

# 8. Send Message
echo -e "\n8️⃣  Sending message..."
curl -s -X POST "$API_URL/api/messages/$PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content":"Test message"}' | jq .

echo -e "\n✅ Test suite completed!"
echo "Token: $TOKEN"
echo "Project ID: $PROJECT_ID"
echo "Post ID: $POST_ID"
```

---

## Troubleshooting

### Connection Refused
```
curl: (7) Failed to connect to localhost port 5000: Connection refused
```
**Solution:** Backend is not running
```bash
cd backend && npm run dev
```

### MongoDB Connection Error
```
MongoDB connection failed: Error: connect ECONNREFUSED
```
**Solution:** MongoDB is not running
- Check local MongoDB: `brew services list` (macOS)
- Start MongoDB: `brew services start mongodb-community`
- Or use Docker: `docker run -d -p 27017:27017 mongo:7`

### Invalid Token Error
```
{"message":"Invalid or expired token"}
```
**Solution:** Use a fresh token from the login response

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Kill the process using port 5000
```bash
lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

---

## What to Check

After running tests, verify:

- ✅ User registration works
- ✅ User login returns valid JWT token
- ✅ Profile can be retrieved with token
- ✅ Projects can be created and listed
- ✅ Posts can be created, liked, and commented on
- ✅ Messages can be sent and retrieved
- ✅ Invalid tokens are rejected (401)
- ✅ Missing auth headers are rejected (401)
- ✅ Duplicate emails are rejected (400)

---

## Next Steps

Once all tests pass:

1. ✅ Backend is working correctly
2. ⏳ Setup frontend with React Router
3. ⏳ Integrate API client (Axios)
4. ⏳ Setup Socket.io for real-time chat
5. ⏳ Build all frontend pages

**See [BACKEND_SUMMARY.md](./BACKEND_SUMMARY.md) for more info**
