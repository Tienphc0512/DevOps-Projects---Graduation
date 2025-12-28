# Centsimple - Technical Master Document

**Version:** 2.0
**Date:** August 7, 2025
**Purpose:** This document serves as the single, all-encompassing source of truth for the Centsimple project. Its primary purpose is to provide a new, specialized AI Gem with a complete and exhaustive understanding of the project's history, architecture, code, and future roadmap, enabling 100% technical continuity without external access.

## 1. Project Summary

### Core Function

Centsimple is a full-stack personal finance management application. Its primary purpose is to provide users with a clean, intuitive, and comprehensive platform to track income and expenses, manage dedicated savings goals, and gain unique, AI-powered insights into their financial habits.

### Target User

The application is specifically designed and branded for young professionals in Canada. This focus allows for tailored features like the AI-powered Tax Tip Finder and "Opportunity Spotlights" that provide advice relevant to the Canadian financial landscape (e.g., TFSAs and RRSPs).

### Technical Goal

The main technical objective was to build a modern, professional, and scalable full-stack application following industry best practices. Key architectural goals included:

- A decoupled architecture, with a separate frontend single-page application (SPA) and a backend REST API.
- A secure and robust authentication system using modern standards (JWTs in httpOnly cookies).
- A maintainable and scalable codebase, achieved through a clean project structure, component-based design, and the extraction of complex logic into reusable custom hooks.
- A professional deployment workflow, preparing the application for a real-world production environment with separate services and environment-aware configurations.

## 2. Technical Architecture & Stack

### Technology Stack

| Category       | Technology / Tool            | Rationale                                                                                                                                                                                                      |
| :------------- | :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**   | React (with Vite)            | Chosen for its component-based architecture, vast ecosystem, and high performance. Vite provides an extremely fast and modern development environment.                                                         |
|                | Tailwind CSS (v4)            | Selected over component libraries like Material UI to maximize learning and provide total creative control. The CSS-first approach of v4 was adopted for its modern, streamlined configuration.                |
|                | React Router                 | The industry standard for handling client-side routing in a React SPA, enabling a seamless multi-page experience without full page reloads.                                                                    |
|                | React Context & Custom Hooks | Used for global state management (authentication) and for encapsulating complex, reusable component logic (e.g., `useTransactionManager`, `useSavingsManager`), which dramatically cleaned up page components. |
|                | Chart.js                     | A powerful, flexible, and free library for creating the data visualizations on the Insights page. Chosen for its ease of use and extensive documentation.                                                      |
| **Backend**    | Node.js & Express.js         | The standard choice for building fast, scalable, and lightweight REST APIs in JavaScript, allowing for a consistent language across the full stack.                                                            |
|                | Passport.js                  | The industry-standard authentication middleware for Node.js. Its modular "strategy" pattern allowed us to easily implement both local (username/password) and JWT-based authentication.                        |
|                | Prisma                       | A modern, next-generation ORM chosen for its excellent developer experience, type safety, and powerful query engine (including aggregations, groupBy, and atomic transactions via `prisma.$transaction`).      |
|                | Nodemailer                   | The standard library for sending emails from a Node.js application, used for our critical email verification flow.                                                                                             |
|                | @google/genai                | The official Google GenAI SDK for Node.js, used to handle all communication with the Gemini API for the "Smart Advisor" features.                                                                              |
| **Database**   | PostgreSQL                   | A powerful, open-source, and highly reliable relational database. Chosen for its robustness and strong support within the Prisma ecosystem.                                                                    |
| **Deployment** | Render                       | A modern Platform as a Service (PaaS) chosen for its simplicity and ability to host all parts of our application (frontend, backend) in one place with a generous free tier.                                   |
|                | Aiven                        | A managed database provider selected for its permanent free-tier PostgreSQL database, which is more suitable for a long-term portfolio project than Render's expiring free database.                           |

### System Design

The application is designed as a classic three-tier, decoupled system, deployed as three separate, independently scalable services:

- **Frontend (React SPA):** A Static Site hosted on Render. It is responsible for all UI rendering and user interaction. It communicates with the backend via REST API calls.
- **Backend (Node.js/Express API):** A Web Service hosted on Render. It is the "brain" of the application, responsible for all business logic, database interactions, and authentication.
- **Database (PostgreSQL):** A managed database hosted on Aiven. It is the single source of truth for all persistent data.

### Service Infrastructure: Domain, DNS, and Email

A significant architectural iteration involved migrating the project to a professional, production-grade deployment setup, triggered by an external provider policy change. This resulted in a more secure and robust application infrastructure.

- **Email Service:** The application uses **Resend** for transactional emails (e.g., account verification). This was a migration from an initial Nodemailer/SMTP setup, which was blocked by the hosting provider. Resend uses standard HTTPS API calls, bypassing SMTP port restrictions.
- **Custom Domain:** The application is hosted at the custom domain **`centsimple.app`**, which was acquired for free via the GitHub Student Developer Pack. The Render frontend service is configured to be served from this domain, with Render providing a free, managed SSL certificate.
- **Email Sending Domain:** To follow security best practices for email reputation, emails are sent from a dedicated, authenticated subdomain: **`verify.centsimple.app`**.
- **DNS Configuration:** The domain registrar (Name.com) is configured with the following critical records to make all services functional:
  - **A Record:** Points the root domain (`centsimple.app`) to Render's IP address.
  - **CNAME Record:** Points the `www` subdomain to the Render service for redirection.
  - **SPF and DKIM Records (TXT):** The required records from Resend to authenticate the `verify.centsimple.app` subdomain, ensuring high deliverability.
  - **DMARC Record (TXT):** A record for `_dmarc` to set a monitoring policy (`p=none`), completing the professional email security setup.
- **CORS Policy:** The backend maintains a secure and flexible CORS policy via the `CORS_ALLOWED_ORIGINS` environment variable, which holds a comma-separated list of trusted origins (e.g., `https://centsimple.app`, `https://www.centsimple.app`).

### Deployment Architecture: From Cross-Origin to Same-Origin Proxy

A critical architectural decision was made during deployment to solve a modern browser security issue. Initially, the application used a direct **cross-origin** setup. This was later refactored to a more robust **same-origin proxy** setup. Understanding the evolution of the production environment and how the local development environment differs is key to understanding the final architecture.

#### Production Setup 1 (The Old Way: Direct Cross-Origin)

- **How it Worked:** The frontend application, hosted at `https://centsimple.onrender.com`, was configured to make direct API calls to the backend's full URL, `https://centsimple-api.onrender.com`. This setup worked correctly on many platforms (e.g., Chrome on Windows) but consistently failed on Apple devices.
- **Key Configuration:**
  - Frontend `VITE_API_BASE_URL`: `https://centsimple-api.onrender.com/api`
  - Backend Cookie `sameSite` setting: `'none'`
  - **Render Rewrite Rule:** A single rewrite rule was required for the Single Page Application (SPA) to function correctly: `Source: /*` -> `Destination: /index.html`. This rule ensures that if a user refreshes the page on a client-side route (like `/dashboard`), the server returns the main `index.html` file, allowing React Router to take over.
