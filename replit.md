# The Neighborhood - Community Services & Marketplace Platform

## Overview

The Neighborhood is a modern full-stack web application that connects communities through trusted services and quality products. Users can find local service providers, browse and purchase products, and build their reputation through reviews and ratings. The platform serves as a comprehensive marketplace for both services and products within local communities.

**Platform Status**: Fully completed and production-ready! All features implemented including user authentication with sign-up/login, user dashboard for managing services/products, clickable service and product cards leading to detail pages, user profile pages with statistics, complete API with persistent PostgreSQL database storage, modern responsive design throughout the platform, and fully functional messaging system for direct communication. **NEW: Users can now create and manage their own services and products through the dashboard!**

**Recent Updates**: 
- **LATEST**: Completed removal of all placeholder/random images! All service and product listings now require users to upload their own images, with elegant "No image uploaded" placeholder states when users haven't added images yet
- **MAJOR UPDATE**: Implemented full user-generated content system! Users can now create their own accounts and add services/products through elegant modal forms in their dashboard
- Fixed authentication system to work with real database users instead of mock data
- Added proper login functionality that validates against actual user accounts in the database  
- Created intuitive forms for adding new services and products with category selection, pricing, descriptions, and location
- Enhanced dashboard with "Add New Service" and "List New Product" buttons that open modal forms
- Fixed hero section Products tab functionality - resolved SelectItem error that was causing navigation to error page
- Products tab now displays properly with updated resale-focused categories throughout the platform
- **MOBILE OPTIMIZATION**: Enhanced mobile search visibility with comprehensive SEO metadata, Open Graph tags, structured data for local business schema, and improved mobile-responsive header design
- Added sitemap.xml and robots.txt for better search engine indexing and mobile discovery

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Framework**: Shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with modern gradient design system and glass effects
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the entire stack
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL) - **RECENTLY ADDED**
- **Storage**: DatabaseStorage class with persistent data storage
- **API Design**: RESTful API with JSON responses
- **Middleware**: Custom logging, error handling, and CORS support

### Deployment Strategy
- **Development**: Vite dev server with hot module replacement
- **Production**: ESBuild for server bundling, static file serving for client
- **Environment**: Designed for Replit deployment with development banner integration

## Key Components

### Database Schema (Shared)
- **Users**: Comprehensive user profiles with service provider capabilities, ratings, and verification status
- **Services**: Service listings with categories, pricing, location, and multimedia support
- **Products**: Product marketplace with categories, conditions, and seller information
- **Reviews**: Rating and review system for both services and products
- **Categories**: Organized categorization for both services and products
- **Conversations**: Direct messaging threads between users for services and products
- **Messages**: Individual messages within conversations with read receipts and timestamps

### Frontend Pages & Components
- **Authentication**: Complete sign-in/sign-up system with user registration
- **Dashboard**: User management interface for services, products, and profile
- **Detail Pages**: Individual service and product detail views with reviews and messaging
- **Messages**: Dedicated messaging interface with conversation list and real-time chat
- **Header/Footer**: Dynamic navigation with user authentication states and messaging access
- **Hero Section**: Tabbed search interface for services and products
- **Service/Product Cards**: Clickable components linking to detail pages
- **User Profile Pages**: Comprehensive user information with stats and listings
- **Message Components**: MessageButton and MessagePreviewCard for initiating conversations
- **UI Components**: Complete design system using Shadcn/ui

### Backend Storage Layer
- **Storage Interface**: Abstracted data access layer with comprehensive CRUD operations
- **Database Integration**: PostgreSQL with Drizzle ORM for persistent data storage
- **User Management**: Authentication, profile management, and statistics
- **Service Management**: CRUD operations with filtering and search capabilities
- **Product Management**: Marketplace operations with condition and category filtering
- **Review System**: Rating and feedback management with automatic user rating updates

## Data Flow

1. **Client Requests**: React components make API calls using TanStack Query
2. **Server Processing**: Express routes handle requests and validate data using Zod schemas
3. **Database Operations**: Drizzle ORM performs type-safe database operations
4. **Response Handling**: JSON responses with error handling and logging
5. **Client Updates**: TanStack Query manages caching and UI updates

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, TypeScript support
- **Routing & State**: Wouter for routing, TanStack Query for server state
- **Database**: Drizzle ORM with PostgreSQL dialect, Neon serverless database
- **Validation**: Zod for runtime type checking and schema validation
- **UI Framework**: Radix UI primitives, Lucide icons, class-variance-authority

### Development Tools
- **Build Tools**: Vite with React plugin, ESBuild for production
- **Development**: TSX for TypeScript execution, Replit integration plugins
- **Styling**: Tailwind CSS with PostCSS and Autoprefixer
- **Type Checking**: TypeScript with strict configuration

### Styling & Design
- **Component Library**: Shadcn/ui with "new-york" style variant
- **CSS Framework**: Tailwind CSS with custom color palette and design tokens
- **Icons**: Font Awesome for service/product icons, Lucide React for UI icons
- **Responsive Design**: Mobile-first approach with breakpoint management

## Deployment Strategy

### Development Environment
- **Hot Reloading**: Vite development server with HMR
- **Error Handling**: Runtime error overlay for development debugging
- **Logging**: Comprehensive request/response logging with duration tracking
- **Replit Integration**: Development banner and cartographer plugin support

### Production Build
- **Client Build**: Vite builds optimized React application to `dist/public`
- **Server Build**: ESBuild bundles Express server to `dist/index.js`
- **Static Serving**: Express serves built client files in production
- **Environment Variables**: Database URL and environment-specific configuration

### Database Management
- **Migrations**: Drizzle migrations in `./migrations` directory
- **Schema**: Centralized schema definition in `shared/schema.ts`
- **Connection**: Environment-based database URL configuration
- **Development**: `db:push` command for schema synchronization

The architecture emphasizes type safety, developer experience, and scalability while maintaining a clean separation between client and server concerns. The shared schema approach ensures consistency across the full stack.