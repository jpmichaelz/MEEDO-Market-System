# MEEDO Market System - Project Context

## How to use it

1. Start every conversation by saying: "First read PROJECT_CONTEXT.md for project context before proceeding."
2. Or use this prompt template : "Using the context from PROJECT_CONTEXT.md, [your specific request here]."
   Example:
   "Using the context from PROJECT_CONTEXT.md, create a new controller for managing rental payments."

## Overview

A stall rental management system for a market, built with Laravel 12 and React using Inertia.js.

## Tech Stack

- **Backend**: Laravel 12
- **Frontend**: React + Inertia.js v2
- **Authentication**: Laravel Fortify
- **Testing**: Pest 4
- **Styling**: Tailwind CSS v4
- **Other**: Tightenco/Ziggy, Laravel Wayfinder, Maatwebsite/Excel, Spatie/Laravel-Backup, Barryvdh/Laravel-Dompdf

## Directory Structure

### Backend (app/)

```
app/
├── Actions/               # Business logic actions
├── Concerns/              # Reusable traits
├── Console/Commands/      # Artisan commands
├── Enums/                 # Application enums
├── Exceptions/            # Custom exceptions
├── Exports/               # Excel export classes
├── Http/
│   ├── Controllers/       # HTTP controllers organized by role
│   │   ├── Head/          # Head admin controllers
│   │   ├── MarketSupervisor/ # Market supervisor controllers
│   │   ├── RevenueClerkCollectorController/ # Revenue clerk controllers
│   │   ├── Settings/      # Settings controllers
│   │   └── Vendor/        # Vendor controllers
│   ├── Middleware/        # Custom middleware
│   ├── Requests/          # Form request validation
│   ├── Resources/         # API resources
│   └── Responses/         # Custom responses
├── Imports/               # Excel import classes
├── Models/                # Eloquent models
├── Notifications/         # Notifications
├── Observers/             # Model observers
├── Policies/              # Authorization policies
├── Providers/             # Service providers
└── Services/              # Business logic services
    └── Cache/             # Cache services
```

### Frontend (resources/js/)

```
resources/js/
├── components/            # Reusable UI components
├── hooks/                 # Custom React hooks
├── layouts/               # Layout components
├── pages/                 # Inertia page components
├── services/              # API service layer
├── types/                 # TypeScript type definitions
└── utils/                 # Utility functions
```

## Core Entities & Models

- **User** (primary key: user_id): Represents system users with roles (defined in UserRole enum)
    - Relationships: vendor(), staff(), ManageVendors()
- **Vendor** (primary key: vendor_id): Represents market vendors
    - Relationships: user(), supervisor(), letterOfIntent(), stallRentals()
    - Attributes: first_name, last_name, email, contact_number, account_status, approval_status, qr_code
- **Stall** (primary key: stall_id): Represents market stalls available for rent
    - Relationships: section(), establishment(), stallRentals(), rentalApplications()
    - Attributes: section_id, stall_number, rental_rate, status, establishment_id, svg_cell_id
- **RentalApplication** (primary key: application_id): Represents stall rental applications by vendors
    - Relationships: vendor(), stall(), reviewer()
    - Attributes: vendor_id, stall_id, application_status, submitted_at, reviewed_at, reviewed_by
- **StallRental** (primary key: rental_id): Represents active stall rentals
- **Establishment** (primary key: establishment_id): Represents public market and any other establishments locations
- **Section** (primary key: section_id): Represents sections within Public Market establishments
- **RentalPayment** (primary key: payment_id): Represents rental payments
- **LetterOfIntent** (primary key: loi_id): Represents letters of intent from vendors
- **Staff** (primary key: staff_id): Represents staff members (Market supervisor, Revenue Clerk Collector, Head Admin)
- **ActivityLog** (primary key: id): Tracks system activities

## User Roles

- Head (system administrator)
- Market Supervisor (Who manage the system, vendors, stalls, and etc.)
- Revenue Clerk Collector (Who manage the payments transaction by vendor)
- Vendor (Who rent a stall)

## Key Features

- Vendor management (registration, approval, profiles)
- Stall management (availability, mapping, rental rates)
- Rental application processing (submission, review, approval/rejection)
- Payment processing and history
- Letter of Intent (LOI) management
- QR code generation for vendors
- Activity logging
- Role-based access control (RBAC)
- Data caching (DashboardCacheService, ReferenceDataCacheService)
- Excel imports/exports
- PDF generation
- Database backups

## Existing Documentation

- DEVELOPMENT_GUIDELINES.md: Coding conventions and best practices
- CACHING_PLAN.md: Caching strategy implementation
- DEPLOYMENT.md: Deployment instructions
- SECURITY.md: Security notes
- WALK_IN_IMPLEMENTATION.md: Walk-in vendor implementation

## Development Commands

- `composer run dev`: Starts Laravel server, queue worker, and Vite dev server
- `composer test`: Runs tests and linting
- `composer lint`: Runs Laravel Pint for code formatting
- `npm run dev`: Starts Vite dev server

## Important Notes

- Follow DEVELOPMENT_GUIDELINES.md for coding standards
- Use thin controllers, service layer, and form request validation
- Implement proper caching as per CACHING_PLAN.md
- Use Pest 4 for testing
- Use Tailwind CSS for styling
- Use Inertia.js for client-side navigation and forms
