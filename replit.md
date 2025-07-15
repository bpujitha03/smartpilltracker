# Smart Pill Dispensing System

## Overview

This is a full-stack web application for managing a smart pill dispensing system. The application provides a comprehensive solution for tracking patients, managing prescriptions, monitoring medication adherence, and generating reports for healthcare providers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Framework**: Shadcn/UI components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom medical theme variables
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod schema validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon serverless PostgreSQL
- **Authentication**: Simple session-based authentication (stored in localStorage)
- **API Design**: RESTful endpoints with JSON responses

### Storage Solutions
- **Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Shared schema definitions between client and server
- **Migrations**: Drizzle Kit for database schema management

## Key Components

### Database Schema
- **Users**: Stores user accounts with roles (patient, doctor, guardian)
- **Patients**: Patient information and medical details
- **Prescriptions**: Medication prescriptions with dosage and timing
- **Dispensing Logs**: Records of medication dispensing events
- **Reminders**: Medication reminder configurations

### Core Features
1. **Dashboard**: Overview of system metrics and recent activity
2. **Patient Management**: CRUD operations for patient records
3. **Prescription Management**: Create and manage medication prescriptions
4. **Monitoring**: Track medication adherence and patient status
5. **Dispensing Log**: Record and view medication dispensing events
6. **Reports**: Generate analytics and compliance reports

### User Interface
- **Responsive Design**: Mobile-first approach with desktop optimization
- **Component Library**: Comprehensive UI components from Shadcn/UI
- **Navigation**: Top navigation bar with role-based menu items
- **Forms**: Validated forms with error handling and success feedback
- **Data Tables**: Sortable and filterable tables for data management

## Data Flow

1. **Authentication**: Users log in through role-based authentication
2. **Data Fetching**: TanStack Query manages API calls and caching
3. **State Management**: Server state cached locally, UI state managed by React
4. **Form Submission**: React Hook Form validates data before API submission
5. **Real-time Updates**: Query invalidation ensures fresh data after mutations

## External Dependencies

### Frontend Dependencies
- **UI Components**: Radix UI primitives for accessible components
- **Form Validation**: Zod for schema validation
- **Date Handling**: date-fns for date formatting and manipulation
- **Icons**: Lucide React for consistent iconography
- **Styling**: Tailwind CSS for utility-first styling

### Backend Dependencies
- **Database**: @neondatabase/serverless for PostgreSQL connection
- **ORM**: drizzle-orm for database operations
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **Validation**: Zod for request/response validation

## Deployment Strategy

### Development Environment
- **Development Server**: Vite dev server with HMR
- **Backend**: tsx for TypeScript execution with auto-reload
- **Database**: Environment-based DATABASE_URL configuration

### Production Build
- **Frontend**: Vite builds optimized static assets
- **Backend**: esbuild bundles server code for Node.js
- **Database**: Drizzle migrations applied via drizzle-kit push
- **Deployment**: Single build command creates both client and server bundles

### Environment Configuration
- **Database**: DATABASE_URL environment variable required
- **Build Process**: Separate client and server build steps
- **Static Assets**: Frontend builds to dist/public directory
- **Server Bundle**: Backend builds to dist/index.js

The application follows modern full-stack patterns with strong typing throughout the stack, comprehensive error handling, and a focus on user experience for healthcare professionals managing medication dispensing systems.