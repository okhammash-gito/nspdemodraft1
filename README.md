# NSP LCD Portal - Project Service Exchange Portal

A comprehensive project management and service portal for Nova Scotia Power's electrical connection projects, built with React, TypeScript, and Supabase.

## 🏗️ Project Description

The NSP LCD Portal is a full-featured web application that facilitates project management and service requests for Nova Scotia Power's electrical infrastructure projects. It provides role-based dashboards for different user types including Project Managers, Account Managers, Project Owners (Builders), and various internal stakeholders.

### Key Features

**🔐 Authentication & Authorization**
- Role-based access control (6 user roles)
- User impersonation for system administrators
- Secure invite-based registration
- External/Internal user separation

**📊 Project Management**
- Complete project lifecycle management
- Phase gate system with validation
- Task management with dependencies
- Document management and version control
- Real-time messaging and notifications
- Timeline tracking and milestone management

**🏢 Service Modules**
- Wiring Permit applications
- Cable Locate requests
- Inspection scheduling
- Building Hub integration

**📈 Analytics & Reporting**
- Comprehensive analytics dashboards
- PDF and Excel export functionality
- User feedback system with satisfaction tracking
- Audit logging with detailed change tracking

**💬 Communication**
- System-wide messaging
- Notification preferences
- Real-time updates
- Feedback widget

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm, yarn, or bun
- Supabase account

### 1. Environment Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd remix-of-puget-sound-nexus-flow-20-main
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp .env.example .env
```

4. Fill in your Supabase credentials in `.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 2. Supabase Setup

#### Option A: Use Existing Demo Database
The project is configured to work with a pre-populated Supabase database containing demo data.

#### Option B: Set Up Your Own Database

1. Create a new Supabase project at [supabase.com](https://supabase.com)

2. Run the migrations in order:
```bash
# Navigate to your Supabase project dashboard -> SQL Editor
# Run each migration file in the supabase/migrations/ directory in order:
```

3. Seed with demo data (optional):
```bash
npm run seed-demo
```

### 3. Running the Application

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 👥 Demo Accounts

The demo database includes the following test accounts:

### Internal Users (NSP Staff)
```
System Administrator:
Email: admin@nsp.ca
Password: demo123

Project Manager:
Email: pm@nsp.ca  
Password: demo123

Account Manager:
Email: kam@nsp.ca
Password: demo123
```

### External Users (Builders/Contractors)
```
Project Owner (Builder):
Email: builder@acmeconstruction.com
Password: demo123

Project Contributor:
Email: contractor@example.com
Password: demo123
```

## 🎭 Demo Mode

Add `?demo=true` to any URL to enable demo mode with enhanced features:

```
http://localhost:5173?demo=true
```

**Demo mode includes:**
- Pre-filled forms for faster testing
- Additional sample data
- Mock external service integrations
- Extended analytics data ranges
- Simplified onboarding flows

**Example URLs:**
- `http://localhost:5173/dashboard?demo=true` - Dashboard with sample projects
- `http://localhost:5173/admin/analytics?demo=true` - Analytics with extended data
- `http://localhost:5173/services/wiring-permit?demo=true` - Pre-filled permit forms

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Shadcn/ui components
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Real-time)
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod validation
- **State**: React Context + useState/useEffect
- **Export**: jsPDF, xlsx (SheetJS)
- **Icons**: Lucide React

### Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── auth/           # Authentication components
│   ├── dashboard/      # Role-specific dashboards
│   ├── layout/         # Layout components (AppShell, Navigation)
│   └── ui/             # NSP design system components
├── contexts/           # React context providers
├── integrations/       # Third-party integrations (Supabase)
├── lib/               # Utilities and helpers
├── pages/             # Route components
│   ├── admin/         # Admin-only pages
│   ├── projects/      # Project management pages
│   ├── services/      # Service module pages
│   └── settings/      # User settings pages
└── types/             # TypeScript type definitions

