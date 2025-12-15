# Resentry Frontend Project

## Project Overview

Resentry is a modern React frontend application that serves as a dashboard and management interface for a Sentry-compatible error tracking system. The frontend connects to a backend service (documented in the `backend_doc` directory) that handles Sentry envelope storage and processing. The application provides a user interface for managing projects, users, and viewing error events similar to the Sentry platform.

## Architecture & Technologies

- **Frontend Framework:** React (v18.2.0) with TypeScript
- **Build Tool:** Vite (v4.4.5)
- **State Management:** Zustand (v4.5.7)
- **API Communication:** Axios (v1.13.2) with JWT-based authentication
- **Routing:** React Router DOM (v7.10.1)
- **Testing:** Vitest, React Testing Library, Playwright
- **Backend API:** FastAPI-based backend (documented in the `backend_doc` directory)

## Building and Running

The project is a Vite-based React application with the following commands:

### Prerequisites
- Node.js (v18+ recommended)
- npm package manager

### Setup & Development Commands
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Build for production with prod config
npm run build:prod

# Build with bundle analyzer
npm run build:analyze

# Preview production build locally
npm run preview

# Run linting
npm run lint
npm run lint:check
npm run lint:fix

# Run formatting
npm run format
npm run format:check

# Run unit tests
npm run test
npm run test:watch
npm run test:run
npm run test:ui
npm run test:coverage

# Run end-to-end tests
npm run test:e2e
npm run test:e2e:ui
```

### Environment Variables
- `VITE_API_BASE_URL`: Backend API base URL (e.g., `http://localhost:8000`)
- `VITE_APP_NAME`: Application name
- `VITE_ENVIRONMENT`: Environment ('development', 'staging', or 'production')

## Development Conventions

The project follows modern React best practices as defined in the `rules.md` file:

### Core React Philosophy
- React is about **data → UI**
- Components should be **pure and predictable**
- **Rendering is cheap, side effects are not**
- Prefer **declarative code** over imperative logic
- If state can be derived, **don't store it**

### React Components
- Function components only
- One component = one responsibility
- Keep components small and readable
- Avoid deeply nested JSX
- Avoid "god components"

### State Management
- Local state first
- Lift state only when necessary
- Avoid global state unless multiple distant components need it
- Never duplicate state
- Prefer `useReducer` for complex state logic

### Effects (`useEffect`)
- Do not use `useEffect` by default
- Effects are for:
  - Syncing with external systems
  - Subscriptions
  - Timers
- Never use effects to derive state
- Always clean up effects

### Naming Conventions
- Components: `PascalCase`
- Hooks: `useSomething`
- Event handlers: `handleClick`
- Boolean props: `isOpen`, `hasError`

## API Endpoints & Integration

The frontend communicates with the backend API through an Axios-based service layer in `src/services/api.ts` which has the following key features:

### Authentication
- **POST** `/api/v1/auth/login` - Authenticate user and receive JWT tokens
- **POST** `/api/v1/auth/refresh_token` - Refresh expired access token

### User Management
- **GET** `/api/v1/users/` - Get all users
- **POST** `/api/v1/users/` - Create a new user
- **GET** `/api/v1/users/{id}` - Get user by ID
- **PUT** `/api/v1/users/{id}` - Update user information
- **DELETE** `/api/v1/users/{id}` - Delete user

### Project Management
- **GET** `/api/v1/projects/` - Get all projects
- **POST** `/api/v1/projects/` - Create a new project
- **GET** `/api/v1/projects/{id}` - Get project by ID
- **PUT** `/api/v1/projects/{id}` - Update project information
- **DELETE** `/api/v1/projects/{id}` - Delete project

### Event/Envelope Data
- **GET** `/api/v1/projects/events` - Get all events from all projects
- **GET** `/api/projects/events` - Alternative endpoint for all events
- **GET** `/api/projects/{project_id}/events` - Get events for a specific project

### Health Check
- **GET** `/health/` - Verify backend connectivity

## Data Models

### User Object
```typescript
interface User {
  id: number;
  name: string;
  telegram_chat_id?: string;
}
```

### Project Object
```typescript
interface Project {
  id: number;
  name: string;
  lang: string;
  key: string;
}
```

### Envelope Object
```typescript
interface Envelope {
  id: number;
  project_id: number;
  payload: string; // Base64 encoded payload
  event_id?: string;
  sent_at?: string; // ISO datetime string
  dsn?: string;
}
```

### Envelope Response Object
```typescript
interface EnvelopeResponse {
  id: number;
  project_id: number;
  event_id?: string;
  sent_at?: string; // ISO datetime string
  dsn?: string;
  items?: EnvelopeItem[];
}
```

## Project Structure

The project has been developed as a complete React application with the following structure:

