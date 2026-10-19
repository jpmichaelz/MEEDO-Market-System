# MEEDO Market System — Questions & Answers (Q&A)

**Project Title:** Design and Development of Vendor and Stall Monitoring for MEEDO of Balingasag with Mapping and Analytics  
**Document Purpose:** Quick-reference guide covering General, Situational, and Technical aspects of the system for presentations, defenses, and stakeholder evaluations.

---

## 1. General Questions

### Q1: What is the primary purpose and scope of the MEEDO Market System?

**Answer:**  
The MEEDO Market System is a centralized web platform designed for the Municipal Economic Enterprise Development Office (MEEDO) of Balingasag, Misamis Oriental. It replaces manual paper logbooks and filing cabinets with an automated digital system for managing stall rentals, vendor applications, monthly billing, official receipt issuance, interactive stall mapping, and maintenance monitoring.

---

### Q2: Who are the 4 user roles in the system, and what can each do?

**Answer:**

1. **Head / Admin:** Oversees the entire office, manages user accounts, reviews revenue analytics, inspects system audit logs, and handles data backups.
2. **Market Supervisor:** Approves or rejects vendor stall applications, monitors stall occupancy, assigns stalls via the interactive map, and oversees maintenance tickets.
3. **Revenue Collection Clerk (RCC):** Collects stall rental fees, records payments, issues Official Receipts (OR), and tracks daily collection balances.
4. **Vendor:** Submits stall rental applications, views contract details, checks monthly bills and payment history, and submits maintenance service requests.

---

### Q3: How does the system solve the traditional problems of manual market office operations?

**Answer:**  
In the past, MEEDO faced lost documents, delayed payment tracking, disputed balances, and slow stall inspection. The system solves this by:

- Centralizing all vendor documents and Letters of Intent (LOI) online.
- Automatically generating monthly billing statements and tracking overdue accounts.
- Providing instant digital Official Receipts with automatic calculation of balances.
- Providing visual stall occupancy status at a glance without walking across the entire market facility.

---

### Q4: What are the main functional modules of the system?

**Answer:**

- **Interactive Stall Mapping:** Real-time visual SVG layout of all market stalls with color-coded occupancy statuses.
- **Rental Application & Tenancy:** Online submission, supervisor verification, and formal contract creation.
- **Automated Billing & Digital Collections:** Automated monthly rent generation, payment logging, and thermal receipt printing.
- **Maintenance Ticketing:** Vendor reporting and supervisor assignment workflow for stall repairs.
- **Analytics, Audit & Archive:** Real-time revenue charts, comprehensive activity logs, and a soft-delete recovery archive.

---

### Q5: How does the interactive stall map help market administration?

**Answer:**  
The interactive map provides a digital layout of the public market using custom SVG graphics. Each stall is color-coded:

- **Green:** Available for rent
- **Red:** Occupied by an active vendor
- **Yellow / Orange:** Reserved or pending application
- **Gray:** Under maintenance or unavailable

Administrators and supervisors can click any stall to immediately view who occupies it, the rental rate, section/category, and active tenancy details without digging through physical binders.

---

## 2. Situational Questions

### Q1: What happens when a vendor applies for a stall that is already occupied or pending?

**Answer:**  
The system prevents double-booking. Stalls marked as occupied or under pending application are locked from new applications. If an application is submitted for an available stall, the stall status switches to "Pending" until the Market Supervisor reviews and formally approves or rejects the application.

---

### Q2: What is the step-by-step workflow when a vendor pays their monthly rent at the counter?

**Answer:**

1. The vendor visits the Revenue Collection Clerk (RCC) window.
2. The clerk searches the vendor by name or stall number.
3. The system displays outstanding monthly rent bills and current balance.
4. The clerk enters the payment amount, payment mode, and Official Receipt (OR) number.
5. The system records the payment, updates the bill status from "Pending/Overdue" to "Paid", and prints an official thermal receipt or ledger entry.

---

### Q3: How does the system handle late payments and overdue balances?

**Answer:**  
The system runs an automated scheduled routine that inspects due dates. If a bill is not paid by its deadline, its status automatically updates to "Overdue". Overdue notices appear immediately on both the Vendor's portal dashboard and the Supervisor's collection tracking report, ensuring complete transparency on delinquent accounts.

---

### Q4: What happens if a stall has a physical issue (e.g., roof leak, broken lock, electrical fault)?

**Answer:**

1. The vendor opens their portal, navigates to **Maintenance Tickets**, and fills out a ticket describing the problem.
2. The Market Supervisor receives an instant notification and reviews the ticket.
3. The supervisor assigns market maintenance personnel and updates the ticket status to "In Progress".
4. Once repaired, the supervisor marks the ticket "Resolved", closing the loop and notifying the vendor with full timestamps logged.

---

### Q5: What happens if a vendor, stall, or record is accidentally deleted or needed again?

**Answer:**  
The system uses **Soft Deletion** and a dedicated **Archive** module. Instead of permanently destroying records from the database:

- Deleted items are moved to the Archive.
- The Head Admin can open the Archive repository, filter by record type (vendors, stalls, tickets), and click **Restore** with one click.
- The restored item instantly returns to active use with all historical associations intact.

---

## 3. Technical Questions

### Q1: What is the technology stack of the MEEDO Market System, and why was it chosen?

**Answer:**

- **Backend:** Laravel 12 (PHP 8.2+) — robust security, Eloquent ORM, scheduled task runner, and database transaction integrity.
- **Frontend:** React 19 + TypeScript — component reusability, strict type safety, and reactive UI state.
- **Bridge:** Inertia.js v2 — provides single-page application (SPA) speed and smooth transitions without the overhead and complexity of maintaining separate REST/GraphQL API endpoints.
- **Styling:** Tailwind CSS v4 — unified utility styling with centralized color tokens in `resources/js/consts/color.ts`.

---

### Q2: How does Inertia.js v2 benefit this municipal enterprise system?

**Answer:**  
Inertia.js allows the development team to build the frontend as standard React components while writing classic Laravel routing, controllers, form requests, and validation rules. It eliminates the need for manual API token handling, CORS configuration, and duplicate validation logic, while giving users a fast, seamless SPA experience without full-page reloads.

---

### Q3: How does the interactive stall map render and maintain accurate data?

**Answer:**  
The stall map is rendered using vector SVG elements directly inside a React component (`<StallMap />`). Each stall shape has a unique coordinate and stall identifier matching a database record. As the component mounts, it binds database statuses to SVG path fill colors via design tokens, allowing instant visual updates when stall states change.

---

### Q4: Why does the system use client-side instant in-memory filtering for tables?

**Answer:**  
For high-frequency views like Rental Applications, Maintenance Tickets, Activity Logs, and the Archive, all active records are passed to the React component and filtered locally in memory. This design:

- Provides instant, lag-free search and status filtering as the user types or clicks badges.
- Keeps browser URLs clean (no bulky query parameters).
- Avoids triggering full Inertia page visits or showing server loading bars for basic table searches.

---

### Q5: How are security, role authorization, and auditability maintained?

**Answer:**

- **Authentication & RBAC:** Handled via Laravel Fortify and route-level role-based middleware (`head`, `market_supervisor`, `revenue_clerk_collector`, `vendor`).
- **Authorization Policies:** Eloquent policies verify that vendors can only access their own bills, documents, and stalls.
- **Audit Trails:** Centralized `ActivityLogger` tracks every critical event (logins, payment collection, approvals, deletions) with user ID, IP address, action description, and timestamp.
- **Automated Maintenance:** Background jobs automatically prune expired audit logs and run database backups.
