# Centsimple

<p align="center">
  <img src="https://raw.githubusercontent.com/janpetallo/finance-tracker-app/main/assets/favicon.svg" alt="Centsimple Logo" width="120" />
</p>

<h2 align="center">Your Money, Simply Understood.</h2>
<h3 align="center">
Centsimple is a full‑stack personal finance tracking web application designed for young professionals in Canada.
The project is developed as a <strong>Graduation / Capstone Project</strong>, demonstrating modern Web Development and DevOps practices.
</h3>

---

## 📌 Project Overview

Centsimple is a production‑ready personal finance management system that allows users to track expenses, manage savings goals, and gain AI‑powered insights into their financial behavior.

Beyond application features, the project places strong emphasis on:

* Clean architecture and maintainable code
* Secure authentication and data handling
* Automated CI/CD pipelines
* Containerization and Kubernetes deployment
* Monitoring and centralized logging

The system follows a **"simple, but not bland"** philosophy, inspired by Google’s Material 3 design language to deliver a clean, trustworthy, and intuitive user experience.

---

## ✨ Key Features

### 🔐 Authentication & Security

* Secure user registration and login
* JWT‑based authentication stored in **httpOnly cookies**
* Password hashing with **bcryptjs**
* Email verification workflow with resend capability

### 💰 Finance Management

* Full CRUD for financial transactions
* Custom spending categories
* Advanced filtering by date, category, and keyword search
* Category pinning for quick access

### 🎯 Savings Goals

* Create specific or open‑ended savings goals
* Deposit and withdraw funds with automatic balance updates
* Spend directly from a savings goal
* Archive completed goals without losing history

### 📊 Dashboard & Insights

* Central dashboard showing spendable cash and total savings
* Paginated recent transactions
* Interactive charts (Bar & Pie)
* Net savings and behavioral insights

### 🤖 AI‑Powered Smart Advisor

* AI‑generated financial summaries
* Savings behavior analysis
* Canadian‑specific financial tips (TFSA, RRSP)
* Intelligent tax deduction hints for eligible expenses

### 🎨 UI / UX

* Mobile‑first, responsive design
* Tailwind CSS with Material 3 inspiration
* Reusable UI components (modals, dialogs, controls)
* Robust loading, error, and empty states

---

## 🧰 Technology Stack

### Frontend

* **Framework:** React (Vite)
* **Styling:** Tailwind CSS v4 (CSS‑first)
* **Routing:** React Router
* **State Management:** React Context & Custom Hooks
* **Data Visualization:** Chart.js

### Backend

* **Runtime:** Node.js (v18+)
* **Framework:** Express.js
* **Authentication:** Passport.js (Local & JWT strategies)
* **ORM:** Prisma
* **AI Service:** Google Gemini (`@google/genai`)
* **Email Service:** Nodemailer (Ethereal for development)

### Database

* **PostgreSQL**

---

## 🚀 DevOps & Infrastructure

This project is designed and deployed following modern DevOps principles.

### CI/CD

* **Platform:** GitLab CI/CD
* **Runner:** GitLab Runner
* **Executor:** Docker Executor
* **Docker Version:** 24
* **Container Registry:** GitLab Container Registry

#### CI/CD Pipeline Overview

* **Build stage:**

  * Build Docker images using Docker CLI
  * Tag image using the commit hash
  * Push images to GitLab Registry

* **Deploy stage:**

  * Deploy application to Kubernetes using `kubectl`

---

### Containerization

* Docker images built per service (frontend & backend)
* Images stored and versioned in GitLab Container Registry

---

### Kubernetes

* **Distribution:** k3s (lightweight Kubernetes)
* **Deployment Tool:** kubectl
* **Workloads:**

  * Frontend
  * Backend API
  * Monitoring & Logging stack

---

### Monitoring

* **Prometheus:** Metrics collection
* **Grafana:** Metrics visualization and dashboards

Installed via **Helm charts** using the community‑maintained stack:

* `kube-prometheus-stack`

* Command install Prometheus + Grafana + Alertmanager, create namspace: monitoring and Helm's official archive:
   
 ```bash 
      helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
      
      helm repo update

      helm install monitoring prometheus-community/kube-prometheus-stack \
        --namespace monitoring \
        --create-namespace 
 ```


---

### Logging

* **Loki:** Centralized log aggregation
* **Promtail:** Log collection agent
* **Object Storage:** MinIO (S3‑compatible, pretend S3 standard)

  * Loki uses MinIO as an S3 backend for log storage
  * MinIO deployed using the official MinIO Helm repository

Installed via Helm charts:

* `loki`
* `promtail`
* `minio` (official repository)

---

