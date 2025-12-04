# Lumina - Premium Blogging Platform

## Overview

Lumina is a modern, full-featured blogging platform built with a clean separation between client and server. The application provides writers with a premium authoring experience and readers with an elegant, content-focused interface. It features user authentication, post creation and management, social interactions (likes, comments, bookmarks), and a responsive design optimized for both desktop and mobile devices.

The platform emphasizes minimalist design principles with a focus on typography, readability, and smooth user interactions. It's designed to be production-ready with proper error handling, type safety, and scalable architecture.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server, chosen for fast hot module replacement and optimized production builds
- Wouter for lightweight client-side routing instead of React Router, reducing bundle size while maintaining routing functionality

**UI Component System**
- Shadcn UI component library (New York style variant) providing pre-built, customizable components
- Radix UI primitives for accessible, unstyled component foundations
- Tailwind CSS v4 for utility-first styling with custom theming support
- Custom CSS variables for theme consistency across light/dark modes
- Responsive design with mobile-first approach using Tailwind breakpoints

**State Management**
- TanStack Query (React Query) for server state management, caching, and data synchronization
- React Context API for authentication state management
- Local component state for UI-specific state

**Design Decisions**
- Chose Vite over Create React App for significantly faster build times and better developer experience
- Selected Wouter over React Router to minimize bundle size for this SPA
- TanStack Query handles all API calls and caching, eliminating need for Redux or similar state management
- Form handling uses React Hook Form with Zod validation for type-safe form schemas

### Backend Architecture

**Framework & Server**
- Express.js as the HTTP server framework, chosen for its maturity and extensive middleware ecosystem
- TypeScript for type safety across the entire backend codebase
- Custom middleware for authentication, logging, and request handling

**Authentication System**
- JWT (JSON Web Tokens) for stateless authentication
- bcryptjs for password hashing with configurable salt rounds
- Token-based auth flow: access tokens with 7-day expiration
- Middleware functions for protected routes: `authenticateToken` for required auth, `optionalAuth` for conditional auth

**API Design**
- RESTful API architecture with clear endpoint naming conventions
- Endpoint pattern: `/api/{resource}/{action}`
- Consistent error responses with appropriate HTTP status codes
- Request validation using Zod schemas before database operations

**Design Decisions**
- JWT over session-based auth for scalability and stateless architecture, enabling easier horizontal scaling
- Separated auth middleware allows flexible protection of routes
- Zod validation at API boundary prevents invalid data from reaching the database

### Data Layer

**Database**
- PostgreSQL as the primary relational database via Neon serverless
- Drizzle ORM for type-safe database queries and schema management
- Database migrations stored in `/migrations` directory managed by Drizzle Kit

**Schema Design**
- Users table: stores authentication credentials, profile information, and user metadata
- Posts table: stores blog content with slug-based URLs, support for drafts/published status, featured images, tags array, and view tracking
- Comments table: hierarchical comment system linked to posts and users
- Reactions table: many-to-many relationship for post likes with user tracking
- Bookmarks table: user-specific saved posts
- Follows table: user-to-user following relationships

**Storage Layer**
- Abstract storage interface (`IStorage`) defines all database operations
- Implementation uses Drizzle ORM with connection pooling
- All database queries return Promise-based results for async/await patterns

**Design Decisions**
- PostgreSQL chosen for ACID compliance, robust query capabilities, and excellent JSON support for flexible data structures (tags array)
- Drizzle ORM selected over Prisma for better TypeScript integration and lighter runtime overhead
- Slug-based URLs for posts improve SEO and user experience
- Separate reactions and bookmarks tables enable tracking user interactions with analytics potential

### Build & Deployment

**Build Process**
- Custom build script (`script/build.ts`) using esbuild for server bundling
- Selective dependency bundling: frequently-used dependencies bundled to reduce cold start times
- Client build via Vite produces optimized static assets in `dist/public`
- Server build produces single `dist/index.cjs` file with external dependencies

**Development Workflow**
- Separate dev commands for client (`dev:client`) and server (`dev`)
- Vite middleware integration in development for HMR
- Development server runs on port 5000 with CORS enabled

**Production Deployment**
- Single Node.js process serves both static files and API
- Express serves Vite-built client from `dist/public`
- Fallback routing to `index.html` for SPA client-side routing
- Environment-based configuration via `NODE_ENV`

**Design Decisions**
- Bundling select dependencies reduces filesystem I/O and improves cold start performance in serverless environments
- Single server process simplifies deployment while maintaining development/production parity
- Static file serving from Express eliminates need for separate CDN in basic deployments

## External Dependencies

### Database
- **Neon Serverless PostgreSQL**: Managed PostgreSQL database with connection pooling via `@neondatabase/serverless` package
- Connection configured via `DATABASE_URL` environment variable
- Drizzle ORM connects using Neon's serverless driver for edge-compatible deployments

### Authentication
- **JWT**: Token generation and verification via `jsonwebtoken` package
- **bcryptjs**: Password hashing with configurable work factor
- Secret key configured via `JWT_SECRET` environment variable (must be changed in production)

### UI Libraries
- **Radix UI**: Comprehensive collection of accessible component primitives (@radix-ui/react-*)
- **Lucide Icons**: Icon library for consistent iconography across the application
- **date-fns**: Date formatting and manipulation utilities

### Development Tools
- **Replit Plugins**: 
  - `@replit/vite-plugin-runtime-error-modal` for enhanced error display
  - `@replit/vite-plugin-cartographer` for code navigation (dev only)
  - `@replit/vite-plugin-dev-banner` for development environment indicator
- Custom `vite-plugin-meta-images` for OpenGraph image URL injection based on Replit deployment domain

### Build Tools
- **esbuild**: Fast JavaScript/TypeScript bundler for server code
- **Vite**: Frontend build tool and dev server
- **TypeScript**: Type checking across client and server

### Styling
- **Tailwind CSS v4**: Utility-first CSS framework via `@tailwindcss/vite` plugin
- **PostCSS**: CSS processing with Autoprefixer
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx** & **tailwind-merge**: Class name utilities for conditional styling