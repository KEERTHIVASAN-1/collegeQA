## College Q&A Dashboard (MERN, mono-repo)

A professional, production-ready MERN stack app for college Q&A. Students ask questions; teachers answer. Includes authentication, role-based access control, server-side text search, pagination, and a modern React + Tailwind dark UI.

### Mono-repo Structure
```
/ (repo root)
├── server/                      # Express + Mongoose API
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js             # Server entry
│       ├── middleware/
│       │   └── auth.js
│       ├── models/
│       │   ├── Question.js
│       │   └── User.js
│       └── routes/
│           ├── auth.js
│           └── questions.js
│
└── client/                      # Vite + React + Tailwind UI
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── index.css
        ├── main.jsx
        ├── components/
        │   └── QuestionItem.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── App.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── StudentDashboard.jsx
        │   └── TeacherDashboard.jsx
        └── services/
            └── api.js
```

### Prerequisites
- Node.js 18+
- MongoDB: local `mongod` or free MongoDB Atlas cluster

### Environment

Server `.env` (copy from `server/.env.example`):
```
PORT=4000
MONGODB_URI=mongodb://localhost:27017/college_qa
JWT_SECRET=your_jwt_secret_here
CORS_ORIGIN=http://localhost:5173
```

Client `.env` (copy from `client/.env.example`):
```
VITE_API_URL=http://localhost:4000
```

### Install & Run (Development)

- Install deps:
```bash
# from repo root
cd server && npm install
cd ../client && npm install
```

- Start server:
```bash
cd server
npm run dev
```

- Start client:
```bash
cd client
npm run dev
```

- Open UI: `http://localhost:5173`

### Authentication & Roles
- Separate signup/login for students and teachers
- Bcrypt password hashing; JWT auth
- Teacher-only endpoint to answer questions

### API (REST)
Base URL: `${VITE_API_URL}/api` (default `http://localhost:4000/api`)

- POST `/auth/register`
  - body: `{ name, email, password, role: 'student'|'teacher' }`
  - creates user
- POST `/auth/login`
  - body: `{ email, password }`
  - returns `{ token, user }`
- POST `/questions` (student auth)
  - body: `{ title, body, tags: string[] }`
  - creates question
- GET `/questions?search=&status=unanswered&page=&limit=` (auth required)
  - filters by answered/unanswered
  - text search on title/body via Mongo text index
  - paginated, newest first
- GET `/questions/:id` (auth required)
- PATCH `/questions/:id/answer` (teacher auth)
  - body: `{ answerText }` -> saves answer, marks answered, sets `answeredBy` + `answeredAt`

### Example curl tests
Assumes `JWT` env contains a token from login.

```bash
# 1) Register a student
curl -s -X POST http://localhost:4000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Alice","email":"alice@example.com","password":"Passw0rd!","role":"student"}'

# 2) Login (student)
export JWT=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"alice@example.com","password":"Passw0rd!"}' | jq -r .token)

# 3) Post a question
curl -s -X POST http://localhost:4000/api/questions \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $JWT" \
  -d '{"title":"What is Big-O?","body":"Explain time complexity.","tags":["algorithms","cs"]}'

# 4) Query unanswered search
curl -s "http://localhost:4000/api/questions?status=unanswered&search=complexity" \
  -H "Authorization: Bearer $JWT"

# 5) Teacher login and answer
curl -s -X POST http://localhost:4000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Prof","email":"prof@example.com","password":"Passw0rd!","role":"teacher"}'

export TJWT=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"prof@example.com","password":"Passw0rd!"}' | jq -r .token)

# Replace QUESTION_ID with actual id from step 3
curl -s -X PATCH http://localhost:4000/api/questions/QUESTION_ID/answer \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TJWT" \
  -d '{"answerText":"Big-O describes asymptotic growth..."}'
```

### Frontend
- Routes: `/login`, `/register`, `/student/dashboard`, `/teacher/dashboard`
- Student: post questions, view tabs (Unanswered/Answered), real-time server-side search
- Teacher: unanswered queue + answer UI

### Scalability & Security
- Mongo indexes: text index on `Question.title` and `Question.body`, plus `createdAt`, `answered`
- Pagination across all list endpoints
- Connection pooling via Mongoose `maxPoolSize`
- Helmet, CORS, rate limiting, JWT auth

### Deployment Notes
- Server (Render/Render Free or Railway/Heroku): set env vars `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`
- Client (Vercel/Netlify): set `VITE_API_URL` to your server URL
- Ensure MongoDB Atlas Network Access allows your host

### License
MIT
