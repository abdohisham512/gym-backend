# Gym Management Backend API

Backend REST API for managing a gym's authentication, plans, subscriptions, check-ins (member subscriptions & guest invitations), and daily operational stats — built with **Node.js**, **Express**, **MongoDB**, and **Mongoose**.

## Key Features & Business Rules

- **Authentication & RBAC:** JWT-protected routes with role-based access control (`member`, `reception`, `admin`).
- **Plans Management:** Admins can create, list, update, and delete membership plans; authenticated users can inspect plans (and public access where configured).
- **Subscriptions Lifecycle:** Members can subscribe, view their active or full subscription history, and cancel subscriptions; admins can list all subscriptions with automatic expiry synchronization.
- **Check-In Gate Logic (`memberCode` & Invitations):**
  - Supports `subscription` check-ins verified against an active subscription (`status: "active"` and `endDate` in the future).
  - Supports `invitation` check-ins tied to a host member with an active subscription, normalized guest phone numbers, and a strict gym-wide cap of **3 allowed invitations per guest** (denied attempts are still logged with a reason).
- **Daily Stats (`GET /api/stats`):** Returns active subscriptions count along with today's allowed subscription check-ins, allowed invitations, and denied invitations.
- **Query Utilities (`APIFeatures`):** Supports filtering (including `qs` nested operators), sorting, field limiting, and pagination across list endpoints, plus daily `Africa/Cairo` date filtering (`YYYY-MM-DD`) on check-ins.
- **Error Handling & Security:** Centralized global error handler (`dev` vs `production`), `helmet`, `express-rate-limit`, `hpp`, `morgan`, and request key sanitization.

## Tech Stack

- **Runtime & Framework:** Node.js, Express
- **Database & ODM:** MongoDB, Mongoose
- **Auth & Security:** JWT (`protect` & `restrictTo` middlewares), `helmet`, `express-rate-limit`, `hpp`, `qs`, `morgan`

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
LOGIN_EXPIRES=24h
```

## Installation & Run

```bash
npm install
npm start
```

For local development (if configured in package.json):

```bash
npm run dev
```

## Query Parameters

List endpoints (`GET /api/plans`, `GET /api/subscriptions`, `GET /api/subscriptions/myAllSubscription`, `GET /api/checkIns`, `GET /api/checkIns/myCheckIns`) support:

- `page`, `limit` (capped per page), `sort`, `fields`
- `date=YYYY-MM-DD` on `GET /api/checkIns` (scoped to `Africa/Cairo` day boundaries)

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/users/register` | Public | Register a new user |
| `POST` | `/api/users/login` | Public | Login and receive JWT |
| `GET` | `/api/plans` | Public / Auth | List available plans |
| `GET` | `/api/plans/:id` | `protect` | Get a single plan |
| `POST` | `/api/plans/admin` | `admin` | Create a plan |
| `GET` | `/api/plans/admin` | `admin` | List plans (admin view) |
| `PATCH` | `/api/plans/admin/:id` | `admin` | Update a plan |
| `DELETE` | `/api/plans/admin/:id` | `admin` | Delete a plan |
| `POST` | `/api/subscriptions` | `protect` | Create a subscription |
| `GET` | `/api/subscriptions/mySubscription` | `protect` | Get current user's subscription |
| `GET` | `/api/subscriptions/myAllSubscription` | `protect` | Get current user's subscription history |
| `PATCH` | `/api/subscriptions/:subscriptionId/cancel` | `protect` | Cancel a subscription |
| `GET` | `/api/subscriptions` | `admin` | List all subscriptions |
| `POST` | `/api/checkIns` | `admin`, `reception` | Record a subscription or invitation check-in |
| `GET` | `/api/checkIns/myCheckIns` | `protect` | Get current user's check-ins |
| `GET` | `/api/checkIns` | `admin`, `reception` | List all check-ins |
| `GET` | `/api/stats` | `admin`, `reception` | Daily check-in & active subscription counts |


