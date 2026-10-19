# Agent Instructions & Guidelines for MEEDO Market System

**Capstone Project:** _"Design and Development of Vendor and Stall Monitoring for MEEDO of Balingasag with Mapping and Analytics."_

## 🚨 MANDATORY RULE: Read Agent Skills First

Before implementing, refactoring, modifying, or designing any feature in this repository:

1. **You MUST inspect and read relevant `.agents/skills/` guidelines** in the workspace root before writing code or making architectural decisions:
    - For React / Inertia components, forms, navigation, or filtering: **`.agents/skills/inertia-react-development/SKILL.md`**
    - For UI/UX design, design system, tokens, and components: **`.agents/skills/frontend-ui-ux-design/SKILL.md`** and **`.agents/skills/tailwindcss-development/SKILL.md`**
    - For Laravel backend code (controllers, models, queries, authorization): **`.agents/skills/laravel-best-practices/SKILL.md`**
    - For testing (Pest / PHPUnit): **`.agents/skills/pest-testing/SKILL.md`**
    - For Wayfinder routes / action imports: **`.agents/skills/wayfinder-development/SKILL.md`**

2. **Client-Side Instant In-Memory Filtering:**
    - In-memory list views (such as Vendor Rental Applications, Vendor Maintenance Tickets, Activity Logs, and Archive) must filter smoothly in local React state without reloading the page.
    - Do not append query parameters or modify the URL for views that rely on local component state filtering (keep URLs clean like `/vendor/rental-application`, `/vendor/maintenance-tickets`, `/activity-logs`, and `/archive`).
    - Avoid triggering full Inertia server visits (`router.get`) that cause page reload progress bars during simple table filter clicks.

3. **Targeted Documentation Reading:**
    - Documentation is modularized under `docs/`. Read **ONLY** the single file relevant to your immediate task:
        - For system architecture, design tokens, folder layout, services & actions pattern: **`docs/architecture.md`**
        - For database schema, Eloquent models, relationships, permissions matrix: **`docs/domain-models.md`**
        - For features, workflows, business logic algorithms: **`docs/features.md`**
        - For test suites and Pest test commands: **`docs/testing.md`**
        - For setup and development standards: **`docs/development-guide.md`**
        - For operational guides & audits: **`docs/deployment.md`**, **`docs/security.md`**, **`docs/audit.md`**, **`docs/roadmap.md`**, **`docs/qa-checklist.md`**
    - **Do NOT read all documentation files simultaneously or load irrelevant doc files.**