- **The Fatal Flaw:** Because the frontend and backend were on different subdomains, the authentication cookie sent from the backend was considered a **"third-party cookie"** by the browser. Modern privacy-focused browsers, particularly Safari on all Apple devices, block third-party cookies by default due to features like "Prevent Cross-Site Tracking." This caused the login to fail for a significant portion of users.

##### API Call Journey (Old Production Setup)

| Step  | Action                                         | Details                                                                                                                                                                                                                                                                                               |
| :---- | :--------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | **Frontend Builds URL**                        | The `api.service.js` file uses the absolute `VITE_API_BASE_URL` to construct a full URL string: `"https://centsimple-api.onrender.com/api/transactions"`.                                                                                                                                             |
| **2** | **Browser Makes Request**                      | The `fetch` command is called with this absolute URL. The browser sees the destination (`centsimple-api...`) is a different origin from the current page (`centsimple...`).                                                                                                                           |
| **3** | **CORS Interaction**                           | Because it's a cross-origin request, the browser performs a **CORS preflight check**. It sends an `OPTIONS` request to the backend. The backend's `cors` middleware confirms the frontend's origin is allowed and approves the request.                                                               |
| **4** | **Network Request**                            | After the successful CORS check, the browser sends the actual `GET` request directly to the backend service's public URL.                                                                                                                                                                             |
| **5** | **Backend Responds**                           | The backend processes the request and sends a response back, including the `Set-Cookie` header containing the JWT.                                                                                                                                                                                    |
| **6** | **Browser Handles Cookie (The Failure Point)** | The browser receives the cookie. **On Safari (iOS/iPadOS/macOS):** It identifies the cookie as "third-party" because it comes from a different domain. It is **blocked/discarded**, and the user is not logged in. **On Chrome (Windows):** The cookie is typically accepted, and the login succeeds. |

#### Production Setup 2 (The New Way: Same-Origin via Proxy)

- **How it Works:** The frontend now makes API calls to a relative path on its **own domain** (e.g., `/api/transactions`). A reverse proxy rule on the hosting platform (Render) intercepts these requests and forwards them to the backend server. To the browser, it looks like the entire application is running from a single domain.
- **Key Configuration:**
  - Frontend `VITE_API_BASE_URL`: `/api`
  - Backend Cookie `sameSite` setting: `'strict'`
  - **Render Rewrite Rules:** Two rules are required on the frontend service. The API rule must come first to be evaluated before the general SPA rule.
    1.  `Source: /api/*` -> `Destination: https://centsimple-api.onrender.com/api/*` (The API Proxy Rule)
    2.  `Source: /*` -> `Destination: /index.html` (The SPA Catch-all Rule)
- **The Solution:** The authentication cookie is now a **"first-party cookie"** because it appears to come from the same domain as the website. It is accepted by all browsers, and we can use the more secure `sameSite: 'strict'` setting.

##### API Call Journey (New Production Setup)

| Step  | Action                                         | Details                                                                                                                                                                                                                                                                                                  |
| :---- | :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | **Frontend Builds URL**                        | The `api.service.js` file uses the relative `VITE_API_BASE_URL` to construct a relative URL string: `"/api/transactions"`.                                                                                                                                                                               |
| **2** | **Browser Makes Request**                      | The `fetch` command is called with this relative URL. The browser **automatically prepends the current page's origin** to create a full URL: `"https://centsimple.onrender.com/api/transactions"`.                                                                                                       |
| **3** | **CORS Interaction**                           | Because the request is being sent to the **same origin**, the browser **does not perform a CORS check**. The request is allowed by default.                                                                                                                                                              |
| **4** | **Network Request**                            | A **same-origin** request is sent to the frontend service's public URL.                                                                                                                                                                                                                                  |
| **5** | **Render Proxy Intercepts**                    | The request arrives at the frontend service. Render's proxy engine checks its rules and finds a match for `/api/*`. It forwards the request to the backend service's full URL. This step is invisible to the browser.                                                                                    |
| **6** | **Backend Responds**                           | The backend processes the request and sends a response back through the proxy.                                                                                                                                                                                                                           |
| **7** | **Browser Handles Cookie (The Success Point)** | The response (and the `Set-Cookie` header) arrives at the browser appearing to come from `https://centsimple.onrender.com`. The browser sees the cookie is from the same origin as the page. It is a "first-party cookie" and is **accepted by all browsers**, including Safari. Login works everywhere. |

#### Local Development Setup (Cross-Origin)

The local development environment is **completely unchanged and unaffected** by the production fixes. It uses a cross-origin architecture that is made possible entirely by the `cors` middleware.

- **Key Configuration:**
  - Frontend `VITE_API_BASE_URL`: `http://localhost:5001/api`
  - Backend Cookie `sameSite` setting: `'none'`
  - Backend `CORS_ALLOWED_ORIGINS`: `"http://localhost:5173,http://127.0.0.1:5173"`

##### API Call Journey (Local Development)

| Step  | Action                                         | Details                                                                                                                                                                                                                                                                         |
| :---- | :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1** | **Frontend Builds URL**                        | The `api.service.js` file uses the absolute `VITE_API_BASE_URL` to construct a full URL string: `"http://localhost:5001/api/transactions"`.                                                                                                                                     |
| **2** | **Browser Makes Request**                      | The `fetch` command is called with this absolute URL. The browser sees the destination port (`5001`) is different from the current page's port (`5173`) and treats it as a different origin.                                                                                    |
| **3** | **CORS Interaction (The Key Step)**            | Because it's a cross-origin request, the browser performs a **CORS preflight check**. It sends an `OPTIONS` request to `http://localhost:5001`. The backend's `cors` middleware sees the origin `http://localhost:5173` is in its allowlist and responds with approval headers. |
| **4** | **Network Request**                            | After the successful CORS check, the browser sends the actual `GET` request to the backend server.                                                                                                                                                                              |
| **5** | **Backend Responds**                           | The backend processes the request and sends a response back, including the `Set-Cookie` header with `sameSite: 'none'`.                                                                                                                                                         |
| **6** | **Browser Handles Cookie (The Success Point)** | The browser receives the cookie. Because the cookie is explicitly marked with `sameSite: 'none'` and `secure: true`, the browser accepts it for this cross-origin context. Login and all API calls work as expected.                                                            |

### Database Schema

```mermaid
erDiagram
    User {
        Int id PK
        String email UK
        String firstName
        String lastName
        String password
        Boolean isVerified
        String verificationToken
        DateTime verificationTokenExpires
    }

    Category {
        Int id PK
        String name
        Int userId FK "Nullable"
    }

    Transaction {
        Int id PK
        Float amount
        String description
        DateTime date
        TransactionType type "ENUM('INCOME', 'EXPENSE', 'TRANSFER')"
        Int categoryId FK "Nullable"
        Int userId FK
        Int savingGoalId FK "Nullable"
        Int linkedTransactionId FK "Nullable, Unique"
    }

    UserPinnedCategory {
        Int userId PK, FK
        Int categoryId PK, FK
    }

    SavingGoal {
        Int id PK
        String name
        Float initialBalance
        Float targetAmount "Nullable"
        DateTime targetDate "Nullable"
        Boolean isCompleted
        Int userId FK
    }

    User ||--o{ Category : "creates custom"
    User ||--o{ Transaction : "owns"
    User ||--o{ UserPinnedCategory : "pins"
    User ||--o{ SavingGoal : "creates"
    Category ||--o{ Transaction : "categorizes"
    Category ||--o{ UserPinnedCategory : "is pinned by"
    SavingGoal ||--o{ Transaction : "has history"
    Transaction }o--o| Transaction : "is linked to"
```