## ⚙️ Local Development Setup | Thiết lập môi trường phát triển

### Prerequisites | Yêu cầu

* Node.js v18+
* npm
* PostgreSQL

> **Note:** Source code is assumed to be available in the local environment or provided by the instructor/repository access.

### Installation | Cài đặt

2. Backend setup

```bash
cd backend
npm install
```

3. Frontend setup

```bash
cd ../frontend
npm install
```

4. Environment variables

* Configure `.env` files for backend and frontend based on provided examples

5. Database migration & seed

```bash
npm run migrate
npm run seed
```

6. Run application

```bash
npm run dev
```

---

## 🌐 Deployment Architecture

* Frontend and backend deployed as separate services
* Reverse proxy configuration to appear as a single origin
* Avoids cross‑origin cookie issues in modern browsers

Deployment tested on platforms similar to Render and Kubernetes clusters.

---

## 🔮 Future Enhancements

* AI‑powered savings goal forecasting
* Subscription and recurring bill tracking
* Receipt upload with secure cloud storage
* Dark mode
* Fully custom form components

---

## 🎓 Academic Context

This project is developed as a **Graduation / Final Year Project**, showcasing:

* Full‑stack web development
* Secure backend design
* CI/CD automation
* Kubernetes deployment
* Monitoring & logging in production‑like environments

---

## 👤 Project Attribution

Application Source

* The application source code is based on and cloned from the original work of the author: janpetallo – finance-tracker-app.

* The core application features, UI/UX design, and business logic belong to the original author.

DevOps & Deployment

* All DevOps, CI/CD, containerization, Kubernetes deployment, monitoring, and logging were designed, implemented, and operated independently by Me (project owner).

* This includes:

  * GitLab CI/CD pipeline design

  * GitLab Runner (Docker Executor)

  * Docker image build & GitLab Container Registry

  * Kubernetes (k3s) deployment using kubectl

  * Monitoring with Prometheus & Grafana (Helm)

  * Logging with Loki, Promtail, and MinIO (S3-compatible)

* This project is submitted as a Graduation / Final Year Project, with primary evaluation focused on system deployment, DevOps practices, and infrastructure design.

**Centsimple – Graduation Project**

<!-- # Centsimple

<p align="center">
<img src="https://raw.githubusercontent.com/janpetallo/finance-tracker-app/main/assets/favicon.svg" alt="Centsimple Logo" width="120">
</p>

<h2 align="center">Your Money, Simply Understood.</h2>
<h3 align="center">Centsimple is the free, intelligent finance tracker for young Canadians. Track spending, grow savings, and get AI-powered advice to help you get ahead.</h3>

## About The Project

Centsimple is a complete full-stack application built from the ground up to serve as a comprehensive portfolio piece demonstrating a wide range of modern web development skills. Designed for young professionals in Canada, it provides a clean and intuitive platform to track expenses, manage savings goals, and gain unique, AI-powered insights into their financial habits. The app is built with a "simple, but not bland" philosophy, taking inspiration from the Material 3 design system to create a user experience that is clean, trustworthy, and delightful to use.

## Key Features

- **Secure User Authentication:** Full registration and login flow with JWTs stored in secure, httpOnly cookies. Passwords are fully hashed using bcryptjs.
- **Email Verification:** A complete, professional email verification system to ensure user authenticity, including a "resend verification" feature.
- **Full CRUD Functionality:** Users can Create, Read, Update, and Delete both their financial transactions and their personalized spending categories.
- **Savings Goals & Funds:** A comprehensive system for creating and managing dedicated savings goals.
  - Create both specific goals (e.g., "Vacation Fund") and open-ended funds (e.g., "Emergency Fund").
  - Contribute or withdraw funds from savings, automatically updating your spendable cash.
  - "Spend from Goal" feature to make a purchase directly from a savings fund.
  - "Close" (archive) goals to preserve history without cluttering the active view.
- **Dynamic Dashboard:** A central hub displaying "Spendable Cash" and "Total Savings," a paginated list of recent transactions, and management tools.
- **Advanced Filtering & Search:** The transaction list can be filtered by date range and category, and includes a debounced text search for a fast and responsive user experience.
- **Personalized Category Pinning:** Users can "pin" their most-used categories (both default and custom) to sort them to the top of lists for quick access.
- **Data-Driven Insights:** A dedicated "Insights" page with interactive charts (Bar and Pie) and new metrics like "Net Savings" that provide a visual summary of financial habits.
- **AI-Powered "Smart Advisor":**
  - **Key Insights:** An AI-generated summary of financial performance, now including analysis of savings habits and an "Opportunity Spotlight" with Canadian-focused advice (e.g., TFSAs/RRSPs).
  - **Tax Tip Finder:** An intelligent feature that asynchronously checks new expense transactions and alerts the user with a dismissible card if the expense is a potential Canadian tax deduction.
