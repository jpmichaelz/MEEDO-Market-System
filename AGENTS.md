# Agent Instructions & Guidelines for MEEDO Market System

**Capstone Project:** *"Design and Development of Vendor and Stall Monitoring for MEEDO of Balingasag with Mapping and Analytics."*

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