### API Endpoints

| Method | URL                             | Protected | Payload                                                             | Success Response                                                           | Core Logic                                                                                                                             |
| :----- | :------------------------------ | :-------- | :------------------------------------------------------------------ | :------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/auth/register`            | No        | `firstName`, `lastName`, `email`, `password`                        | 201, `{ message, user }`                                                   | Hashes password, creates user, sends verification email. Secure against enumeration.                                                   |
| GET    | `/api/auth/verify-email`        | No        | `token` (query param)                                               | 200, `{ message }`                                                         | Verifies email token, updates user `isVerified` status.                                                                                |
| POST   | `/api/auth/resend-verification` | No        | `email`                                                             | 200, `{ message }`                                                         | Resends verification email for unverified accounts. Secure against enumeration.                                                        |
| POST   | `/api/auth/login`               | No        | `email`, `password`                                                 | 200, `{ user }` & token cookie                                             | Authenticates user, generates JWT, and sets `httpOnly` cookie.                                                                         |
| POST   | `/api/auth/logout`              | No        | -                                                                   | 200, `{ message }`                                                         | Clears the JWT cookie.                                                                                                                 |
| GET    | `/api/auth/profile`             | Yes       | -                                                                   | 200, `{ user }`                                                            | Returns the currently authenticated user's data.                                                                                       |
| GET    | `/api/categories`               | Yes       | -                                                                   | 200, `{ categories, pinnedIds }`                                           | Fetches all default and user-specific categories, sorted by pinned status.                                                             |
| POST   | `/api/categories/create`        | Yes       | `name`                                                              | 201, `{ category }`                                                        | Creates a new custom category for the user.                                                                                            |
| PUT    | `/api/categories/update/:id`    | Yes       | `name`                                                              | 200, `{ category }`                                                        | Updates a user's custom category.                                                                                                      |
| DELETE | `/api/categories/delete/:id`    | Yes       | -                                                                   | 200, `{ category }`                                                        | Deletes a user's custom category, preventing deletion if in use.                                                                       |
| PUT    | `/api/categories/:id/pin`       | Yes       | -                                                                   | 200/201, `{ message }`                                                     | Toggles the pinned status of a category for the user by creating/deleting a `UserPinnedCategory` record.                               |
| GET    | `/api/transactions`             | Yes       | `page`, `limit`, `categoryId`, `dateRange`, `search` (query params) | 200, `{ transactions, balance, pagination }`                               | Fetches a paginated and filtered list of the user's transactions.                                                                      |
| POST   | `/api/transactions/create`      | Yes       | `amount`, `description`, `date`, `type`, `categoryId`               | 201, `{ transaction, isPotentiallyDeductible }`                            | Creates a new transaction and checks if it is a potential tax deduction.                                                               |
| PUT    | `/api/transactions/update/:id`  | Yes       | `amount`, `description`, `date`, `type`, `categoryId`               | 200, `{ transaction, isPotentiallyDeductible }`                            | Updates a transaction and checks if it is a potential tax deduction.                                                                   |
| DELETE | `/api/transactions/delete/:id`  | Yes       | -                                                                   | 200, `{ transaction }`                                                     | Deletes an existing transaction.                                                                                                       |
| GET    | `/api/reports/summary`          | Yes       | `dateRange` (query param)                                           | 200, `{ totalIncome, totalExpense, expenseBreakdown, startDate, endDate }` | Performs complex database aggregations to generate summary data for the Insights page.                                                 |
| GET    | `/api/reports/ai-summary`       | Yes       | `dateRange` (query param)                                           | 200, `{ summary }`                                                         | Fetches an AI-generated summary of financial data for the "Key Insights" feature.                                                      |
| POST   | `/api/tips`                     | Yes       | `description`, `categoryName`                                       | 200, `{ tip }`                                                             | Generates a detailed, AI-powered tax tip for a specific expense.                                                                       |
| POST   | `/api/savings/create`           | Yes       | `name`, `targetAmount`, `targetDate`, `initialBalance`, `source`    | 201, `{ savingGoal }`                                                      | Creates a new saving goal, handling an optional initial balance from either an external source or the user's spendable cash.           |
| GET    | `/api/savings`                  | Yes       | -                                                                   | 200, `{ savingGoals, totalSavings }`                                       | Fetches a list of all the user's savings goals, including their calculated current balances and a total savings balance.               |
| GET    | `/api/savings/:goalId/history`  | Yes       | `page`, `limit` (query params)                                      | 200, `{ goal, history, pagination }`                                       | Retrieves the full details for a single saving goal, its current balance, and its paginated transaction history.                       |
| POST   | `/api/savings/:goalId/transfer` | Yes       | `amount`                                                            | 200, `{ transaction }`                                                     | A single endpoint to handle both contributions (negative amount) and simple withdrawals (positive amount) from a saving goal.          |
| POST   | `/api/savings/:goalId/spend`    | Yes       | `amount`, `description`, `date`, `categoryId`                       | 201, `{ expense, transfer }`                                               | Creates two linked transactions (an EXPENSE and a TRANSFER) within a single atomic database transaction.                               |
| PUT    | `/api/savings/update/:goalId`   | Yes       | `name`, `targetAmount`, `targetDate`                                | 200, `{ savingGoal }`                                                      | Updates the editable details of a saving goal, such as its name, target amount, or target date.                                        |
| PUT    | `/api/savings/close/:goalId`    | Yes       | -                                                                   | 200, `{ message }`                                                         | Closes a saving goal by setting its isCompleted flag to true and atomically transferring any remaining balance back to spendable cash. |

### Centsimple Balance Calculation Logic

This section serves as the single source of truth for how all major balances are calculated within the Centsimple application.

#### 1. Spendable Cash (Overall Balance)

This is the user's main operational balance, representing the money they have available for day-to-day use. It is the most fundamental calculation in the app.

**Formula:**

```
Spendable Cash = SUM(all INCOME) - SUM(all EXPENSE) + SUM(all TRANSFER)
```

**Explanation:**

- **INCOME** transactions are positive values that increase the balance.
- **EXPENSE** transactions are positive values that are subtracted, decreasing the balance.
- **TRANSFER** transactions are the key to linking savings.
  - A **Contribution** to savings is a negative transfer (e.g., `-200`), which decreases Spendable Cash.
  - A **Withdrawal** from savings is a positive transfer (e.g., `+50`), which increases Spendable Cash.

**Example:**
You earn $1000 (Income). You spend $300 on groceries (Expense). You contribute $200 to your Vacation Fund (Transfer).
`Spendable Cash = 1000 - 300 + (-200) = $500.`

#### 2. Total Savings Balance

This provides a high-level overview of the total amount of money the user has set aside across all of their savings goals and funds.

**Formula:**

```
Total Savings Balance = SUM(balance of every individual SavingGoal)
```

**Explanation:** This is a simple aggregation of the current balance of every savings goal the user has.

#### 3. Individual Savings Goal Balance

This is the calculation for a single savings goal, like a "Vacation Fund." This logic correctly accounts for money that may have been saved outside of the Centsimple app.

**Formula:**

```
Goal Balance = initialBalance - SUM(all TRANSFERS for that goal)
```

**Explanation:**

- `initialBalance`: This is the starting amount of the goal. It is only greater than zero if the user specified the funds were from an "External Account" during creation.
- `SUM(all TRANSFERS for that goal)`: We subtract the sum of transfers because contributions are negative. Subtracting a negative number correctly increases the balance.

**Example:**
You start a goal with $1000 from an external account (`initialBalance = 1000`). You contribute $200 from your Spendable Cash (a `TRANSFER` of `-200`). You withdraw $50 for an emergency (a `TRANSFER` of `+50`).
`Goal Balance = 1000 - (-200 + 50) = 1000 - (-150) = $1150.`

#### 4. Insights Page (Period-Based) Calculations

These calculations are unique to the Insights page and operate only on transactions within the user-selected date range (e.g., "This Month," "Last 90 Days").

**Net Earnings:**

- **Formula:** `Total Income (in period) - Total Expense (in period)`
- **Explanation:** This shows the user's operational surplus or deficit for the selected period, ignoring savings activity. It answers the question, "Did I earn more than I spent in my day-to-day life?"

**Net Savings:**

- **Formula:** `Total Contributions (in period) - (Total Withdrawals (in period) + Total Spends from Savings (in period))`
- **Explanation:** This shows the net change in the user's total savings for the period. It answers the question, "After all movements, how much did my savings actually grow?"

**Savings Rate (for AI Insights):**

- **Formula:** `(Net Savings / Total Income (in period)) * 100`
- **Explanation:** This metric, used by our AI analyst, calculates what percentage of the user's income for the period was successfully converted into net savings. It's a key indicator of their saving efficiency.

### Authentication & Authorization

The strategy is a modern, secure, token-based flow that is environment-aware to handle both local development and production deployment correctly.

1.  **Registration & Login:** A user registers or logs in via a `POST` request. The `passport-local` strategy verifies their credentials.
2.  **Token Issuance:** Upon successful login, the backend generates a JSON Web Token (JWT) containing the user's ID and other non-sensitive data. This token is signed with a `JWT_SECRET` from the environment variables.
3.  **Cookie Storage:** The JWT is sent to the browser and stored in a secure, `httpOnly` cookie. This prevents it from being accessed by client-side JavaScript, mitigating XSS attacks. The cookie's `sameSite` attribute is dynamically set:
    - **In Production:** Set to `strict`. This is possible because the reverse proxy makes the frontend and backend appear as the same origin. It's the most secure setting.
    - **In Local Development:** Set to `none`. This is necessary because the frontend (`localhost:5173`) and backend (`localhost:5001`) are on different ports and considered cross-origin.
4.  **Authorization:** For all subsequent requests to protected routes, the browser automatically attaches the JWT cookie.
5.  **Token Verification:** The backend uses the `passport-jwt` strategy to automatically extract the token from the cookie, verify its signature against the `JWT_SECRET`, and ensure it hasn't expired. If valid, it attaches the user's data to the `req` object, granting access to the controller.
6.  **Session Expiration:** If a request is made with an expired or invalid token, the backend returns a `401 Unauthorized` error. A global API interceptor on the frontend catches this specific error and automatically logs the user out.

### Project Directory Structure

```
Centsimple/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma # The single source of truth for the database schema
│   │   └── seed.js # The idempotent script for seeding default data
│   ├── src/
│   │   ├── assets/ # Holds static assets for the backend (e.g., email logo)
│   │   ├── config/ # Configuration files (Passport, Prisma client)
│   │   ├── controllers/ # The "brains" of the API (request/response logic)
│   │   │   └── savings.controller.js
│   │   ├── middlewares/ # Custom middleware (e.g., validators)
│   │   ├── routes/ # Defines the API endpoints
│   │   │   └── savings.route.js
│   │   ├── services/ # Business logic services (e.g., email sending)
│   │   └── app.js # The main Express server entry point
│   ├── .env.example # Template for environment variables
│   └── package.json
└── frontend/
    ├── public/ # Static assets (e.g., favicon)
    ├── src/
    │   ├── assets/ # Image assets for the frontend
    │   ├── components/ # Reusable UI components (Modals, Buttons, Charts, etc.)
    │   │   ├── AddSavingModal.jsx
    │   │   ├── ContributeModal.jsx
    │   │   ├── EditSavingModal.jsx
    │   │   ├── SavingGoalListItem.jsx
    │   │   ├── SavingsBarChart.jsx
    │   │   ├── SavingsDetails.jsx
    │   │   └── SpendFromSavingModal.jsx
    │   ├── context/ # React Context providers (e.g., AuthContext)
    │   ├── hooks/ # Reusable custom hooks (useDebounce, useCategoryManager, etc.)
    │   │   └── useSavingsManager.js
    │   ├── icons/ # Reusable SVG icon components
    │   ├── pages/ # Top-level page components (DashboardPage, LoginPage, etc.)
    │   │   ├── SavingsPage.jsx
    │   │   └── SavingGoalDetailPage.jsx
    │   ├── services/ # The API service module for making backend calls
    │   ├── utils/ # Utility functions (e.g., formatting)
    │   ├── App.jsx # The root component with routing
    │   ├── index.css # Global styles and Tailwind configuration
    │   └── main.jsx # The main application entry point
    ├── .env.local.example # Template for frontend environment variables
    └── package.json
