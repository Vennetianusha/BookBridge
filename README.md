# BookBridge

### *Reuse Books. Share Knowledge.*

BookBridge is a full-stack academic book marketplace that helps students save money and reduce book wastage by connecting them to buy, sell, donate, and exchange pre-owned textbooks. It makes affordable academic resources easier to discover and access through a centralized platform.Developed using React.js, Java 21, Spring Boot 3, Spring Security, JWT, Spring Data JPA, and MySQL 8, the platform features book listings, search, filtering, reservations, and secure user access.
Students can browse available books without logging in, while authentication is required to list books, make requests, and manage transactions.

![Java 21](https://img.shields.io/badge/Java-21-0f2540?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot 3.3.5](https://img.shields.io/badge/Spring%20Boot-3.3.5-059669?style=flat-square&logo=springboot&logoColor=white)
![React 18](https://img.shields.io/badge/React-18-1e3a5f?style=flat-square&logo=react&logoColor=61dafb)
![Vite 6](https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS 3](https://img.shields.io/badge/Tailwind%20CSS-3-0d9488?style=flat-square&logo=tailwindcss&logoColor=white)
![MySQL 8](https://img.shields.io/badge/MySQL-8-4479a1?style=flat-square&logo=mysql&logoColor=white)
![Maven Wrapper](https://img.shields.io/badge/Maven-3.9.9%20(mvnw)-c71a36?style=flat-square&logo=apachemaven&logoColor=white)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Application Workflow & Status Lifecycle](#application-workflow--status-lifecycle)
- [Database Design](#database-design)
- [Project Structure](#project-structure)
- [Installation and Setup (Windows PowerShell)](#installation-and-setup-windows-powershell)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Testing](#testing)
- [Deployment](#deployment)
- [Future Enhancements](#future-enhancements)
- [Limitations](#limitations)

---

## Project Overview

Academic textbooks are expensive and frequently sit unused after a semester ends, while incoming batches need the exact same editions.

**Problems BookBridge solves:**
- **High textbook costs** — new engineering and university books strain student budgets.
- **Unused academic resources** — completed-semester books gather dust instead of helping juniors.
- **Fragmented peer discovery** — hard to find nearby students buying, donating, or exchanging specific editions.
- **No structured handover flow** — informal chat-group sales lack reservation timeouts or confirmation tracking.

**How BookBridge helps:** Students can browse and search available pre-owned textbooks immediately on `/` with no login wall. When ready to act, they sign in to **buy (`SELL`)**, **request free books (`DONATE`)**, **propose swaps (`EXCHANGE`)**, **coordinate via messaging**, and **complete handovers using dual confirmation**.

---

## Features

### Implemented Features

| Category | What's Built |
|---|---|
| **Public Marketplace (`/`)** | Opens immediately with zero login wall. Includes sticky navbar, hero section with live catalog count, categories strip, responsive book grid, How It Works, Impact section (clearly labeled as illustrative demo goals), and footer. |
| **Search & Filtering** | Search by title, author, ISBN, subject, course, college, or city. Filter by category, course, condition, city, listing type (`SELL` / `DONATE` / `EXCHANGE`), and max price. Sort by newest or price (low-to-high / high-to-low). |
| **Book Details & Availability** | Modal displaying local cover image, ISBN, edition, course/semester, condition notes, pricing/discount, seller's public profile, college/city, availability badge, report button, and contextual action button. |
| **Action-Gated Authentication** | Stateless JWT login/registration modal triggered only when reserving, requesting a donation, proposing an exchange, wishlisting, reporting, or listing a book. Resumes the exact pending action after sign-in. |
| **Student Book Listing Management** | Create, edit, and delete own `AVAILABLE` listings with a local demo-cover picker or image upload preview. Donation/exchange listings enforce `₹0` selling price. |
| **Buy, Donate & Exchange Workflows** | Reserve books for sale, request free donated textbooks, or propose an exchange specifying the offered book's title, author, and condition. Prevents self-reservation and duplicate pending requests. |
| **48-Hour Reservation & Expiry** | Accepting a request sets the listing to `RESERVED`, declines competing pending requests, saves `reservedAt` and `expiresAt` (+48 hours), and unlocks messaging. A backend `@Scheduled` job cancels overdue reservations and returns listings to `AVAILABLE`. |
| **Mutual 24-Hour Extension** | One-time `+24h` extension applies only when both buyer and seller agree. |
| **Dual Handover Confirmation** | Both buyer and seller confirm physical handover. Once both confirm, the transaction becomes `COMPLETED` and the listing automatically updates to `SOLD`, `DONATED`, or `EXCHANGED`. |
| **Student Messaging & Wishlist** | REST-based messaging unlocked automatically after request acceptance (no WebSockets in this MVP). Logged-in users can add/remove books from their wishlist. |
| **Admin Console (`/admin`)** | Protected `ROLE_ADMIN` route with KPI cards, category distribution chart, user list (suspend/reactivate in UI Demo Mode), listing moderation (remove/restore), and reported listings review. |
| **Offline Demo Mode Fallback** | If the Spring Boot backend is unreachable or `VITE_API_BASE_URL` is unset, the frontend automatically loads 24 seeded books with locally stored cover SVGs from `localStorage` and displays a **Demo Data** badge. |

### Not Yet Implemented / Planned
- Email/SMS pre-expiry reminder delivery (notifications are currently stored in the database table).
- Cloud object storage (S3/Cloudinary) for uploaded cover photos.
- Post-transaction review & rating submission UI (database table `reviews` is already defined in `schema.sql`).
- Online payment gateway (handover and payment occur in person between students).

---

## Screenshots

The screenshots below are genuine captures from the running local application connected to the live Spring Boot + MySQL 8 backend (`12 Textbooks Ready Now — Live database catalog`).

### Homepage & Hero Section
![BookBridge Homepage Hero](docs/screenshots/homepage-hero.jpg)

### Browse Academic Books
![BookBridge Browse Books Grid](docs/screenshots/browse-books.jpg)

### List a Book Modal
![BookBridge List a Book Modal](docs/screenshots/list-book-modal.jpg)

### My BookBridge Activity Drawer (Requests & Handovers)
![BookBridge Activity Drawer](docs/screenshots/activity-drawer.jpg)

> *Screenshots for Book Details modal, Login/Register modal, Admin Console (`/admin`), and mobile viewport have not been captured yet.*

---

## Technology Stack

### Frontend
- **React 18** & **JavaScript** (ESM)
- **Vite 6** (dev server & production bundler)
- **Tailwind CSS 3** & **Lucide React** icons
- **React Router DOM 6** (`/` and `/admin`)
- **Axios** (REST client with Bearer JWT interceptor & health check)
- **ESLint 9**

### Backend
- **Java 21** (verified with JDK `21.0.12`)
- **Spring Boot 3.3.5**
- **Spring Web** (REST APIs)
- **Spring Data JPA** / **Hibernate**
- **Spring Security 6** (stateless filter chain, BCrypt password hashing, `@PreAuthorize`)
- **JJWT 0.12.6** (HS256 JWT tokens)
- **Bean Validation** (`jakarta.validation`)
- **Lombok**
- **MySQL Connector/J**

### Database & Tooling
- **MySQL 8**
- **Apache Maven 3.9.9** (bundled via `backend/mvnw.cmd` & `backend/mvnw`)
- **JUnit 5** & **Mockito** (via `spring-boot-starter-test`)
- **Git**, **GitHub**, and **Postman**

---

## System Architecture

```mermaid
flowchart LR
    U[Student / Admin Browser] --> R["React 18 + Vite Frontend\n(Tailwind CSS, Axios)"]
    R -- "REST API + JWT Bearer" --> S["Spring Boot 3 Backend\n(Spring Security + Validation)"]
    R -. "Fallback when API offline" .-> D["Local Demo Store\n(mockBooks.js + localStorage)"]
    S --> SVC["Service Layer\n(Business Rules + @Scheduled Expiry)"]
    SVC --> JPA["Spring Data JPA / Hibernate"]
    JPA --> DB[("MySQL 8 Database\n14 Normalized Tables")]
```

---

## Application Workflow & Status Lifecycle

1. **Browse freely** — Any visitor opens `/` and searches/filters available textbooks without creating an account.
2. **List a book** — A logged-in student adds a physical copy (`SELL`, `DONATE`, or `EXCHANGE`). Multiple students can list copies of the same ISBN because `books` metadata is separated from `book_listings`.
3. **Request / Reserve** — Another student signs in and submits a purchase reservation, donation request, or exchange offer (self-reservation is blocked).
4. **Seller acceptance** — Only the listing owner can accept/reject. Acceptance transitions the listing to `RESERVED`, declines competing pending requests, opens a conversation thread, and sets a **48-hour expiry window**.
5. **Mutual extension (optional)** — Either student may request a one-time **+24-hour** extension; it activates only when both agree.
6. **Dual handover confirmation** — Both buyer and seller confirm physical handover. Once both confirmations exist, the system automatically completes the transaction and updates the listing status based on listing type.

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE: Student publishes listing
    AVAILABLE --> RESERVED: Seller accepts request\n(48h timer starts)
    RESERVED --> AVAILABLE: 48h timer expires\n(Transaction -> EXPIRED)
    RESERVED --> SOLD: Both confirm handover (SELL)
    RESERVED --> DONATED: Both confirm handover (DONATE)
    RESERVED --> EXCHANGED: Both confirm handover (EXCHANGE)
    AVAILABLE --> REMOVED: Admin moderation
```

---

## Database Design

Defined in [database/schema.sql](database/schema.sql) with **14 normalized MySQL 8 tables**:

| Table | Responsibility |
|---|---|
| `colleges` | Participating college names and cities. |
| `users` | Student and admin accounts (`role`: `STUDENT`/`ADMIN`, `status`: `ACTIVE`/`SUSPENDED`). |
| `books` | Shared catalog metadata (`title`, `author`, `isbn`, `edition`, `category`, `course`, `semester`). |
| `book_listings` | Individual physical copies owned by students (`condition`, prices, `listing_type`, `status`, image). |
| `book_requests` | Buyer/recipient requests for `SELL` and `DONATE` listings. |
| `exchange_requests` | Book swap proposals including offered book details. |
| `wishlists` | Unique `(user_id, listing_id)` saved books per user. |
| `conversations` | One messaging thread per `(listing_id, buyer_id, seller_id)`, unlocked after acceptance. |
| `messages` | REST-persisted chat messages inside a conversation. |
| `transactions` | Tracks `RESERVED` / `COMPLETED` / `EXPIRED` state, `expires_at`, extension flags, and dual handover flags. |
| `reviews` | Schema-ready table for post-transaction ratings (1–5) between participants. |
| `notifications` | User alerts for new requests, acceptances, expiries, and handover confirmations. |
| `reports` | User-submitted listing moderation reports (`OPEN` / `RESOLVED` / `DISMISSED`). |
| `audit_logs` | Schema-ready audit trail table for platform actions. |

### Core Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOK_LISTINGS : sells
    BOOKS ||--o{ BOOK_LISTINGS : "catalog for"
    BOOK_LISTINGS ||--o{ BOOK_REQUESTS : receives
    USERS ||--o{ BOOK_REQUESTS : submits
    BOOK_LISTINGS ||--o{ EXCHANGE_REQUESTS : receives
    USERS ||--o{ EXCHANGE_REQUESTS : proposes
    BOOK_LISTINGS ||--o{ TRANSACTIONS : tracks
    USERS ||--o{ TRANSACTIONS : "buyer / seller"
    BOOK_LISTINGS ||--o{ CONVERSATIONS : unlocks
    CONVERSATIONS ||--o{ MESSAGES : contains
    USERS ||--o{ WISHLISTS : saves
    BOOK_LISTINGS ||--o{ WISHLISTS : saved_in
    BOOK_LISTINGS ||--o{ REPORTS : flagged_by
    USERS ||--o{ NOTIFICATIONS : receives
```

---

## Project Structure

```text
BookBridge/
├── frontend/
│   ├── public/images/
│   │   ├── banners/              # Hero photograph + SVG fallback
│   │   ├── books/                # 24 local academic textbook cover SVGs
│   │   └── placeholders/         # Local fallback cover
│   ├── src/
│   │   ├── components/           # ActivityDrawer, AuthModal, BookCard, BookDetailsModal, Footer, Header, ListingFormModal
│   │   ├── context/              # AuthContext, MarketplaceContext, ToastContext
│   │   ├── data/                 # mockBooks.js (24 seeded books & demo users)
│   │   ├── pages/                # HomePage (/), AdminPage (/admin)
│   │   ├── services/             # api.js (Axios + health check), demoStore.js (localStorage engine)
│   │   └── utils/                # formatters.js
│   ├── .env.example
│   ├── vercel.json               # SPA routing rewrites for / and /admin
│   └── package.json
├── backend/
│   ├── .mvn/wrapper/             # Maven Wrapper 3.3.2 (downloads Apache Maven 3.9.9)
│   ├── mvnw / mvnw.cmd           # Cross-platform Maven Wrapper scripts
│   ├── src/main/java/com/bookbridge/
│   │   ├── config/               # AdminBootstrapConfig
│   │   ├── controller/           # 9 REST controllers
│   │   ├── dto/                  # BookBridgeDtos (records with validation)
│   │   ├── entity/               # JPA entities
│   │   ├── enums/                # Domain enums
│   │   ├── exception/            # ApiException, GlobalExceptionHandler
│   │   ├── repository/           # Spring Data JPA repositories
│   │   ├── security/             # JwtUtil, JwtAuthFilter, CustomUserDetailsService, SecurityConfig
│   │   └── service/              # AuthService, ListingService, RequestService, TransactionService, AdminService
│   ├── src/main/resources/application.properties
│   ├── src/test/java/com/bookbridge/service/TransactionServiceTest.java
│   ├── .env.example
│   └── pom.xml
├── database/
│   ├── schema.sql                # 14-table MySQL 8 schema
│   └── sample-data.sql           # Seed colleges, users, 12 books, and 12 listings
├── docs/screenshots/             # Genuine application screenshots
├── scripts/generate-covers.mjs   # Local SVG cover generator script
├── .gitignore
└── README.md
```

---

## Installation and Setup (Windows PowerShell)

### Prerequisites
- **Java JDK 21** (e.g. `C:\Program Files\Java\jdk-21.0.12`)
- **MySQL Server 8.0** running locally
- **Node.js 18+** and **npm**
- **Git**
- *(No separate global Maven installation needed — `backend\mvnw.cmd` is included.)*

### 1. Clone the Repository
```powershell
git clone https://github.com/Vennetianusha/BookBridge.git
cd BookBridge
```

### 2. Create Database & Import SQL (PowerShell-compatible)
PowerShell reserves the `<` operator, so use `SOURCE` inside the MySQL shell:
```powershell
mysql -u root -p
```
Inside the `mysql>` prompt:
```sql
SOURCE C:/projects/BookBridge/database/schema.sql;
SOURCE C:/projects/BookBridge/database/sample-data.sql;
SHOW DATABASES;
USE bookbridge;
SHOW TABLES;
EXIT;
```

### 3. Configure & Start the Backend (Terminal 1)
PowerShell environment variables apply only to the current terminal session. Never commit real credentials.
```powershell
$env:JAVA_HOME="C:\Program Files\Java\jdk-21.0.12"
$env:DB_URL="jdbc:mysql://localhost:3306/bookbridge?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"

# Securely prompt for your MySQL root password
$securePwd = Read-Host "Enter your MySQL root password" -AsSecureString
$env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePwd))

# Set a strong random secret (>= 32 bytes)
$env:JWT_SECRET="REPLACE_WITH_YOUR_STRONG_SECRET_AT_LEAST_32_CHARS"

# Optional: bootstrap a local ADMIN account on startup
$env:APP_ADMIN_EMAIL="admin@bookbridge.local"
$env:APP_ADMIN_PASSWORD="REPLACE_WITH_LOCAL_ADMIN_PASSWORD"

cd C:\projects\BookBridge\backend
.\mvnw.cmd spring-boot:run
```
Backend runs on **`http://localhost:8080`**.

### 4. Install & Start the Frontend (Terminal 2)
```powershell
cd C:\projects\BookBridge\frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Frontend runs on **`http://localhost:5173`**. When the backend is running, it connects automatically; if stopped, it falls back seamlessly to local Demo Data.

---

## API Documentation

All endpoints are verified directly against the 9 controllers in `backend/src/main/java/com/bookbridge/controller/`.

### Authentication (`AuthController`)
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new `STUDENT` account and return JWT | Public |
| `POST` | `/api/auth/login` | Authenticate user and return JWT | Public |
| `GET` | `/api/auth/me` | Return current authenticated user profile | Bearer JWT |

### Books & Listings (`BookController`, `ListingController`)
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `GET` | `/api/books` | Search/filter public listings (`q`, `category`, `city`, `type`) | Public |
| `GET` | `/api/books/{id}` | Get single listing details | Public |
| `GET` | `/api/listings` | Search/filter public listings (`q`, `category`, `city`, `type`) | Public |
| `GET` | `/api/listings/{id}` | Get single listing details | Public |
| `POST` | `/api/listings` | Create a new book listing | Bearer JWT |
| `PUT` | `/api/listings/{id}` | Edit own `AVAILABLE` listing | Bearer JWT (Owner) |
| `DELETE` | `/api/listings/{id}` | Delete own `AVAILABLE` listing | Bearer JWT (Owner) |

### Requests & Exchange (`BookRequestController`, `ExchangeController`)
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `POST` | `/api/book-requests` | Request/reserve an `AVAILABLE` listing | Bearer JWT |
| `GET` | `/api/book-requests/my` | View outgoing requests | Bearer JWT |
| `GET` | `/api/book-requests/incoming` | View incoming requests on own listings | Bearer JWT |
| `PUT` | `/api/book-requests/{id}/accept` | Accept request, reserve 48h, decline others, unlock chat | Bearer JWT (Owner) |
| `PUT` | `/api/book-requests/{id}/reject` | Reject a pending request | Bearer JWT (Owner) |
| `POST` | `/api/exchange-requests` | Propose a book exchange with offered book details | Bearer JWT |
| `PUT` | `/api/exchange-requests/{id}/accept` | Accept an exchange proposal | Bearer JWT (Owner) |
| `PUT` | `/api/exchange-requests/{id}/reject` | Reject an exchange proposal | Bearer JWT (Owner) |

### Transactions (`TransactionController`)
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `GET` | `/api/transactions/my` | List buyer/seller transactions | Bearer JWT |
| `POST` | `/api/transactions/{id}/confirm-handover` | Confirm physical handover (auto-completes when both confirm) | Bearer JWT (Participant) |
| `POST` | `/api/transactions/{id}/request-extension` | Request one-time `+24h` extension (activates when both agree) | Bearer JWT (Participant) |

### Wishlist & Messaging (`WishlistController`, `ConversationController`)
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `GET` | `/api/wishlist` | Retrieve current user's wishlisted listings | Bearer JWT |
| `POST` | `/api/wishlist/{listingId}` | Add listing to wishlist | Bearer JWT |
| `DELETE` | `/api/wishlist/{listingId}` | Remove listing from wishlist | Bearer JWT |
| `GET` | `/api/conversations` | List conversations for current user | Bearer JWT |
| `GET` | `/api/conversations/{id}/messages` | Get messages in a conversation | Bearer JWT (Participant) |
| `POST` | `/api/conversations/{id}/messages` | Send a message in a conversation | Bearer JWT (Participant) |

### Admin (`AdminController`)
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| `GET` | `/api/admin/dashboard` | Summary counts (students, listings, reservations, completed, reports) | `ROLE_ADMIN` |
| `GET` | `/api/admin/users` | List all users | `ROLE_ADMIN` |
| `GET` | `/api/admin/listings` | List all listings (including removed) | `ROLE_ADMIN` |
| `PUT` | `/api/admin/listings/{id}/status` | Moderate listing status | `ROLE_ADMIN` |
| `GET` | `/api/admin/reports` | List submitted reports | `ROLE_ADMIN` |

---

## Security

- **Stateless JWT authentication** via `JwtUtil` + `JwtAuthFilter` (HS256, `>= 32`-byte secret enforced at startup).
- **BCrypt password hashing** via Spring Security `BCryptPasswordEncoder`.
- **Role-based authorization**: `/api/admin/**` restricted to `ROLE_ADMIN` both in `SecurityConfig` and via `@PreAuthorize("hasRole('ADMIN')")`.
- **Ownership & participant checks**: Only listing owners can edit/delete listings or accept/reject requests; only transaction/conversation participants can confirm handover or read/send messages; self-reservation is blocked.
- **Input validation**: Bean Validation (`@NotBlank`, `@Email`, `@Size`, `@NotNull`) with centralized error responses in `GlobalExceptionHandler`.
- **Environment-based secrets**: Database credentials, JWT secret, CORS origins, and optional admin bootstrap values are read exclusively from environment variables — never hardcoded in source code.

---

## Testing

### Verified Backend Unit Tests
Executed using `.\mvnw.cmd clean test` (with `JAVA_HOME=C:\Program Files\Java\jdk-21.0.12`):
- **Suite**: `com.bookbridge.service.TransactionServiceTest` (JUnit 5 + Mockito)
- **Covered cases**:
  1. Single-party handover confirmation keeps transaction `RESERVED`.
  2. Dual confirmation automatically completes transaction and updates listing to `SOLD`.
  3. Overdue reservations expire automatically and return listings to `AVAILABLE`.
  4. One-time 24-hour extension applies only when both participants agree.
- **Last verified run**: `Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 — BUILD SUCCESS`.

### Verified Frontend Build & Lint
Executed in `frontend/`:
- `npm run build` — production Vite build succeeded (`dist/` generated with all 24 local textbook SVGs).
- `npm run lint` — ESLint passed with **0 errors** (7 minor warnings).

### Postman Testing Guide
1. `GET http://localhost:8080/api/listings` → confirms public catalog works without a token.
2. `POST http://localhost:8080/api/auth/register` or `/api/auth/login` → copy returned `token`.
3. Add header `Authorization: Bearer <token>` in Postman for protected routes (`POST /api/listings`, `POST /api/book-requests`, etc.).
4. Verify `GET http://localhost:8080/api/admin/dashboard` returns `403 Forbidden` for `STUDENT` tokens and `200 OK` for `ADMIN` tokens.

---

## Deployment

*No live production URL is currently deployed.*

- **Frontend on Vercel**:
  1. Import this GitHub repository into Vercel.
  2. Set **Root Directory** to `frontend`.
  3. Build command: `npm run build`, Output directory: `dist`.
  4. `frontend/vercel.json` is preconfigured for SPA refreshes on `/` and `/admin`.
  5. Leave `VITE_API_BASE_URL` empty to run in **Demo Mode**, or set it to your deployed Spring Boot `/api` URL for live persistence.
- **Backend & Database**: Deploy the Spring Boot JAR (`.\mvnw.cmd package`) to a Java 21 host (e.g., Render, Railway, or AWS) connected to a managed MySQL 8 instance, configuring `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, and `CORS_ALLOWED_ORIGINS` as platform environment variables.

---

## Future Enhancements

- College-based discovery and campus pickup map pins.
- Course/semester-aware book recommendations.
- Email/SMS pre-expiry notifications before the 48-hour reservation window closes.
- Improved automated exchange matching (matching "offered" vs "wanted" titles).
- Dedicated mobile application / PWA with ISBN barcode scanning.

---

## Limitations

- **Physical handover**: Book exchanges and purchases take place in person between students.
- **No online payment gateway**: BookBridge tracks reservation and handover confirmations only; it does not process payments.
- **Reservation is not a guarantee**: A 48-hour reservation holds the listing in the app, but physical handover depends on both students meeting and confirming.
- **MVP messaging**: Uses REST polling rather than WebSockets for real-time chat.
- **Demo Mode isolation**: Changes made while the backend is offline persist only in the local browser's `localStorage`.
