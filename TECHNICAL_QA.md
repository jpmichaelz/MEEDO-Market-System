# MEEDO Market System - Technical Q&A

## Architecture & Technology

**Q: What technology stack is used?**
A: Laravel 12 backend, React 19 frontend, Inertia.js SPA, MySQL database, TailwindCSS styling.

**Q: Is this a single-page application?**
A: Yes, uses Inertia.js to provide SPA experience without separate API.

**Q: What database system is used?**
A: MySQL with 15+ tables for complete data management.

## Security

**Q: How is authentication handled?**
A: Laravel Fortify with secure password hashing, two-factor authentication available.

**Q: How are user permissions managed?**
A: Role-based access control with 4 roles: Vendor, Market Supervisor, Head, Revenue Clerk Collector.

## Performance & Scalability

**Q: Can the system handle multiple markets?**
A: Yes, supports 3 establishment types: Terminal, Public Market, Public Gymnasium.

**Q: How are payments processed?**
A: Tracks payment status, methods, due dates with automated overdue detection.

**Q: Is the system mobile-friendly?**
A: Yes, responsive design works on phones, tablets, and desktops.

## Features

**Q: How does stall mapping work?**
A: Interactive visual maps showing real-time stall availability and occupancy status.

**Q: Can documents be uploaded?**
A: Yes, vendors can upload Letters of Intent and other required documents.

**Q: How are notifications handled?**
A: In-app notification system with real-time updates for all users.

## Data Management

**Q: How is rental billing managed?**
A: Automated tracking with monthly rent calculations, due dates, and payment history.

**Q: Is water billing separate?**
A: Yes, dedicated water billing system with meter readings and consumption tracking.

**Q: Can reports be generated?**
A: Yes, payment reports, administrative reports, and vendor compliance tracking.

## Development

**Q: What testing framework is used?**
A: Pest PHP for backend testing with comprehensive test coverage.

**Q: How is frontend organized?**
A: React components organized by user roles with TypeScript for type safety.

**Q: Can the system be customized?**
A: Yes, modular architecture allows easy feature additions and modifications.