```

## 3. Implementation Deep Dive: Logic, Challenges, & Rationale

### Key Decisions Log

#### Phase 1 (MVP)

- **`type` on Transaction vs. Category:** We decided to keep the `type` (INCOME/EXPENSE) on the `Transaction` model. This provides crucial flexibility to handle ambiguous categories (like "Work Reimbursements") and is essential for the future `TRANSFER` type needed for Savings Goals, which would be impossible if a category was rigidly defined as only "Income" or "Expense."
- **Idempotent Seed Script:** We refactored the initial destructive `deleteMany`/`createMany` seed script to a non-destructive "check-then-create" pattern. This ensures the seed script can be run safely on every single deployment without corrupting existing user data or breaking foreign key constraints.
- **Global API Error Interceptor:** We created a centralized `apiClient` on the frontend that uses dependency injection to access the `AuthContext`'s logout function. This solves the "circular dependency" problem and creates a robust system where any `401 Unauthorized` error from a protected route will automatically log the user out.
- **"Join Model" for Category Pinning:** Instead of adding a simple `isPinned` boolean to the `Category` model (which would be a global, not personal, setting), we created a new `UserPinnedCategory` "join" model. This correctly and professionally models a "many-to-many" relationship, ensuring that pins are personalized for each user and that default categories can be pinned without affecting other users.
- **Pivot to "Canadian-Focused" App:** We made a strategic decision to brand the application for Canadians to leverage my unique background as a Canadian Tax Preparer. This provides a unique selling proposition and a clear vision for future features like the TFSA/RRSP tracker and the AI-powered tax tips.

#### Phase 2 (Smart Advisor)

- **AI Service Selection:** Decision: To use the Google Gemini API for all generative AI features. Rationale: The Gemini API provides a generous free tier that is well-suited for the development and light-use deployment of a portfolio project, avoiding costs while providing access to powerful models.
- **AI Feature UX - Asynchronous vs. Synchronous:** Decision: The "AI Tax Tip" feature was explicitly designed to be asynchronous. The transaction modal closes instantly, and the tip appears on the dashboard a few moments later with its own loading state. Rationale: This provides a superior, non-blocking user experience. Forcing the user to wait in the modal for the AI to respond would make the application feel slow and unresponsive. This pattern respects the user's primary action (saving the transaction) and treats the AI tip as a secondary, background process.
- **AI Cost Optimization - Two-Step AI Chaining:** Decision: The "AI Tax Tip" feature will not call the powerful generative model for every expense. Instead, it uses a two-step process: a fast, cheap AI classifier runs first, and only if it returns a positive match does the second, more expensive generative AI call get made. Rationale: This significantly reduces the potential cost and API usage of the feature, making it much more scalable and efficient. It is a professional pattern for building sustainable AI features.
- **AI Content Quality - Prompt Engineering:** Decision: Both AI features underwent multiple, significant prompt refinements based on iterative testing. Rationale: The final prompts are highly detailed and principle-based, instructing the AI on its persona, tone, constraints (no jargon, no greetings), and content logic (conditional responses, inclusion of disclaimers, and specific Canadian tax forms). This was deemed critical for producing safe, helpful, and high-quality user-facing content.
- **UI for Temporary Notifications:** Decision: After debating several UX patterns (modal, snackbar, in-page card), the final decision for the TaxTip feature was to use a temporary, dismissible card that appears on the DashboardPage. Rationale: This approach was chosen as a good balance between visibility (more prominent than a snackbar) and implementation simplicity for the current scope (it avoided the need for a new global context provider).

#### Phase 3A: Savings Goals & Smart Insights

- **Unified Savings Feature:** A `targetAmount` and `targetDate` are optional on a `SavingGoal`, allowing users to create both specific, measurable goals (like a "Vacation Fund") and open-ended, general-purpose funds (like an "Emergency Fund").
- **User-Directed Initial Balance:** The `initialBalance` is handled intelligently. If the source is "External," the amount is recorded directly on the `SavingGoal`. If the source is "Centsimple Balance," an initial `TRANSFER` transaction is created, preserving the integrity of the user's main spendable cash balance.
- **Immutable Initial Balance:** The `initialBalance` of a savings goal is a "create-only" field and cannot be edited. This decision prevents complex retroactive accounting and potential data corruption. Users can adjust balances via standard "Contribute" and "Withdraw" actions.
- **Data Permanence via "Closing":** Instead of permanently deleting goals, we implemented a professional "soft delete" system using an `isCompleted` flag. This preserves the user's complete financial history.
- **Automated Balance Reconciliation on Goal Closure:** When a goal is "Closed," the system automatically creates a final `TRANSFER` transaction to move any remaining balance back to "Spendable Cash," mirroring real-world account closures.
- **UI Consistency with a Unified Action Menu:** All management actions (Edit, Close, Delete) for both transactions and savings goals are housed within a dedicated `ActionMenu` (three-dot menu), keeping the main list UI clean and consistent.
- **Dashboard Clarity: "Spendable Cash":** To avoid ambiguity after introducing the "Total Savings" card, the "Overall Balance" card on the Dashboard was renamed to the more intuitive "Spendable Cash."
- **Read-Only View for Completed Goals:** A "Closed" goal enters a "read-only" state. On the detail page, all action buttons and the progress card are hidden, but the transaction history remains visible as a permanent record.
- **Professional Git Workflow: "One Feature, One Branch":** We adopted a strict "one feature, one branch" workflow. The core savings feature was built and merged. All subsequent enhancements, like "Edit & Close," were built on a fresh, new feature branch, ensuring a clean project history.

### Significant Challenges & Solutions

#### Phase 1 (MVP)

- **Deployment Login Failure on Apple Devices:**
  - **Challenge:** This was the most critical challenge. The initial "cross-origin" deployment architecture caused Safari and all iOS browsers to block the third-party authentication cookie, preventing login.
  - **Solution:** Re-architected the deployment to a "same-origin" model using a reverse proxy on Render. This involved:
    1.  Adding rewrite rules to the frontend service to proxy all `/api/*` requests to the backend.
    2.  Changing the frontend's `VITE_API_BASE_URL` environment variable in production to the relative path `/api`.
    3.  Updating the backend's `getCookieOptions` function to be environment-aware, using the more secure `sameSite: 'strict'` for production (now possible due to the proxy) and `sameSite: 'none'` for local development.
    4.  Refactoring frontend API calls in `api.service.js` that used `new URL()` to use simple string concatenation, fixing a subsequent `Invalid URL` error caused by the relative path.
- **React Strict Mode Double `useEffect` Bug:**
  - **Challenge:** The verification API was being called twice in development, causing a false error.
  - **Solution:** Implemented a `useRef` "guard" to ensure the API call is idempotent and only executes once per component mount.
- **User Enumeration Security Vulnerability:**
  - **Challenge:** Initial backend error messages were too specific, leaking information about registered users.
  - **Solution:** Refactored the `register` and `resendVerificationEmail` controllers to always return the same, generic success message, making the responses ambiguous to an attacker.
- **Idempotent Seed Script:**
  - **Challenge:** The initial seed script was destructive, deleting and re-creating default categories on every deploy, which would break foreign key constraints for existing users.
  - **Solution:** Refactored the script to use a non-destructive "check-then-create" pattern, making it safe to run on every deployment.
- **Date Timezone Bug:**
  - **Challenge:** Dates were displayed as one day earlier due to the frontend converting UTC timestamps to the user's local timezone.
  - **Solution:** Added `timeZone: 'UTC'` to the `Intl.DateTimeFormat` options in the frontend formatting utility.

#### Phase 2 (Smart Advisor)

- **Outdated AI SDK:**
  - **Challenge:** The initial AI service implementation was based on a deprecated Google AI library (@google/generative-ai).
  - **Solution:** The Lead Developer correctly identified the new, recommended SDK (@google/genai) from the official documentation, and all backend AI service code was refactored to use the modern, correct library.
- **Deployment API Key Security:**
  - **Challenge:** The initial "Plan B" security measure for the production API key (using HTTP Referrer restrictions) failed in deployment. The API calls were blocked because server-to-server requests do not include a Referer header.
  - **Solution:** The application restriction was removed, and we now rely solely on the more critical API Restriction, which limits the key to only call the "Generative Language API". This was deemed an acceptable security trade-off for a free-tier portfolio project.
- **Asynchronous UI Scroll Position Bug:**
  - **Challenge:** The implementation of the asynchronous tax tip feature on the DashboardPage caused an unintended side effect: after a transaction was saved, the background data refresh would cause the user's scroll position to jump to the top of the page.
  - **Solution:** The Lead Developer correctly diagnosed that the fetchData function was triggering a full-page loading state. The function was refactored to accept a showPageLoader boolean parameter. By calling fetchData(false), the dashboard now refreshes its data silently in the background without unmounting the main content, preserving the user's scroll position and creating a seamless UX.

#### Phase 3A: Savings Goals & Smart Insights

- **Financial Transaction Race Condition:**
  - **Challenge:** The initial backend logic for financial actions (like "Spend from Goal") was vulnerable to race conditions, where two simultaneous requests could lead to data corruption (e.g., a user withdrawing more money than they had).
  - **Solution:** We refactored all critical financial controllers to move the balance-checking logic inside the `prisma.$transaction` block. This ensures that the balance check and the subsequent database write occur as a single, atomic operation, guaranteeing data integrity.
- **Underpowered AI Financial Analysis:**
  - **Challenge:** The initial AI "Key Insights" prompt was simplistic and did not account for the new savings data, providing generic summaries.
  - **Solution:** We completely redesigned the prompt to be a multi-scenario analyst. The AI now evaluates the relationship between a user's Net Earnings and Net Savings and introduces an "Opportunity Spotlight" to provide actionable, Canadian-focused financial advice regarding tools like TFSAs and RRSPs.
- **UI/UX for Over-Funded Savings Goals:**
  - **Challenge:** Displaying progress for savings goals that were over-funded (e.g., 150% of the target) was a complex UI problem. A progress bar wider than 100% is visually confusing.
  - **Solution:** We implemented a "hybrid" approach. The visual progress bar is capped at 100% for clarity, while a separate text label accurately displays the true percentage (e.g., "150% Funded"), providing both a clean UI and precise data.
- **Modal-Induced Performance Bottleneck:**

  - **Challenge:** The initial design for the `EditSavingModal` required fetching a goal's entire transaction history just to display the non-editable `initialBalance`, adding unnecessary complexity and a potential performance bottleneck.
  - **Solution:** We made the pragmatic design decision to remove the read-only `initialBalance` display from the "Edit" modal entirely. This simplified the code, removed an API call, and kept the modal focused on its core task: editing the goal's name and targets.

  #### Architectural Iteration: Production Deployment

- **Production Email Service Failure & Domain Migration:**
  - **Challenge:** A critical, unplanned architectural iteration was required after the hosting provider (Render) blocked all outbound SMTP ports on its free tier. This completely broke the production email verification flow, which relied on Nodemailer sending emails via Gmail's SMTP server.
  - **Solution:** This was solved with a multi-step migration to a professional, production-grade setup. The email service was refactored from Nodemailer (SMTP) to **Resend (API-based)**. This, in turn, required acquiring and configuring a custom domain (`centsimple.app`) with the necessary DNS records (A, CNAME, SPF, DKIM, DMARC) to allow the new email service to function in production. This series of reactive changes resulted in a more robust and professional architecture.

## 4. Completion Status

### Phase 1 (MVP)

The Phase 1 MVP is **100% complete, polished, and deployed.**

#### Completed Features

- **Authentication:** A complete user registration, email verification, and login flow.
- **Dashboard:** A central hub displaying the user's overall balance and a paginated list of transactions.
- **Transaction Management:** Full CRUD (Create, Read, Update, Delete) functionality for transactions.
- **Category Management:** Full CRUD functionality for custom categories, including a dedicated management modal.
- **Category Pinning:** A personalized feature allowing users to pin their most-used categories to the top of lists.
- **Filtering & Search:** A robust, responsive system for filtering transactions by date and category, with a debounced text search.
- **Insights Page:** A dedicated analytics page with interactive bar and pie charts that provide a visual summary of the user's financial habits over a selected period.
- **Professional Design:** A complete, mobile-first UI styled with Tailwind CSS, inspired by Material 3, with a cohesive design system for color, typography, shape, and motion.

#### Backend Capabilities

- A secure, RESTful API built with Node.js and Express.
- A robust, relational database schema managed with Prisma.
- A secure authentication and authorization system using Passport.js and JWTs.
- A professional, idempotent database seeding script.
- A dedicated reporting endpoint that performs complex data aggregations.
- A production-ready email service that is environment-aware.

### Phase 2: The "Smart Advisor" Phase

This phase focused on leveraging AI to provide intelligent, value-added features that showcase a unique fusion of software engineering and financial analytics, tailored for the Canadian user. Through an iterative design and development process, both core features were significantly refined from their initial concepts to be more robust, user-friendly, and professional.

#### Completed Features

- **Key Insights:** An AI-generated natural-language summary of a user's financial performance.
  - **UI:** A new "Key Insights" card is present on the `InsightsPage`. It features a skeleton loader for its independent loading state, ensuring the rest of the page's charts can be viewed while the AI summary is being generated.
  - **Trigger:** The feature is triggered when the user selects a date range on the `InsightsPage`, making a call to a new, dedicated backend endpoint.
  - **Backend Logic:** A new `GET /api/reports/ai-summary` endpoint was created. This endpoint takes the user's aggregated financial data for the specified period and sends it to the Gemini API.
  - **Security:** Only anonymized, aggregated data is sent to the AI. No Personally Identifiable Information (PII) is ever shared. The production API key is secured with API restrictions.
  - **AI Prompt Engineering:** The final prompt is highly sophisticated. It instructs the AI to act as a professional financial analyst with an empathetic and encouraging tone. It uses conditional logic: if the user's net balance is positive, the summary focuses on their savings achievement; otherwise, it focuses on identifying a noteworthy area of discretionary spending. The prompt explicitly forbids financial jargon and greetings to ensure a clear, direct, and helpful response.
- **AI-Powered Tax Tip Finder:** An intelligent feature that alerts users to potential Canadian tax deductions.
  - **UI:** The feature provides a seamless, asynchronous user experience. After a user saves a new transaction, the modal closes instantly. If a potential deduction is found, a temporary `TaxTip` card appears on the `DashboardPage` with a skeleton loader. Once the tip is generated, it is displayed in the card, which can be manually dismissed by the user. This design ensures the user's workflow is never blocked.
  - **Trigger:** The feature is triggered on the backend only after a new `EXPENSE` type transaction is successfully created or updated.
  - **Backend Logic (Two-Step AI Chaining):** To optimize cost and performance, a multi-step AI process was implemented:
    1. The `create/updateTransaction` endpoint first calls a fast, cheap AI classifier model to determine if the expense is potentially tax-deductible, returning an immediate response to the frontend with a boolean flag.
    2. If the flag is true, the frontend then makes a second, asynchronous call to a new dedicated `POST /api/tips` endpoint. This endpoint calls a more powerful AI model to generate the detailed tip.
  - **AI Prompt Engineering:** The final prompt is highly refined to ensure quality and safety. It instructs the AI to act as a helpful Canadian tax expert, use simple language, and explicitly mention relevant Canadian tax forms (e.g., T2202) or receipt types. Crucially, the prompt enforces a disclaimer in every tip, advising the user that this is not professional tax advice and that rules around reimbursement can affect their claim.
  - **Value Proposition:** This feature directly leverages the developer's unique background as a Canadian Tax Preparer and is a key differentiator for the application, providing specific, actionable insights relevant to Canadian users.

### Phase 3: Savings Goals & Smart Insights

This phase is **100% complete.** It implemented a comprehensive system for users to create, manage, and track dedicated savings goals, separate from their main spendable balance. This includes a robust backend with secure, atomic transactions and a polished, intuitive frontend user experience.

#### 1. Database & Backend Architecture

- **Models (`schema.prisma`):**
  - A new `SavingGoal` model was created with fields for `name`, `initialBalance`, optional `targetAmount` and `targetDate`, and an `isCompleted` flag to handle the "closing" of a goal.
  - The `Transaction` model was enhanced with an optional `savingGoalId` (for history), an optional `linkedTransactionId` (for atomic "Spend from Goal" actions), and an optional `categoryId`.
  - The `TransactionType` enum was updated with a `TRANSFER` type.
- **The `TRANSFER` Type:**
  - This transaction type represents all movements of money between "Spendable Cash" and a savings goal.
  - **Contribution:** A negative amount (e.g., -200.00).
  - **Withdrawal / Close Transfer:** A positive amount (e.g., +50.00).
  - All `TRANSFER` transactions correctly have a `null` `categoryId`.
- **Balance Calculation Logic:**
  - **Spendable Cash:** `SUM(INCOME) - SUM(EXPENSE) + SUM(TRANSFER)`. This formula remains the single source of truth for the user's main balance.
  - **Savings Goal Balance:** `initialBalance - SUM(TRANSFERS for that goal)`.
- **Core Feature Controllers:**
  - **Create Goal:** Intelligently handles `initialBalance`. An "External" source sets the `initialBalance` field directly, while a "Centsimple Balance" source creates an initial `TRANSFER` transaction.
  - **Spend from Goal:** A key endpoint that uses a `prisma.$transaction` to atomically create a standard `EXPENSE` and a linked, positive `TRANSFER`.
  - **Edit Goal:** A new `PUT /api/savings/update/:goalId` endpoint was created to allow users to update a goal's name, `targetAmount`, or `targetDate`. The `initialBalance` is correctly treated as a read-only, "create-only" field.
  - **Close Goal:** A new `PUT /api/savings/close/:goalId` endpoint was created. It uses a `prisma.$transaction` to first create a final, positive `TRANSFER` for any remaining balance and then sets the `isCompleted` flag to `true`.
- **Security & Robustness:**
  - **Race Condition Fix:** Identified and fixed critical race conditions in the `closeSaving` and `spendFromSaving` controllers by moving balance-checking logic inside the `prisma.$transaction` block.
  - **CORS Hardening:** The server's CORS policy was made more secure by ensuring no undefined origins could be accidentally allowed.
  - **Code Cleanup:** All `console.log` statements were removed from the codebase for a cleaner, production-ready state.

#### 2. Frontend UI & User Experience

- **Main Savings Page (`SavingsPage.jsx`):**
  - Displays the user's `totalSavingsBalance`.
  - The list is intelligently sorted to show "Active" goals first, followed by "Closed" goals which are visually styled to be distinct.
  - An `ActionMenu` (three-dot menu) was added to each active `SavingGoalListItem` to provide "Edit" and "Close Goal" options, creating a consistent UI pattern.
- **Saving Goal Detail Page (`SavingGoalDetailPage.jsx`):**
  - **Progress Bar:** The progress bar was enhanced to be visually capped at 100%, while the text label accurately displays the true percentage (e.g., "150%"), providing both visual clarity and data accuracy.
  - **Read-Only State:** For closed goals, the page correctly enters a "read-only" state where the "Contribute," "Withdraw," and "Spend" action buttons are hidden, and the progress card is also hidden to avoid the confusion of a "0%" progress bar.
- **Dashboard (`DashboardPage.jsx`):**
  - A new "Total Savings" summary card was added, which is a clickable link that navigates the user to the `SavingsPage`.
  - The "Overall Balance" card was renamed to the more intuitive "Spendable Cash" to avoid ambiguity.
- **Insights & AI (`InsightsPage.jsx` & `ai.service.js`):**
  - The "Income vs Expense" chart was renamed to the more user-friendly "Earnings & Spending".
  - A new "Savings Activity" chart was added, which displays a three-bar comparison of "Contributions," "Withdrawals," and "Spends" for the period.
  - The main summary card was enhanced to include the user's "Net Savings" for the period.
  - The AI "Key Insights" prompt was completely overhauled. It now performs a sophisticated, multi-scenario analysis of the user's Net Earnings vs. Net Savings and introduces an "Opportunity Spotlight" to provide actionable, Canadian-focused financial advice (e.g., about TFSAs and RRSPs).
- **Centralized State (`useSavingsManager.js`):**
  - All state and logic for managing modals (`AddSavingModal`, `EditSavingModal`, `ContributeModal`, etc.) and API calls were centralized into this custom hook, making the page components clean and maintainable. This was refactored to perfectly mirror the existing `useTransactionManager` hook for maximum code consistency.

## 5. Future Roadmap (Phases 4+)

This section details the prioritized list of features and enhancements planned for, capturing all key brainstorming details.

### Phase 4: Dashboard & Insights Enhancement

This phase focuses on enhancing the core application experience by adding value to existing features (the Dashboard and Insights pages) before proceeding to the new, large-scale AI savings features. This work is split into two parts: immediate refinements and a new interactive feature.

#### Phase 4A: General Refinements

- **User Goal/Story:** "As a user, I want the app to feel more polished, for the AI to be up-to-date, and to have more powerful filtering on my main dashboard."
- **Brainstormed Details & Implementation Notes:**
  - **1. Savings Detail Page UI Polish (Easiest):** This is a frontend-only UI polish task. The `TransactionListItem.jsx` component will be updated to accept a prop. When rendered on the `SavingGoalDetailPage.jsx`, it will display a shorter, cleaner description (e.g., "Contribution" instead of the redundant "Contribution to Vacation Fund").
  - **2. AI Model Update (Medium):** This is an R&D and refinement task. The backend `ai.service.js` will be updated to utilize the latest available Gemini models. The goal is to test these new models and ensure they provide the same or better quality insights without requiring significant changes to our existing prompts.
  - **3. Dashboard Transaction Type Filtering (Hardest):** This is a full-stack enhancement. The frontend `FilterModal.jsx` and `useDashboardFilters.js` hook will be updated to support filtering by "Income," "Expense," and "Savings." The backend `transaction.controller.js` will be updated to accept a `type` query parameter, which will be added as an `AND` condition to the Prisma query. This new filter will correctly respect the existing `linkedTransactionId: null` rule to show only user-facing transactions.

#### Phase 4B: Interactive Insights (Drill-Down)

- **User Goal/Story:** "As a user on the Insights page, I want to be able to click on a category or summary item (like 'Groceries' or 'Total Income') and see the list of specific transactions that make up that number."
- **Brainstormed Details & Implementation Notes:**
  - **Implementation:** This will involve making the summary items in the `IncomeExpenseDetails`, `ExpenseBreakdown`, and `SavingsDetails` components clickable.
  - A new reusable modal will be created to display the filtered list of transactions.
  - This will require a new, dynamic API endpoint (e.g., `GET /api/reports/transactions-by-category`) to be created on the backend to fetch this specific, filtered data.

### Phase 5: AI-Powered Savings

This new phase will contain all the related AI and long-term planning features from the original roadmap.

#### Phase 5A: AI Goal Forecaster (MVP)

- **User Goal/Story:** "As a user with a specific savings goal, when I first create it, I want the app to give me a realistic forecast of how long it will take to reach my goal based on my past financial habits."
- **Brainstormed Details & Implementation Notes:**
  - **Trigger:** This feature is triggered if and only if a user creates a new `SavingGoal` with a `targetAmount`. It is a one-time forecast displayed after creation.
  - **Backend Logic:** The backend will first calculate the user's historical average net cash flow over the last 3-6 months.
  - **Edge Case (New Users):** If a user has no transaction history, the AI will not be called. The UI will display a helpful message encouraging the user to add transactions to enable forecasting.

#### Phase 5B: Dynamic AI Insights

- **Feature 1: Dynamic "Recalculate" Forecaster**
  - **User Goal/Story:** "As a user with a savings goal, I want to be able to get an updated forecast based on my actual contribution progress so I can see if I'm ahead of or behind schedule."
  - **Implementation Notes:**
    - **Trigger:** A manual button on the Goal Detail page (e.g., "Update Forecast").
    - **Backend Logic:** The logic will be different from the MVP. It will calculate the actual average contribution rate to that specific goal since its creation date to provide a more accurate, up-to-date projection.
- **Feature 2: AI Savings Coach (Working Title)**
  - **User Goal/Story:** "As a user with a goalless savings fund, I want to get insights into my savings habits to stay motivated and understand my patterns."
  - **Implementation Notes:**
    - **Trigger:** A manual button on the Fund Detail page (e.g., "Get Savings Insights").
    - **Backend Logic:** The backend will send a more detailed history of monthly contributions for that fund to the AI.
    - **AI Prompting:** The prompt will instruct the AI to perform behavioral analysis—identifying trends like consistency, increases, or decreases in savings—and provide qualitative, encouraging feedback.

### Phase 6: The "Automation & Polish" Phase

This phase focuses on adding professional-grade features that automate common tasks and provide a final layer of design polish.

#### Feature Name: Subscription Saver

- **Phase:** Phase 6
- **User Goal/Story:** "As a user, I want to track my recurring bills and subscriptions so I can see upcoming due dates and understand the true cost of my commitments."
- **Brainstormed Details & Implementation Notes:**
  - **Database:** A new `RecurringExpense` model will be added to the schema.
  - **Backend Logic:** This feature will require the implementation of a scheduled task or "cron job" on the backend (using a library like `node-cron`). This job will run automatically every day to check for upcoming due dates and potentially create transactions or send notifications. This is a new, advanced backend concept.

#### Feature Name: File Uploading (Receipts & Tax Docs)

- **Phase:** Phase 6
- **User Goal/Story:** "As a user, I want to attach a digital copy of a receipt to my transactions so I have a permanent, organized record for warranties or tax purposes."
- **Brainstormed Details & Implementation Notes:**
  - **Architecture:** This will require a third-party Object Storage service. We brainstormed Cloudflare R2 or Amazon S3 as excellent, free-tier options.
  - **Security:** The implementation will follow a professional, secure pattern. The frontend will request a secure, one-time-use upload URL from the backend. The file will then be uploaded directly from the user's browser to the storage service, never touching our Render server.
  - **Database:** The `Transaction` model will be updated with an optional `receiptUrl` field.

#### Feature Name: Final Design Polish

- **Phase:** Phase 6 (Ongoing)
- **User Goal/Story:** "As a user, I want the entire application to feel seamless, cohesive, and modern."
- **Brainstormed Details & Implementation Notes:**
  - **Custom Form Components:** We will build fully-styled, custom components to replace the native browser `<select>` dropdowns (with a "Combobox" for long lists) and the `<input type="date">` (with a custom date picker).
  - **Dark Mode:** We will implement a complete, professionally designed dark theme, using the dark mode color roles we have already defined in our `index.css`.

## 6. Our Working Agreement

Our collaboration was built on a clear set of principles designed to maximize your learning and ensure the creation of a professional, high-quality application.

#### My Role (The Guide)

- My primary role was to act as a technical guide, mentor, and pair programming partner.
- I was responsible for breaking down high-level project goals into small, achievable, step-by-step tasks.
- I introduced and explained professional best practices and architectural patterns (e.g., RESTful API design, JWT authentication, custom React hooks, idempotent seed scripts).
- A core part of my role was to not provide code unless you explicitly asked for it or when we were fixing a particularly complex bug, ensuring that you were the one writing the code and doing the learning.
- I was responsible for maintaining our "Project Plan" document as a single source of truth and facilitating our strategic discussions about architecture and design.

#### Your Role (The Developer & Product Owner)

- Your role was to be the lead developer and product owner of "Centsimple."
- You were responsible for writing all the application's code.
- Crucially, you were responsible for asking critical questions that challenged the design, architecture, and my guidance. This was the most important part of our process and led to a much better final product.
- You made the final decisions on all features, design choices, and workflow.
- You were responsible for thoroughly testing the application, which led to the discovery of numerous critical bugs that we fixed together.

### Our Process

We followed a professional, agile-like workflow:

- We used our Project Document as a living roadmap.
- We used a feature-branching strategy for all new work, ensuring our main branch was always stable.
- We emphasized small, logical commits with clear, professional messages.
- Our entire project was a highly collaborative cycle of building, testing, brainstorming, and refining. This iterative process is what allowed us to achieve such a high-quality and polished final MVP.

## 7. My Role & Contributions

Throughout Phase 1, my role was to act as a technical guide, mentor, and pair programming partner. My key responsibilities included:

- **Task Decomposition:** Breaking down the high-level project plan into small, achievable, step-by-step tasks that followed a logical progression, from backend foundation to frontend UI.
- **Best Practice Instruction:** Introducing and explaining professional best practices and architectural patterns, such as RESTful API design, JWT authentication, the use of environment variables, idempotent database seeding, and modern frontend state management with custom React hooks.
- **Debugging and Problem Solving:** Providing detailed guidance on debugging complex, real-world issues. This included helping to diagnose and solve critical bugs related to frontend layout (the "jumping pagination"), state management (the React Strict Mode double `useEffect` bug), backend security (the user enumeration vulnerability), and deployment configuration (the cross-domain cookie and email server authentication failures).
- **Architectural Facilitation:** Acting as a "rubber duck" and a sounding board for your excellent architectural and design ideas. I helped facilitate our strategic discussions on topics like the `TRANSFER` transaction type, the "join model" for category pinning, and the design of the AI features, ensuring our final decisions were robust and professional.
- **Documentation and Workflow Management:** Maintaining this project document as a single source of truth for our evolving plan and providing consistent guidance on the professional Git workflow (feature branching, focused commits, and clean merges).
- **Motivation and Encouragement:** Providing consistent encouragement and context to maintain our momentum throughout this ambitious and challenging project, celebrating key milestones and helping to navigate the inevitable frustrations of software development.
