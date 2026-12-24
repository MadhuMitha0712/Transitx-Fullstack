# TransitX — Smart College Transport Management System

TransitX is a full-stack, role-based college transport management SaaS web application built from scratch using **Angular 19**, **Java Spring Boot 3.4**, **Spring Data JPA**, **Spring Security + JWT**, and **MySQL 8**.

---

## 1. Project Structure

```text
TRANSITX/
├── database/
│   ├── schema.sql          # Complete normalized MySQL DDL (transitx_db)
│   └── seed.sql            # Seed overview & verification SQL
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/transitx/
│       │   ├── config/     # DataInitializer (optional demo seeding)
│       │   ├── controller/ # Auth, Public, Admin, Student, Driver, Staff REST APIs
│       │   ├── dto/        # Validated Request/Response Java records
│       │   ├── entity/     # 15 JPA entities + enums
│       │   ├── exception/  # GlobalExceptionHandler + custom exceptions
│       │   ├── repository/ # Spring Data JPA repositories
│       │   ├── security/   # JwtUtil, JwtAuthenticationFilter, SecurityConfig
│       │   └── service/    # Transactional business logic + DtoMapper
│       ├── main/resources/
│       │   ├── application.properties            # Default: MySQL (transitx_db)
│       │   └── application-local-demo.properties # Optional H2 preview profile
│       └── test/java/com/transitx/
│           └── TransitXApiIntegrationTest.java
├── frontend/
│   ├── angular.json, package.json, proxy.conf.json
│   └── src/
│       ├── styles.css      # TransitX Design System (tokens, forms, tables, responsive)
│       └── app/
│           ├── core/       # Models, Auth/Api/Toast services, guards, interceptor
│           ├── shared/     # Reusable UI components (Shell, Modal, StatCard, Badge, etc.)
│           └── features/   # Auth, Admin, Student, Driver, Staff modules
└── README.md
```

---

## 2. Role-Based Portals

1. **Admin Console (`/admin`)**
   - Live KPI overview + Bus Utilization bar chart + Fee Collection donut chart
   - Bus Fleet CRUD, seat availability tracking, driver/staff/route assignments
   - Route & Multi-Stop editor (ordered boarding stops, pickup times, landmarks, fees)
   - Student CRUD + transactional Bus/Route allocation (updates available seats automatically)
   - Driver & Transport Staff management
   - Transport Application review (Approve + allocate bus, or Reject with remarks)
   - Fee management (set annual fee, record partial/full payments, history)
   - Attendance reporting (filter by date, bus, student)
   - CSV Report exports (Students, Buses, Drivers, Routes, Fees, Attendance)

