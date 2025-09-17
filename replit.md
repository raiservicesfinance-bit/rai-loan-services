# Overview

This is a loan management web application for "Rai Services" built with a modern full-stack architecture. The application provides comprehensive loan management functionality including customer management, loan tracking, due payment monitoring, reporting capabilities, and administrative settings. It features a responsive design with a left sidebar navigation and supports both desktop and mobile interfaces.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Radix UI primitives with custom shadcn/ui components for consistent, accessible design
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design
- **Form Handling**: React Hook Form with Zod validation for robust form management
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the entire stack
- **Data Storage**: In-memory storage with interface-based design allowing easy migration to persistent storage
- **API Design**: RESTful endpoints following conventional patterns
- **Middleware**: Custom logging, JSON parsing, and error handling middleware

## Data Storage Solutions
- **Current Implementation**: In-memory storage using TypeScript classes and arrays
- **Database Schema**: Drizzle ORM with PostgreSQL schema definitions ready for production deployment
- **Data Models**: Strongly typed entities for Customers, Loans, Dues, and Settings
- **Migration Support**: Drizzle migrations configured for PostgreSQL deployment

## Authentication and Authorization
- **Current State**: No authentication implemented (suitable for internal/local use)
- **Session Management**: Express session configuration present but not actively used
- **Future Considerations**: Ready for authentication layer implementation when needed

## External Dependencies
- **Database**: Neon Database (PostgreSQL) configured via Drizzle ORM
- **UI Library**: Radix UI for accessible, unstyled components
- **Validation**: Zod for runtime type checking and schema validation
- **Development**: Replit-specific plugins for development environment integration
- **Build Tools**: ESBuild for server-side bundling, Vite for client-side bundling