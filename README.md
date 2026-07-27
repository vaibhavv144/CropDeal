# CropDeal — Agricultural Trading Platform

CropDeal connects farmers directly with dealers, eliminating middlemen and ensuring fair pricing. Farmers list crops; dealers browse, subscribe, purchase (UPI / Credit Card / Razorpay), rate farmers, and download PDF invoices; admins manage users.

## Technology Stack

| Layer | Stack |
|---|---|
| Backend | Java 21 · Spring Boot 3.4 · Spring Security (JWT) · Spring Data JPA · PostgreSQL |
| Frontend | Next.js 16 (App Router) · TypeScript (strict) · Tailwind CSS v4 |
| PDF | OpenPDF (invoice reports with 10% tax summary) |
| Payments | Razorpay (test-mode, placeholder keys) |
| API Docs | springdoc-openapi (Swagger UI) |

## Project Structure

```
CropMarket/
├── backend/    # Spring Boot API (port 8080)
│   └── src/main/java/com/cropdeal/
│       ├── config/      # SecurityConfig, OpenApiConfig, DataSeeder
│       ├── security/    # JwtService, JwtAuthenticationFilter
│       ├── entity/      # User, Role, Crop, BankAccount, Invoice, Rating, Subscription, CartItem
│       ├── repository/  # Spring Data JPA repositories
│       ├── service/     # Business logic + RazorpayService, InvoicePdfService, EmailService
│       ├── controller/  # Auth, Farmer, Dealer, User, Admin REST controllers
│       ├── dto/         # Request/response records, ApiResponse envelope
│       └── exception/   # GlobalExceptionHandler
└── frontend/   # Next.js app (port 3000)
    └── src/
        ├── app/         # Routes (login, signup, dashboard, farmer/, dealer/, admin/, ...)
        ├── components/  # Navbar, guards, Modal, Toast, StarRating, CropForm, ...
        ├── lib/         # api.ts (API client), auth.ts (JWT), validators, auth-context
        └── types/       # API models and Razorpay typings
```

## Prerequisites

- Java 21 + Maven
- Node.js 18+ and npm
- PostgreSQL running on `localhost:5432`

## Getting Started

### 1. Database

```bash
# role + database expected by backend/src/main/resources/application.yml
psql -h localhost -d postgres -c "CREATE ROLE postgres WITH LOGIN SUPERUSER PASSWORD 'postgres'"  # if missing
psql -h localhost -U postgres -c "CREATE DATABASE cropdeal"                                       # if missing
```

Tables are auto-created by Hibernate (`ddl-auto: update`). On first start the app seeds the three roles (Farmer / Dealer / Admin) and an admin account: **admin@cropdeal.com / Admin@123**.

### 2. Backend

```bash
cd backend
mvn spring-boot:run
```

- API: http://localhost:8080/api
- Swagger UI: http://localhost:8080/swagger-ui.html (use the Authorize button with a JWT from `/api/auth/login`)

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

- App: http://localhost:3000 (API base URL configured in `frontend/.env.local` via `NEXT_PUBLIC_API_URL`)

## Roles & Key Flows

- **Farmer** — crop CRUD, reviews received, sales invoices + PDF
- **Dealer** — marketplace, per-dealer cart, subscriptions, checkout (UPI / Credit Card / Razorpay), ratings CRUD, purchase invoices + PDF
- **Admin** — list/search users, enable/disable, delete, per-user invoice PDF

All API responses use the envelope `{ "success": boolean, "message": string, "data": T }`. Auth is a stateless JWT (90-minute expiry) carrying `sub`, `email`, and `roles`.

## Configuration Notes

- **SMTP email is disabled by default** (no credentials required). To enable welcome/login emails: uncomment the `spring.mail` block in `backend/src/main/resources/application.yml`, fill in your SMTP credentials, and set `app.mail.enabled: true`. While disabled, the app logs "email skipped" instead of sending.
- **Razorpay uses placeholder keys** (`app.razorpay.key-id` / `key-secret` in `application.yml`). Replace with your Razorpay test keys to exercise the Razorpay checkout; the UPI and Credit Card flows work without them.
- **JWT secret** (`app.jwt.secret`) is a dev value — change it for anything beyond local development.
