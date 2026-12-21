# 📚 Library Management API

A REST API for a school library. Students can browse the catalog, borrow and return books. Librarians manage the catalog and see who has overdue books.

Built with **Node.js, Express 5, TypeScript, Prisma ORM and PostgreSQL**, with JWT authentication and role-based access control.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white)

---

## ✨ Features

- **Book catalog**: public list with case-insensitive search by title or author, plus pagination
- **Authentication**: register and log in; passwords hashed with **bcrypt**, sessions use **JWT** (valid 8h)
- **Roles**: `STUDENT` and `LIBRARIAN`. Only librarians can create, update or delete books
- **Borrowing**: take a book (loan period 14 days) and return it; available copies are tracked automatically
- **Overdue report**: librarians get a list of all overdue loans with student and book details
- **Validation**: every request body is validated with **Zod**, and route IDs are checked
- **Centralized error handling**: Prisma errors are mapped to proper HTTP codes (404, 409)
- **Security headers** via `helmet`, **CORS** restricted to the frontend origin

## 🧠 Technical highlights

| Problem | How it's solved |
| --- | --- |
| Two users borrowing the **last copy** at the same time | `takeBook` runs in a Prisma transaction and decrements stock with a conditional `updateMany ... where available > 0`. The database guarantees only one request succeeds; the other gets `409 No copies available`. |
| Returning the same loan twice | `returnBook` updates only loans where `returnedAt IS NULL`, so a double return can't increase stock twice. |
| Fast lookups of active loans | Composite indexes on `(user_id, returned_at)` and `(book_id, returned_at)`. |
| Deleting a book/user that has loan history | Foreign keys use `ON DELETE RESTRICT`; the API answers `409 Conflict` instead of losing history. |
| Secrets in code | `DATABASE_URL` and `JWT_SECRET` come from environment variables (`.env` is git-ignored). |

## 🏗️ Architecture

The project uses a layered structure: **routes → middleware → controllers → services → database**.

```
backend/
├── server.ts              # App setup: middleware, routes, error handler, startup
├── db.ts                  # Shared Prisma client
├── schemas.ts             # Zod validation schemas
├── routes/                # URL → middleware chain → controller
│   ├── bookRoutes.ts
│   └── userRoutes.ts
├── middleware/
│   ├── auth.ts            # requireAuth (JWT) and requireLibrarian (role check)
│   ├── validate.ts        # Zod body validation and ID validation
│   ├── errorhandler.ts    # Maps errors to HTTP responses
│   └── logger.ts          # Request logger
├── controller/            # HTTP layer: reads req, sends res
│   ├── authController.ts
│   ├── bookController.ts
│   └── loanController.ts
├── services/              # Business logic and database queries
│   ├── bookServices.ts
│   └── userServices.ts
├── utils/httpError.ts     # Custom error class with status code
├── prisma/
│   ├── schema.prisma      # Database models
│   ├── ERD.md             # Entity-relationship diagram
│   └── migrations/
└── scripts/seed.ts        # Demo data
```

**Why this split?** Controllers only deal with HTTP (status codes, JSON). Services only deal with data. That makes each layer small, easy to read and easy to test or swap later.

## 🗄️ Database schema

```mermaid
erDiagram
  USER ||--o{ LOAN : borrows
  BOOK ||--o{ LOAN : appears_in

  USER {
    int id PK
    string first_name
    string last_name
    string group
    string email UK
    string password_hash
    Role role "STUDENT | LIBRARIAN"
  }
  BOOK {
    int id PK
    string title
    string author
    string image_url
    int available
  }
  LOAN {
    int id PK
    int user_id FK
    int book_id FK
    datetime borrowed_at
    datetime due_at
    datetime returned_at "null = still borrowed"
  }
```

A **Loan** connects a user and a book. A loan is *active* while `returned_at` is `null`, and *overdue* when it is active and `due_at` is in the past.

## 🚀 Getting started

### Prerequisites

- Node.js 20+
- PostgreSQL 14+ (local install or Docker)

### 1. Clone and install

```bash
git clone https://github.com/aliyanurqanatqyzy-cyber/library-management-api.git
cd library-management-api
npm install
```

### 2. Start PostgreSQL (if you use Docker)

```bash
docker run --name library-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=library -p 5432:5432 -d postgres:16
```

