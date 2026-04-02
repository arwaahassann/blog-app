# Blog Application API

Full-featured Blog API built with Express.js, MongoDB, JWT Authentication, and ImageKit media uploads.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcryptjs
- **File Upload**: Multer + ImageKit
- **Validation**: Joi
- **Deployment**: Vercel

---

## Project Structure

```
/blog-app
  /controllers      → Business logic
  /models           → Mongoose schemas
  /routes           → Express routers
  /middleware       → Auth, upload, validation, error handling
  /utils            → AppError class
  /config           → DB and ImageKit setup
  app.js            → Express app
  server.js         → Entry point
  vercel.json       → Vercel deployment config
```

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/blog-app.git
cd blog-app
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```

Fill in your `.env`:
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/blog-app
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d

IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id
```

### 4. Run locally
```bash
npm run dev
```

---

## Deployment (Vercel)

1. Push your project to GitHub
2. Go to [vercel.com](https://vercel.com) → Import your repo
3. Add all environment variables from `.env` in Vercel's dashboard
4. Deploy ✅

---

## API Reference

### Base URL
- Local: `http://localhost:5000`
- Production: `https://your-app.vercel.app`

All protected routes require:
```
Authorization: Bearer <token>
```

---

### Auth Routes

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | ❌ |
| POST | `/auth/login` | Login and get token | ❌ |

**Register body:**
```json
{
  "username": "john",
  "email": "john@example.com",
  "password": "secret123",
  "role": "user"
}
```

**Login body:**
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

---

### User Routes

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| GET | `/users` | Get all users | ✅ | admin / super-admin |
| GET | `/users/:id` | Get single user | ✅ | any |
| PATCH | `/users/:id` | Update user | ✅ | own / super-admin |
| DELETE | `/users/:id` | Delete user | ✅ | own / super-admin |

---

### Post Routes

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/posts` | Get all accessible posts | ✅ |
| GET | `/posts/:id` | Get single post | ✅ |
| GET | `/posts/user/:userId` | Get user's posts | ✅ |
| POST | `/posts` | Create post (with images) | ✅ |
| PATCH | `/posts/:id` | Update own post | ✅ |
| DELETE | `/posts/:id` | Delete own post | ✅ |
| POST | `/posts/:id/like` | Like a post | ✅ |

**Create post (multipart/form-data):**
```
title: "My Post"
content: "Post content here..."
group: "64abc123..." (optional - group ObjectId)
images: [file1, file2]     ← attach image files
```

**Query params for GET /posts:**
```
?page=1&limit=10&search=keyword
```

---

### Group Routes

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| GET | `/groups` | Get all groups | ✅ | any |
| GET | `/groups/:id` | Get single group | ✅ | any |
| POST | `/groups` | Create group | ✅ | admin / super-admin |
| DELETE | `/groups/:id` | Delete group | ✅ | super-admin |
| POST | `/groups/:id/members` | Add member | ✅ | group admin |
| DELETE | `/groups/:id/members/:userId` | Remove member | ✅ | group admin |
| POST | `/groups/:id/permissions` | Grant post permission | ✅ | group admin |
| DELETE | `/groups/:id/permissions/:userId` | Revoke post permission | ✅ | group admin |

**Create group body:**
```json
{
  "name": "Tech Group",
  "admins": ["userId1"],
  "members": ["userId2", "userId3"]
}
```

**Add member body:**
```json
{ "userId": "64abc123..." }
```

---

### Comment Routes (Bonus)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/posts/:postId/comments` | Get post comments | ✅ |
| POST | `/posts/:postId/comments` | Add comment | ✅ |
| DELETE | `/posts/:postId/comments/:id` | Delete own comment | ✅ |

---

## Roles & Permissions

| Action | user | admin | super-admin |
|--------|------|-------|-------------|
| Register / Login | ✅ | ✅ | ✅ |
| View all users | ❌ | ✅ | ✅ |
| Update own account | ✅ | ✅ | ✅ |
| Update any account | ❌ | ❌ | ✅ |
| Create post | ✅ | ✅ | ✅ |
| Edit/delete own post | ✅ | ✅ | ✅ |
| Edit/delete any post | ❌ | ❌ | ✅ |
| Create group | ❌ | ✅ | ✅ |
| Manage group members | ❌ | ✅ (if group admin) | ✅ |
| Delete group | ❌ | ❌ | ✅ |

---

## Bonus Features Implemented

- ✅ Comments system
- ✅ Like system
- ✅ Pagination (`?page=1&limit=10`)
- ✅ Search posts (`?search=keyword`)
