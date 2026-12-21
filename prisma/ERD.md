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
    Role role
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
    datetime returned_at
  }
```
