# MEEDO Market System - Documentation Hub

**Capstone Project Title:**  
*"Design and Development of Vendor and Stall Monitoring for MEEDO of Balingasag with Mapping and Analytics."*

---

## 📌 Overview

The **MEEDO Market System** is an enterprise-grade municipal market monitoring, stall mapping, billing, and vendor management platform engineered for the **Municipal Economic Enterprise Development Office (MEEDO)** of Balingasag, Misamis Oriental.

Built on **Laravel 12** and **React 19** via **Inertia.js v2**, it provides an interactive two-floor SVG stall map, automated monthly billing and overdue calculations, multi-month advance payment auto-settlement, live QR code scanning and receipt generation, vendor application workflows with raffle dispute resolution, maintenance ticketing, field collector offline sync, and real-time administrative analytics.

---

## 📚 Core Documentation

Context is partitioned into modular, focused documents:

| Document | Description |
| :--- | :--- |
| **[Architecture Context](file:///c:/laragon/www/MEEDO-Market-System/docs/architecture.md)** | Technical stack, backend/frontend directory structure, design tokens, data flows, and caching. |
| **[Domain Models & Schema](file:///c:/laragon/www/MEEDO-Market-System/docs/domain-models.md)** | Database entities, relationships, attributes, status enums, and user role permission matrices. |
| **[Features & Business Logic](file:///c:/laragon/www/MEEDO-Market-System/docs/features.md)** | End-to-end features: SVG mapping, application wizard, raffle draw, RCC payments, advance billing, and ledger. |
| **[Testing & Quality Assurance](file:///c:/laragon/www/MEEDO-Market-System/docs/testing.md)** | Pest 4 test architecture, critical business flow test suites, and linting guidelines. |
| **[Development & Operations Guide](file:///c:/laragon/www/MEEDO-Market-System/docs/development-guide.md)** | Setup commands, environment config, development best practices, and guidelines. |
| **[Offline Sync & Field Collector Features](file:///c:/laragon/www/MEEDO-Market-System/docs/offline-features.md)** | IndexedDB offline storage, masterlist caching, and atomic batch payment synchronization. |

---

## 🗺️ Official System Diagrams (Draw.io / SVG)

| Diagram | File | Description |
| :--- | :--- | :--- |
| **Context Diagram** | **[MEEDO-Context-Diagram-Fixed.svg](file:///c:/laragon/www/MEEDO-Market-System/MEEDO-Context-Diagram-Fixed.svg)** | High-level system boundary (`0`) and net data flows across `Market Supervisor`, `Collector`, `Vendor`, and `MEEDO Head`. |
| **Data Flow Diagram (DFD)** | **[MEEDO-DFD-Fixed.svg](file:///c:/laragon/www/MEEDO-Market-System/MEEDO-DFD-Fixed.svg)** | Functional decomposition (`1.0–7.0`) and data stores (`D1–D7`) across all 4 system roles. |
| **Entity-Relationship Diagram (ERD)** | **[MEEDO-ERD-Fixed.svg](file:///c:/laragon/www/MEEDO-Market-System/MEEDO-ERD-Fixed.svg)** | Complete 14-table database schema with exact `PK`/`FK` attributes and Crow's Foot cardinalities. |

---

## 📑 Reports, Audits & Operational Guides

Specialized reports, operational runbooks, and project backlogs:

| Document | Description |
| :--- | :--- |
| **[Deployment Guide](file:///c:/laragon/www/MEEDO-Market-System/docs/deployment.md)** | Production server provisioning, Nginx, SSL, PHP-FPM, and queue worker setup. |
| **[Security Implementation Document](file:///c:/laragon/www/MEEDO-Market-System/docs/security.md)** | Threat models, trust boundaries, session authentication, and security hardening. |
| **[Project Audit Report](file:///c:/laragon/www/MEEDO-Market-System/docs/audit.md)** | Comprehensive audit of architecture, performance, security, and code quality. |
| **[Tasks & Features Roadmap](file:///c:/laragon/www/MEEDO-Market-System/docs/roadmap.md)** | Backlog tracking, milestone progress, and upcoming optimizations. |
| **[Quality Assurance Checklist](file:///c:/laragon/www/MEEDO-Market-System/docs/qa-checklist.md)** | Comprehensive manual and end-to-end QA testing checklist. |
| **[Demo Script](file:///c:/laragon/www/MEEDO-Market-System/docs/demo-script.md)** | Presentation walkthrough for capstone defense and system demonstration. |
| **[System Instructions](file:///c:/laragon/www/MEEDO-Market-System/docs/instructions.md)** | Internal operational instructions and workflows. |
| **[Bulk Import Enhancement Plan](file:///c:/laragon/www/MEEDO-Market-System/docs/bulk-import-enhancement-plan.md)** | Modernization, field UX, concurrency locks, and resilience plan for walk-in bulk import. |

---

## ⚡ Tech Stack Summary

- **Backend Framework**: Laravel 12 (PHP 8.2+)
- **Frontend SPA**: React 19 + Inertia.js v2 + TypeScript
- **Authentication**: Laravel Fortify (Session-based `web` guard)
- **Routing & Types**: Laravel Wayfinder, Tightenco/Ziggy
- **UI Components & Icons**: Radix UI primitives, Lucide React, Framer Motion
- **Styling & Tokens**: Tailwind CSS v4 with canonical tokens in `resources/js/consts/color.ts`
- **Testing Engine**: Pest 4 PHP Testing Framework
- **Exports & Documents**: Maatwebsite/Excel, Barryvdh/Laravel-Dompdf, Spatie/Laravel-Backup
- **Developer Tooling**: Laravel Boost, Laravel Pint, Vite, PWA Workbox