supabase/
├── migrations/        # Database schema migrations
└── types.ts          # Generated TypeScript types
```

## 🔐 User Roles & Permissions

### External Users
- **Project Owner**: Builders who submit projects and manage external teams
- **Project Contributor**: Contractors and subcontractors working on projects

### Internal Users (NSP Staff)
- **Project Manager**: Manages project lifecycle, assigns tasks, approves phases
- **Account Manager**: Customer relationship management and project oversight
- **Project Member**: NSP team members working on specific projects
- **Viewer**: Read-only access for reporting and analysis

### Administrative
- **System Administrator**: Full system access, user management, impersonation

## 📋 Features by Role

| Feature | Project Owner | Project Contributor | PM | KAM | Project Member | Viewer | Sysadmin |
|---------|--------------|-------------------|----|----|----------------|--------|----------|
| View Own Projects | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create Projects | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |
| Manage Tasks | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ |
| Upload Documents | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| Advance Phases | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ✅ |
| Analytics Dashboard | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| User Management | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Audit Logs | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| User Impersonation | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

## 🔄 Project Phases

Projects progress through these phases with gate validation:

1. **Initiation** → 2. **Design** → 3. **Engineering** → 4. **Construction** → 5. **Connection** → 6. **Final Billing**

Each phase transition requires:
- Completion of mandatory tasks
- Required document uploads
- Stakeholder approvals
- Validation of business rules

## 📄 Export Functionality

The portal supports comprehensive data export:

**PDF Reports:**
- Individual project summaries with NSP branding
- Portfolio reports for project managers
- Analytics dashboards with charts

**Excel Exports:**
- Project data with multiple worksheets
- Portfolio data for analysis
- Analytics data with pivot-ready formats

**Export Locations:**
- Project Detail pages (individual projects)
- Dashboard (portfolio exports)  
- Analytics Dashboard (comprehensive data)

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Lint with ESLint
npm run type-check   # TypeScript type checking
```

### Code Standards

- **TypeScript**: Strict mode enabled
- **ESLint**: React and TypeScript rules
- **Prettier**: Consistent code formatting
- **Conventional Commits**: Standardized commit messages

## 📊 Database Schema

The application uses a comprehensive PostgreSQL schema with:

- **20+ tables** covering projects, tasks, documents, users, messaging
- **Row Level Security (RLS)** for data isolation
- **Enum types** for data consistency
- **Triggers and functions** for business logic
- **Audit logging** for change tracking
- **Full-text search** capabilities

Key tables:
- `projects` - Central project management
- `tasks` - Task management with dependencies  
- `documents` - Document storage and versioning
- `messages` - Communication system
- `notifications` - System notifications
- `audit_log` - Change tracking
- `user_profiles` - Extended user information

## 🔒 Security Features

- **Row Level Security**: Database-level access control
- **Role-based permissions**: Frontend and backend validation
- **Audit logging**: All changes tracked with user context
- **Secure authentication**: Supabase Auth with JWT tokens
- **Environment variable validation**: No hardcoded secrets
- **XSS protection**: Sanitized inputs and outputs

## 🚀 Deployment

### Environment Variables Required

```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Build Commands

```bash
npm run build        # Creates dist/ directory
npm run preview      # Test production build locally
```

## 📈 Performance Features

- **Code splitting**: Lazy-loaded routes and components
- **Optimized images**: Compressed assets
- **Efficient queries**: Indexed database queries
- **Real-time updates**: Supabase subscriptions
- **Responsive design**: Mobile-first approach
- **Progressive enhancement**: Works without JavaScript

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'feat: add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is proprietary to Nova Scotia Power Corporation.

## 🆘 Support

For support and questions:
- Review the [NSP BUILD LOG](NSP_BUILD_LOG.md) for technical details
- Check the Supabase dashboard for database issues
- Verify environment variables are correctly configured
- Use demo mode (`?demo=true`) for testing features

---

**Built with ❤️ for Nova Scotia Power's digital transformation initiative**
# nspdemodraft1