2. **Student Portal (`/student`)**
   - Dashboard summary (assigned bus, attendance %, pending fee, today's trips)
   - Profile update
   - Transport application submission & status tracking
   - Assigned bus, driver, staff contact, and interactive route stop timeline
   - Fee accounts, **clearly labelled simulated Demo Payment workflow**, payment history, and printable receipts
   - Read-only attendance history & percentage

3. **Driver Portal (`/driver`)**
   - Assigned bus, route, and staff contact details
   - Morning & Evening trip status control (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`) with notes
   - Route stop schedule & assigned student manifest
   - Profile management

4. **Transport Staff Portal (`/staff`)**
   - Assigned bus dashboard & daily attendance stats
   - Daily attendance marking (`PRESENT` / `ABSENT`) with duplicate prevention per student per date
   - Attendance history filtering
   - Profile management

---

## 3. Default Demo Credentials

When `transitx.seed.enabled=true` and the database has zero users, `DataInitializer` automatically populates realistic demo data with **BCrypt-hashed** passwords:

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@transitx.edu` | `Admin@123` |
| Student | `arjun@transitx.edu` | `Student@123` |
| Student | `priya@transitx.edu` | `Student@123` |
| Student | `rohan@transitx.edu` | `Student@123` |
| Student | `sneha@transitx.edu` | `Student@123` |
| Student | `karthik@transitx.edu` | `Student@123` |
| Driver | `driver1@transitx.edu` | `Driver@123` |
| Driver | `driver2@transitx.edu` | `Driver@123` |
| Driver | `driver3@transitx.edu` | `Driver@123` |
| Staff | `staff1@transitx.edu` | `Staff@123` |
| Staff | `staff2@transitx.edu` | `Staff@123` |

---

## 4. Database Setup (MySQL)

1. Install and start **MySQL 8.0+**.
2. Execute the schema script:
   ```sql
   SOURCE database/schema.sql;
   ```
3. Configure credentials via environment variables (or update `backend/src/main/resources/application.properties`):
   - `DB_HOST` (default: `localhost`)
   - `DB_PORT` (default: `3306`)
   - `DB_NAME` (default: `transitx_db`)
   - `DB_USERNAME` (default: `root`)
   - `DB_PASSWORD` (default: `root`)

---

## 5. Running the Application Locally

### Java Version Note
`backend/pom.xml` targets `<java.version>17</java.version>` so it compiles and tests cleanly with **JDK 17** installed on this machine. All source code is 100% compatible with **Java 21** — simply change `<java.version>17</java.version>` to `21` when JDK 21 is installed.

### Backend (Spring Boot)

**With MySQL (default):**
```powershell
cd TRANSITX/backend
mvn spring-boot:run
```

**Quick local demo without MySQL (H2 in MySQL compatibility mode):**
```powershell
cd TRANSITX/backend
mvn spring-boot:run -Dspring-boot.run.profiles=local-demo
```

Backend runs on: `http://localhost:8080`

### Frontend (Angular)

```powershell
cd TRANSITX/frontend
npm install
npm start
```

Frontend runs on: `http://localhost:4200` (proxies `/api` to `http://localhost:8080`).

### Production Build & Tests

```powershell
# Backend integration tests (10/10 passing under local-demo profile)
cd TRANSITX/backend
mvn test -DforkCount=0   # -DforkCount=0 avoids Windows quoting issues if JDK path contains parentheses

# Frontend production build
cd TRANSITX/frontend
npm run build
```

> **Note:** If port `4200` is already in use locally, run Angular on another port (already allowlisted in backend CORS):
> ```powershell
> npx ng serve --proxy-config proxy.conf.json --port 4201
> ```

---

## 6. Key API Endpoints

| Prefix | Role | Purpose |
| :--- | :--- | :--- |
| `/api/auth/**` | Public | Login, student register, forgot/reset password, `/me` |
| `/api/public/**` | Public | Health check, active routes |
| `/api/admin/**` | `ADMIN` | Dashboard, buses, routes, drivers, staff, students, allocations, applications, fees, payments, attendance |
| `/api/student/**` | `STUDENT` | Profile, applications, bus details, fees, demo payment, read-only attendance |
| `/api/driver/**` | `DRIVER` | Dashboard, profile, trip status updates |
| `/api/staff/**` | `STAFF` | Dashboard, profile, assigned students, mark attendance, history |

---

## 7. Security & Design Highlights

- **BCrypt password hashing** (`BCryptPasswordEncoder`) — zero plain-text passwords stored.
- **Stateless JWT authentication** (`jjwt 0.12.6`) with role-based endpoint guards (`@PreAuthorize` + `SecurityFilterChain`).
- **Frontend route guards** (`authGuard`, `roleGuard`) + HTTP JWT interceptor.
- **Transactional seat & fee integrity**: Bus `available_seats` recalculates inside `@Transactional` on allocation/deletion; `fees.pending_amount` and `status` auto-recalculate on every payment.
- **Duplicate attendance prevention**: Enforced at both JPA/Service layer (`409 Conflict`) and MySQL unique constraint `uq_att_student_date`.
- **Responsive SaaS UI**: Deep navy (`#0B1F3A`), royal blue (`#1D4ED8`), and cyan (`#06B6D4`) palette adapting cleanly across mobile, tablet, laptop, and desktop.
- **Simulated demo payments** are clearly labelled in both UI and receipts so no fake payment is ever misrepresented as a real bank transaction.
