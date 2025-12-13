# Jungle Temple Tetris

## Overview

A fully functional Tetris game built with a jungle temple aesthetic. The application combines classic arcade puzzle gameplay with atmospheric environmental design, featuring a tiled jungle background with an ancient temple centerpiece where the game field is rendered.

The project uses a React frontend with Express backend architecture, built for the Replit platform with PostgreSQL database support.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with hot module replacement
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with CSS variables for theming
- **UI Components**: shadcn/ui component library (Radix UI primitives)

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (compiled with tsx for development, esbuild for production)
- **API Pattern**: RESTful routes prefixed with `/api`
- **Static Serving**: Express serves built client assets in production

### Game Implementation
- **Rendering**: HTML5 Canvas for game graphics
- **Game Loop**: RequestAnimationFrame-based rendering
- **Grid System**: 10 columns × 20 rows with configurable cell size (28px default)
- **Visual Theme**: Layered background system with tiled jungle image and centered temple overlay

### Project Structure
```
├── client/           # React frontend application
│   ├── src/
│   │   ├── components/ui/  # shadcn/ui components
│   │   ├── pages/          # Page components (tetris.tsx main game)
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utilities and query client
├── server/           # Express backend
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API route definitions
│   ├── storage.ts    # Data storage interface
│   └── vite.ts       # Vite dev server integration
├── shared/           # Shared types and schemas
│   └── schema.ts     # Drizzle ORM schema definitions
└── attached_assets/  # Game images (background, temple)
```

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts`
- **Validation**: Zod schemas generated from Drizzle schemas via drizzle-zod
- **Storage Pattern**: Interface-based storage with in-memory fallback (`MemStorage`)

### Build System
- **Development**: Vite dev server with HMR proxied through Express
- **Production**: 
  - Client: Vite builds to `dist/public`
  - Server: esbuild bundles to `dist/index.cjs`
- **Type Checking**: TypeScript with strict mode

## External Dependencies

### Database
- **PostgreSQL**: Primary database (requires `DATABASE_URL` environment variable)
- **Drizzle Kit**: Database migrations and schema push (`npm run db:push`)
- **connect-pg-simple**: Session storage for Express sessions

### Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **Radix UI**: Accessible UI primitives (dialog, dropdown, tooltip, etc.)
- **embla-carousel-react**: Carousel component
- **react-day-picker**: Date picker component
- **lucide-react**: Icon library
- **class-variance-authority**: Component variant management

### Development Tools
- **Replit Plugins**: 
  - `@replit/vite-plugin-runtime-error-modal`: Error overlay
  - `@replit/vite-plugin-cartographer`: Development mapping
  - `@replit/vite-plugin-dev-banner`: Development banner

### Asset Handling
- Background images served from `attached_assets/` directory
- Vite alias `@assets` configured for asset imports