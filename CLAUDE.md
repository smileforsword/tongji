# CLAUDE.md
# CLAUDE.md请始终使用简体中文与我对话，并在回答时保持专业、简洁。
This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Multi-user IP statistics system with user management, real-time tracking, data analysis, and visualization. The system supports both regular users (managing their own sites) and administrators (managing all users and system-wide statistics).

**Tech Stack:**
- Backend: Node.js + Express.js
- Database: MongoDB
- Frontend: Vue.js 3 + Vite
- Internationalization: Vue I18n (Chinese/English, defaults to Chinese)

## Common Commands

### Backend Development
```bash
# Install backend dependencies
npm install

# Start MongoDB
mongod --dbpath ./data

# Start backend development server
npm run dev

# Production build
npm start
```

### Frontend Development
```bash
# Navigate to client directory
cd client

# Install frontend dependencies
npm install

# Start frontend development server
npm run dev

# Build for production
npm run build
```

### Testing
```bash
# Test user registration endpoint
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{"username":"testuser","password":"test123","email":"test@example.com"}'

# Test admin login endpoint
curl -X POST http://localhost:3000/api/admin/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin123"}'
```

## Architecture

### Two-Tier User System

**Regular Users:**
- Register and wait for admin approval (status: pending → active/disabled)
- Manage their own sites (create, configure, customize tracking icons)
- View statistics only for their own sites
- Generate tracking code for embedding

**Administrators:**
- Separate login portal (`/admin/login` vs `/user/login`)
- Approve/reject user registrations
- Enable/disable user accounts
- View all user information and modify permissions
- Access system server information
- View statistics across all sites

### Data Isolation

Each user's sites are strictly isolated. The system uses `userId` and `siteId` to ensure:
- Users only see their own site data via `/api/stats/:siteId/*` endpoints
- Admins can view all data via `/api/admin/sites`
- IP logs are associated with specific sites and users

### Backend Structure

**Models** (`models/`):
- `User.js`: User accounts with role (user/admin) and status (pending/active/disabled)
- `Site.js`: Site information linked to users (URL, name, tracking code, icon style)
- `IPLog.js`: IP visit logs with geographic location data

**Routes** (`routes/`):
- `auth.js`: Registration, login (separate endpoints for users vs admins), JWT token management
- `admin.js`: Admin-only endpoints - user management, approvals, system info, global stats
- `sites.js`: Site CRUD operations, icon customization, tracking code generation
- `stats.js`: Statistics queries with site-based data isolation

**Middleware** (`middleware/`):
- `ipTracker.js`: Automatically logs every HTTP request with IP, user agent, timestamp, and geographic data
- `auth.js`: JWT verification, role checking (user/admin), account status validation

**Utilities** (`utils/`):
- `geoip.js`: IP geolocation lookup using GeoIP database or API

### Frontend Structure

**State Management** (Pinia stores in `client/src/stores/`):
- `auth.js`: Authentication state, user role, login/logout actions
- `site.js`: Current selected site, user's site list

**Routing** (`client/src/router/index.js`):
- Separate route hierarchies for users (`/user/*`) and admins (`/admin/*`)
- Route guards enforce authentication and role-based access

**Pages**:
- User pages: `Login.vue`, `Register.vue`, `Dashboard.vue`, `SiteManage.vue`, `TrackingCode.vue`
- Admin pages: `Login.vue` (separate), `Dashboard.vue`, `UserManage.vue`, `SiteStats.vue`

**Reusable Components** (`client/src/components/`):
- `StatCard.vue`: Display metrics with trends
- `TimelineChart.vue`: Chart.js time series visualization
- `IPTable.vue`: IP address listing with visit counts and locations
- `LocationMap.vue`: Geographic distribution visualization
- `LanguageSwitcher.vue`: Chinese/English language toggle

**Internationalization** (`client/src/i18n/`):
- Default language: Chinese (`zh-CN.json`)
- English translations: `en-US.json`
- Language preference persisted locally

### API Design Patterns

**Authentication Flow:**
1. User registers → status set to "pending"
2. Admin reviews in `/admin/users` → approves/rejects
3. Approved user logs in → receives JWT token
4. Token included in Authorization header for protected routes

**Statistics Queries:**
- All stats endpoints require `siteId` parameter
- Backend validates user owns the site (except for admins)
- MongoDB aggregation pipelines for efficient data analysis
- Endpoints: `/overview`, `/timeline`, `/ips`, `/locations`, `/realtime`

**IP Tracking:**
- `ipTracker.js` middleware intercepts all requests
- Extracts real IP (handles proxies/load balancers)
- Queries geographic location via `geoip.js`
- Stores in `IPLog` collection with site association

### Security Considerations

- Passwords hashed with bcrypt before storage
- JWT tokens for stateless authentication
- Role-based access control (user vs admin)
- Account status checks (prevent disabled users from accessing)
- CORS configuration to restrict origins
- Rate limiting to prevent abuse
- Site ownership validation on all data queries

### Multi-Site Architecture

Users can manage multiple sites. Each site has:
- Unique tracking code (embedded as `<script>` tag)
- Customizable tracking icon style
- Independent statistics dashboard
- Isolated IP logs and analytics

When tracking code runs on a site, it sends requests to the backend with the `siteId`, allowing proper data attribution.

## Development Workflow

1. **Adding New User Features**: Update routes in `routes/sites.js` or `routes/stats.js`, ensure site ownership validation
2. **Adding Admin Features**: Update `routes/admin.js`, verify admin role in middleware
3. **Database Schema Changes**: Modify models in `models/`, consider migration strategy
4. **Frontend Pages**: Follow existing pattern - create `.vue` file, add i18n keys, wire up store/API
5. **New Statistics**: Implement aggregation in `routes/stats.js`, create visualization component in `client/src/components/`

## Configuration

Environment variables (`.env`):
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT signing
- `PORT`: Backend server port (default: 3000)
- `GEOIP_API_KEY`: API key for geolocation service (if using external API)
