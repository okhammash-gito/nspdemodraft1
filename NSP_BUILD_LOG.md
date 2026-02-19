# NSP LCD Portal Demo Build

**Date Started:** February 18, 2026  
**Project Name:** NSP LCD Portal Demo Build

## Architecture Decisions

### Routing Architecture (February 18, 2026)

#### Protected Route Strategy
- **ProtectedRoute Component**: Wraps authenticated routes with session verification
- **PublicRoute Component**: Redirects authenticated users away from public pages
- **Role-based Access**: Routes check `user_type` and specific roles from database
- **Hierarchical Protection**: 
  - Base level: Authenticated users
  - Internal level: NSP staff only (`user_type = 'internal'`)
  - Admin level: System administrators (`role = 'system_admin'`)

#### Route Organization
- **Public Routes** (`/`, `/login`, `/register`): No authentication required
- **Project Routes** (`/projects/*`): Available to all authenticated users with project access
- **Admin Routes** (`/admin/*`): Restricted to internal NSP users
- **Service Modules** (`/services/*`): Available to all authenticated users
- **Dynamic Dashboard** (`/dashboard`): Adapts content based on user role

### Database Schema Design (February 18, 2026)

#### Security Model - RLS Policies
**Critical Decision:** Implemented strict Row Level Security (RLS) with the following key rules:
- **External users** can ONLY SELECT projects where they have an active entry in `project_roles` table
- **Internal users** (user_type = 'internal') can SELECT all projects
- Helper functions `is_internal_user()` and `has_project_access()` centralize access control logic
- All tables have RLS enabled by default

#### Key Design Patterns
1. **Role-Based Access**: Using `project_roles` table as the central authority for project access
2. **Audit Trail**: Comprehensive `audit_log` table tracks all changes with automatic triggers
3. **Notification System**: Event-driven notifications via database triggers for:
   - Task assignments
   - Project phase changes
   - Document uploads
   - Role changes

4. **Data Visibility Controls**:
   - `is_internal_only` flag on messages for private NSP communications
   - `is_visible_to_external` flag on work orders to hide sensitive Maximo data
   - `can_view_financials` permission in project_roles for granular access

#### Table Structure
- **10 Core Tables**: projects, project_roles, users (profiles), tasks, documents, work_orders, messages, notifications, audit_log, feedback
- **Extensive ENUMs**: For type safety and data consistency (project_type, project_phase, task_status, etc.)
- **Self-referencing**: Tasks table has `blocked_by_task_id` for dependency management
- **JSONB Fields**: For flexible metadata storage and notification preferences

#### Performance Optimizations
- Strategic indexes on foreign keys and commonly queried fields
- Partial indexes for active/unread records
- Composite indexes for multi-column queries

## Build Progress

### Completed
- Initial repository setup
- Created feature branch: `feature/nsp-lcd-portal`
- Environment configuration file prepared (.env.nsp)
- Database schema design and migrations (6 migration files):
  - User profiles and extensions
  - Core tables (projects, project_roles, tasks)
  - Supporting tables (documents, messages, work_orders, etc.)
  - RLS policies with strict access controls
  - Helper functions and triggers for automation
  - RLS verification queries for testing
- React Router v6 routing structure implemented:
  - Protected route wrappers with role-based access
  - Public routes (landing, login, registration)
  - External user project routes
  - Internal admin routes
  - Service module routes
- Created 22 placeholder page components across all route categories

### In Progress

### Pending
- Supabase project setup and database deployment
- Authentication implementation
- API integration layer
- Real-time features
- UI/UX refinements

## Notes & Decisions Made