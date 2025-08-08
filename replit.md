# Overview

This is a Roblox Image Size API service that provides developers with a fast and reliable way to get image asset dimensions. The application features a React frontend for testing and documentation, and an Express backend that handles API requests to fetch image dimensions from Roblox asset URLs. The service is specifically designed to be CORS-enabled for integration with Roblox's HttpService.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with CORS enabled for Roblox HttpService compatibility
- **Image Processing**: Uses image-size library to extract dimensions from fetched image data
- **HTTP Client**: Axios for making requests to Roblox's asset delivery service

## Data Storage Solutions
- **Database**: PostgreSQL configured with Drizzle ORM
- **Schema**: Simple image_requests table tracking asset IDs, dimensions, errors, and timestamps
- **Fallback Storage**: In-memory storage implementation for development/testing
- **Caching**: Built-in request caching to avoid redundant API calls for the same assets

## Authentication and Authorization
- **Session Management**: Express sessions with connect-pg-simple for PostgreSQL session storage
- **Access Control**: No authentication required - public API designed for developer use
- **CORS Policy**: Permissive CORS configuration to allow cross-origin requests from Roblox games

## External Dependencies

### Third-Party Services
- **Roblox Asset Delivery API**: Primary data source at `https://assetdelivery.roblox.com/v1/asset/`
- **Neon Database**: PostgreSQL hosting service (@neondatabase/serverless)

### Key Libraries and Frameworks
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Radix UI, TanStack React Query
- **Backend**: Express.js, Drizzle ORM, image-size, axios, cors
- **Development**: tsx for TypeScript execution, esbuild for production builds
- **UI Components**: Comprehensive Shadcn/ui component library for consistent design system

### Build and Development Tools
- **Build System**: Vite for frontend, esbuild for backend bundling
- **Database**: Drizzle Kit for schema management and migrations
- **TypeScript**: Strict configuration with path mapping for clean imports
- **Styling**: PostCSS with Tailwind CSS and autoprefixer