# 🏫 Smart Campus Operations Hub
**IT3030 – PAF Assignment 2026 | Group Coursework**

> **Submission deadline:** 11:45 PM (GMT+5:30), 27th April 2026 via Courseweb
> **Stack:** Spring Boot 3.2 + React 18 + MySQL

---

## 👥 Team Contribution

| Member | Module | Scope |
|--------|--------|-------|
| **Member 1** ← *You* | **Module A** | Facilities & Assets Catalogue – all Resource endpoints + React pages |
| Member 2 | Module B | Booking Management – workflow, conflict checking |
| Member 3 | Module C | Incident Ticketing – attachments, technician updates |
| Member 4 | Module D & E | Notifications + OAuth2 Google login + Roles |

---

## 🗂 Project Structure

```
smart-campus/
├── database/
│   └── schema.sql              ← Full MySQL schema (run first)
├── backend/                    ← Spring Boot REST API  (port 8080)
│   ├── pom.xml
│   └── src/main/java/com/smartcampus/
│       ├── SmartCampusApplication.java
│       ├── config/SecurityConfig.java
│       └── facilities/             ← MEMBER 1
│           ├── controller/ResourceController.java
│           ├── service/ResourceService.java
│           ├── repository/ResourceRepository.java
│           ├── repository/ResourceSpecification.java
│           ├── model/Resource.java
│           ├── model/ResourceAvailabilityWindow.java
│           ├── dto/ResourceDTO.java
│           └── exception/
└── frontend/                   ← React + Vite + Tailwind  (port 3000)
    └── src/
        ├── context/AuthContext.jsx
        ├── services/resourceService.js     ← MEMBER 1
        ├── hooks/useResources.js           ← MEMBER 1
        ├── utils/constants.js
        ├── components/
        │   ├── layout/ Sidebar, TopBar, AppLayout
        │   ├── common/ Spinner, AlertBox, Pagination, SkeletonCard
        │   └── resources/ ResourceCard, ResourceFilterBar, StatusBadge, TypeBadge
        └── pages/resources/                ← MEMBER 1
            ├── ResourceListPage.jsx
            ├── ResourceDetailPage.jsx
            ├── ResourceFormPage.jsx
            └── AdminResourcesPage.jsx
```

---

## 🚀 Quick Start

### 1. Database setup (MySQL Workbench)
```sql
-- Open MySQL Workbench, run:
source database/schema.sql
-- This creates the DB, all tables, and seeds 10 sample resources.
```

### 2. Backend
```bash
cd backend

# Set credentials (or edit application.properties)
export DB_USERNAME=root
export DB_PASSWORD=your_password
export GOOGLE_CLIENT_ID=your-google-client-id
export GOOGLE_CLIENT_SECRET=your-google-client-secret

mvn spring-boot:run
# API running at http://localhost:8080/api
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# App at http://localhost:3000
```

---

## 📡 Member 1 – REST API Endpoints

| # | Method | Endpoint | Role | Description |
|---|--------|----------|------|-------------|
| 1 | `GET`    | `/api/resources`              | USER/ADMIN | Search & filter resources (paginated) |
| 2 | `GET`    | `/api/resources/stats`        | ADMIN      | Dashboard stats (counts by type/status) |
| 3 | `GET`    | `/api/resources/summaries`    | USER/ADMIN | Lightweight list for booking dropdowns |
| 4 | `GET`    | `/api/resources/{id}`         | USER/ADMIN | Get single resource by ID |
| 5 | `POST`   | `/api/resources`              | ADMIN      | Create new resource |
| 6 | `PUT`    | `/api/resources/{id}`         | ADMIN      | Full update of resource |
| 7 | `PATCH`  | `/api/resources/{id}/status`  | ADMIN      | Change status only |
| 8 | `DELETE` | `/api/resources/{id}`         | ADMIN      | Soft-delete (decommission) |

### Query params for `GET /api/resources`
`type` · `status` · `location` · `building` · `minCapacity` · `keyword` · `feature` · `page` · `size` · `sortBy` · `sortDir`

### Sample create request
```json
POST /api/resources
{
  "name": "Computer Lab B101",
  "type": "LAB",
  "building": "Engineering Building",
  "location": "Block B",
  "floorInfo": "1st Floor",
  "capacity": 40,
  "description": "40-workstation computer lab",
  "status": "ACTIVE",
  "features": ["COMPUTERS","AC","PROJECTOR","WIFI"],
  "availabilityWindows": [
    { "dayOfWeek": "MONDAY", "startTime": "08:00:00", "endTime": "17:00:00" }
  ]
}
```

### Error response format
```json
{ "status": 404, "error": "Not Found", "message": "Resource not found with id: 99", "timestamp": "2026-04-01T10:00:00" }
```

---

## 🧪 Running Tests
```bash
cd backend
mvn test
# Reports: backend/target/surefire-reports/
```

---

## 🔒 Security
- All endpoints require a valid JWT (issued by Member 4 after Google OAuth login)
- `ROLE_ADMIN` required for write operations
- Soft-delete preserves audit trail
- Input validated with JSR-380 annotations

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.2 · Spring Data JPA · Spring Security |
| Database | MySQL 8+ (schema in `database/schema.sql`) |
| Auth | OAuth2 Google Sign-In + JWT |
| Frontend | React 18 · Vite · Tailwind CSS 3 |
| HTTP Client | Axios |
| Routing | React Router v6 |
| CI/CD | GitHub Actions |
| Testing | JUnit 5 · Mockito · Spring MockMvc |