### 3. Configure environment

```bash
cp .env.example .env
```

Then edit `.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | Secret for signing tokens (`openssl rand -hex 32`) |
| `PORT` | ❌ | API port, default `3001` |
| `CLIENT_URL` | ❌ | Allowed CORS origin, default `http://localhost:5173` |

### 4. Create tables, generate client, seed demo data

```bash
npm run db:push       # create tables from prisma/schema.prisma
npm run db:generate   # generate the typed Prisma client
npm run db:seed       # add demo users, books and one overdue loan
```

### 5. Run

```bash
npm run dev     # development, restarts on file changes
# or
npm start
```

The API is now at **http://localhost:3001**.

### Demo accounts (created by the seed)

| Role | Email | Password |
| --- | --- | --- |
| Librarian | `librarian@library.local` | `Library123!` |
| Student | `student@library.local` | `Student123!` |

## 📖 API reference

Protected routes need the header `Authorization: Bearer <token>`. Get a token from `/users/login`.

### Books

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| GET | `/books?search=&page=1&limit=20` | Public | List books (search by title/author, `limit` max 100) |
| GET | `/books/:id` | Public | Get one book |
| POST | `/books` | Librarian | Create a book |
| PUT | `/books/:id` | Librarian | Update a book |
| DELETE | `/books/:id` | Librarian | Delete a book |
| POST | `/books/:id/take` | Logged in | Borrow a book for 14 days |

### Users and loans

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| POST | `/users/register` | Public | Create a student account |
| POST | `/users/login` | Public | Log in, returns a JWT |
| GET | `/users/me` | Logged in | Profile and active loans |
| POST | `/users/loans/:loanId/return` | Logged in | Return your own borrowed book |
| GET | `/users/debtors` | Librarian | All overdue loans |

### Example requests

**Register**

```bash
curl -X POST http://localhost:3001/users/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Aruzhan","lastName":"Serik","group":"2B","email":"aruzhan@example.com","password":"Secret123!"}'
```

```json
{ "id": 3, "email": "aruzhan@example.com", "role": "STUDENT" }
```

**Log in**

```bash
curl -X POST http://localhost:3001/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"librarian@library.local","password":"Library123!"}'
```

```json
{ "token": "eyJhbGciOi...", "user": { "id": 1, "email": "librarian@library.local", "role": "LIBRARIAN" } }
```

**Create a book (librarian)**

```bash
curl -X POST http://localhost:3001/books \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Abai Zholy","author":"Mukhtar Auezov","available":4}'
```

**Search books**

```bash
curl "http://localhost:3001/books?search=orwell&page=1&limit=10"
```

```json
{ "items": [{ "id": 3, "title": "1984", "author": "George Orwell", "imageUrl": null, "available": 3 }], "page": 1, "limit": 10 }
```

**Borrow and return**

```bash
curl -X POST http://localhost:3001/books/3/take -H "Authorization: Bearer $TOKEN"
curl -X POST http://localhost:3001/users/loans/5/return -H "Authorization: Bearer $TOKEN"
```

### Error responses

All errors return JSON like `{ "message": "..." }`.

| Status | When |
| --- | --- |
| 400 | Invalid body fields or invalid ID |
| 401 | Missing/invalid token, or wrong email/password |
| 403 | Student tries a librarian-only route |
| 404 | Book, user or active loan not found |
| 409 | No copies available, email already used, or record still referenced |
| 500 | Unexpected server error |

## 🛠️ Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start with auto-reload (`tsx watch`) |
| `npm start` | Start the server |
| `npm run typecheck` | Type-check the whole project with strict TypeScript |
| `npm run db:push` | Sync the Prisma schema to the database |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:seed` | Insert demo data |

## 🔮 Possible improvements

- Automated tests (Jest + Supertest) for routes and the borrowing logic
- OpenAPI/Swagger documentation
- Dockerfile and `docker-compose` for one-command setup
- Refresh tokens and rate limiting on `/users/login`
- Limit how many books one student can borrow at once

## 👩‍💻 Author

**Aliyanur Qanatqyzy**, junior backend developer
GitHub: [@aliyanurqanatqyzy-cyber](https://github.com/aliyanurqanatqyzy-cyber)

## 📄 License

[MIT](LICENSE)