- **Professional UI/UX:**
  - Built with a mobile-first, fully responsive design.
  - A cohesive design system for color, typography, and shape inspired by Google's Material 3.
  - Custom, reusable UI components like modals, dialogs, and segmented controls for a polished, app-like feel.
  - Robust loading, error, and empty states to ensure a clear and intuitive user journey.

## Tech Stack

### Frontend

- **Framework:** React (with Vite)
- **Styling:** Tailwind CSS (v4, CSS-first approach)
- **Routing:** React Router
- **State Management:** React Context & Custom Hooks
- **Data Visualization:** Chart.js

### Backend

- **Runtime:** Node.js
- **Framework:** Express.js
- **Authentication:** Passport.js (Local and JWT strategies)
- **Database ORM:** Prisma
- **AI Service:** Google Gemini (`@google/genai`)
- **Email Service:** Nodemailer (with Ethereal for development)

### Database

- PostgreSQL

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- Node.js (v18 or later)
- npm
- A PostgreSQL database instance

### Installation

1. **Clone the repo**
   ```bash
   git clone https://github.com/janpetallo/finance-tracker-app.git
   cd finance-tracker-app
   ```
2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```
3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```
4. **Set Up Environment Variables**

   - In the `backend` folder, create a `.env` file. You can use the `.env.example` file as a template. You will need to provide your `DATABASE_URL`, a `JWT_SECRET`, and a `GEMINI_API_KEY` for the AI features to work.
   - **Generate Ethereal Credentials:** To get your development email credentials, temporarily uncomment the `createTestAccount()` function call in `backend/src/services/email.service.js`. Run the script with `node src/services/email.service.js`, copy the new credentials into your `.env` file, and then re-comment the function call.
   - In the `frontend` folder, create a `.env.local` file. Use the `.env.local.example` file as a template.

5. **Run Database Migrations**
   From the `backend` folder, run:
   ```bash
   npm run migrate
   npm run seed
   ```
6. **Run the Application**
   - Start the backend server from the `backend` folder:
     ```bash
     npm run dev
     ```
   - Start the frontend server from the `frontend` folder:
     ```bash
     npm run dev
     ```

## Deployment

This application is designed to be deployed with a reverse proxy architecture, where the frontend and backend are hosted as separate services but appear to come from the same origin to the user's browser. This is the recommended setup to avoid cross-origin cookie issues with modern browsers like Safari.

The following instructions are for deploying on a platform like Render:

1.  **Deploy Services:**

    - Deploy the `backend` folder as a "Web Service".
    - Deploy the `frontend` folder as a "Static Site".

2.  **Set Production Environment Variables:**

    - **Backend Service:**
      - `DATABASE_URL`: Your production database connection string.
      - `JWT_SECRET`: A long, random, secret string.
      - `JWT_EXPIRES_IN`: (Optional, defaults to '1h') How long a JWT is valid for.
      - `GEMINI_API_KEY`: Your Google Gemini API key.
      - `RESEND_API_KEY`: Your API key from Resend for sending production emails.
      - `RESEND_FROM_EMAIL`: Your 'From' Email for sending verification emails (e.g., `"Your Team" <team@your-domain.com>`).
      - `FRONTEND_URL`: The full URL of your live frontend (e.g., `https://your-domain.com`).
      - `CORS_ALLOWED_ORIGINS`: A comma-separated list of allowed origins. For production, this should include your live frontend URL (e.g., `https://your-domain.com,https://www.your-domain.com`).
    - **Frontend Service:**
      - `VITE_API_BASE_URL`: Set this to the relative path `/api`.

3.  **Configure Reverse Proxy:**
    - On your **frontend** service settings, add the following "Rewrite" rules in this exact order:

| Source   | Destination                                   | Action  |
| :------- | :-------------------------------------------- | :------ |
| `/api/*` | `https://your-backend-url.onrender.com/api/*` | Rewrite |
| `/*`     | `/index.html`                                 | Rewrite |

## Future Enhancements

This project has a clear roadmap for future features, including:

- **AI-Powered Goal Forecaster:** An enhancement to Savings Goals that will provide a realistic forecast of how long it will take to reach a goal.
- **Subscription Saver:** A tool to manage and track recurring bills and subscriptions using a scheduled cron job.
- **File Uploading:** The ability to attach receipts to transactions using a secure, direct-to-cloud storage pattern.
- **Dark Mode:** A complete, professionally designed dark theme.
- **Custom Form Components:** Replacing all native browser controls (like dropdowns and date pickers) with fully-styled, custom components. -->