```
resentry_frontend/
├── backend_doc/        # Backend documentation
├── docs/               # Additional documentation
├── e2e/                # End-to-end tests
├── node_modules/       # Dependencies
├── src/                # Source code
│   ├── __tests__/      # Unit tests
│   ├── assets/         # Images, fonts, styles
│   ├── components/     # Reusable UI components
│   ├── contexts/       # React context providers
│   ├── hooks/          # Custom React hooks
│   ├── pages/          # Page-level components
│   ├── services/       # API service layer
│   ├── store/          # Zustand stores
│   ├── styles/         # CSS styles
│   ├── types/          # TypeScript type definitions
│   ├── utils/          # Utility functions
│   ├── App.css         # Main application styles
│   ├── App.tsx         # Main application component
│   ├── index.css       # Global styles
│   ├── main.tsx        # Entry point
│   └── setupTests.ts   # Test setup
├── .env               # Environment variables
├── .env.example       # Environment variables template
├── .eslintrc.json     # ESLint configuration
├── .prettierignore    # Prettier ignore file
├── .prettierrc        # Prettier configuration
├── FIX.md             # Known issues and fixes
├── index.html         # HTML entry point
├── jest.config.js     # Jest configuration
├── package-lock.json  # Locked dependencies
├── package.json       # Dependencies and scripts
├── playwright.config.ts # Playwright configuration
├── QWEN.md           # Current project documentation
├── README.md         # Project readme
├── rules.md          # React best practices
├── TASKS.md          # Task tracking
├── tsconfig.json     # TypeScript configuration
├── tsconfig.node.json # Node-specific TS configuration
├── vite.config.prod.ts # Production Vite configuration
├── vite.config.ts    # Development Vite configuration
└── vitest.config.ts  # Vitest configuration
```

## State Management Strategy

The frontend implements a state management structure using Zustand with separate stores:

### Auth Store (`src/store/authStore.ts`)
```typescript
interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  refreshLoading: boolean; // Loading state specifically for token refresh
  error: string | null;

  // Actions for login, logout, token refresh, etc.
  login: (access_token: string, refresh_token: string, user: User | null) => void;
  authenticate: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshTokens: () => Promise<void>;
  setupTokenRefreshTimer: (accessToken: string) => void;
  fetchUser: (id: number) => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  setUser: (user: User | null) => void;
  setError: (error: string | null) => void;
}
```

### Projects Store (`src/store/projectsStore.ts`)
### Users Store (`src/store/usersStore.ts`)
### Events Store (`src/store/eventsStore.ts`)

All stores implement similar patterns with loading states, error handling, pagination, and CRUD operations.

## Authentication Flow

1. User enters credentials via login page
2. POST request to `/api/v1/auth/login`
3. Response contains `access_token` and `refresh_token`
4. Tokens are stored in both Zustand store and localStorage with persistent middleware
5. Axios interceptors automatically add Authorization header: `Bearer <access_token>`
6. Automatic token refresh with timer based on JWT expiration
7. When access token expires, refresh token is used to get new tokens
8. All routes except `/health/` require authentication via ProtectedRoute component
9. Token refresh failure redirects user to login page

## UI Components

The frontend includes these UI elements:

### Authentication Components
- Login page with username/password fields
- Token refresh mechanism
- Error message display areas

### Dashboard Components
- Project dashboard with filtering and search
- Events dashboard with pagination and filtering
- User management interface

### Layout Components
- Main layout component with sidebar navigation
- Protected route component for authentication
- Fallback UI for lazy loading

### Navigation
- Sidebar navigation for projects, events, users, profile
- Top bar with user profile and logout

### Context Providers
- ErrorContext for global error handling
- ToastContext for toast notifications
- TokenRefreshIndicator to show when tokens are being refreshed

### Pages
- Home page
- Dashboard
- Login
- ProjectsDashboard
- EventsDashboard
- UserManagementPage
- ProjectDetailView
- EventDetailView
- UserProfilePage

## Error Handling

The application handles common HTTP status codes:
- 200 OK: Successful requests
- 400 Bad Request: Malformed request or validation errors
- 401 Unauthorized: Authentication required or token invalid/expired
- 404 Not Found: Resource does not exist
- 500 Internal Server Error: Unexpected server errors

Error display patterns include global toasts, inline form errors, and fallback UI components. The application uses automatic token refresh and retry mechanisms.

## Performance Optimization

The application implements:
- Caching strategies in Zustand stores
- Lazy loading of pages with React Suspense
- Skeleton screens during data fetching
- Progress indicators for long-running operations
- Debounced search and filter inputs (with debounce API service)
- Virtual scrolling for large datasets (planned)
- Automatic token refresh with timers
- Retry mechanisms for failed requests with exponential backoff
- Code splitting with dynamic imports
- Bundle analysis with build:analyze script

## Global State Management

The application uses Zustand for state management with middleware persistence:
- Authentication state with automatic token refresh
- Projects state with pagination, caching and CRUD operations
- Users state with pagination, caching and CRUD operations
- Events state with pagination, caching and filtering

## API Service Layer

The application uses a comprehensive service layer with:
- Axios interceptors for authentication headers
- Automatic token refresh and retry logic
- Retry mechanisms with exponential backoff
- Debounced search operations
- Separate API modules for auth, user, project, and event operations

## Context Providers

The application uses multiple context providers:
- ErrorContext for global error handling
- ToastContext for toast notifications
- Various other context providers as needed

## Routing

The application uses React Router DOM for routing with:
- Protected routes for authenticated access
- Layout components for consistent UI structure
- Lazy-loaded pages for code splitting
- Nested routing for project and event details

## Testing

The application includes:
- Unit tests with Vitest and React Testing Library
- End-to-end tests with Playwright
- Test utilities in setupTests.ts
- Comprehensive API mocking capabilities

## Development Tools

The application includes:
- ESLint for code quality
- Prettier for code formatting
- TypeScript for type safety
- Vite for fast development builds
- Bundle analyzer for performance optimization

## Qwen Added Memories
- rules.md
- rules.md
- TASKS.md
