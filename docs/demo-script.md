# MEEDO Market System — Capstone Live Demo Presentation Script

**Project Title:** Design and Development of Vendor and Stall Monitoring for MEEDO of Balingasag with Mapping and Analytics  
**Target Roles Covered in Demo:** Vendor, Market Supervisor, Revenue Collection Clerk (RCC), Head/Admin

---

## 1. Introduction Speech

_(Speak clearly, with confidence, looking at the panelists)_

> "Good afternoon, dear panelists. Today, I will present our capstone project entitled **“Design and Development of Vendor and Stall Monitoring for MEEDO of Balingasag with Mapping and Analytics.”**
>
> Our system aims to address the challenges faced by the Market Supervisor in managing vendor records, stall occupancy, rental applications, and payment monitoring.
>
> With that, let me walk you through the main features of our system and how they help make operations across MEEDO’s public market and other municipal economic enterprises more organized, efficient, and easier to manage."

---

## 2. Transition to Live Demo

> _"Our system has 4 types of users: the **Vendor**, the **Market Supervisor**, the **Revenue Clerk (RCC)**, and the **Head/Admin**._
>
> _To show you how the system works, I will start with the **Vendor**."_

---

## 3. Step-by-Step Live Demo Script

```
[Demo Sequence]
1. Vendor Rental Application & "My Documents" (SOP 2)
   └── Online stall application + Viewing submitted documents
2. Supervisor Review & Approval (SOP 1 & 2)
   └── Application list + One-click approval
3. Interactive Stall Map (SOP 3)
   └── Color-coded stalls + Clicking a stall to see details
4. Payment Collection & Digital Ledger (SOP 1)
   └── Cashier payment + Official Receipt + Automatic balance
5. Dashboard & Reports (SOP 4)
   └── Collection summary + 1-click Excel/PDF export
```

---

### Step 1: Vendor Rental Application & Submitted Documents (`/vendor/rental-application` & `/vendor/documents`)

- **SOP Addressed:** **SOP 2** (Centralized Application & Document Management)
- **Screen to Show:**
    1. Vendor Portal -> **"Rental Applications"** page (`/vendor/rental-application`).
    2. Vendor Portal -> **"My Documents"** page (`/vendor/documents`).
- **What to Say:**
    > _"First, I will show you the Vendor side. Before, when a vendor wanted to apply for a stall, they had to go in person to the MEEDO office, fill out paper forms, and submit physical documents._
    >
    > _In our system, everything is centralized online. Here on the **'Rental Applications'** page, the vendor can choose an available stall and submit their application directly._
    >
    > _They can also open this **'My Documents'** page to check their submitted Letter of Intent, see its real-time approval status, and download a copy without visiting the municipal hall._
    >
    > _**So with this, it helps the Market Supervisor** receive all vendor applications and documentary requirements in one organized system, without lost paper folders or long lines at the office."_

---

### Step 2: Market Supervisor Approval Workflow (`/market-supervisor/rental-applications`)

- **SOP Addressed:** **SOP 1 & 2** (Replacing Manual Records & Centralized Approvals)
- **Screen to Show:** Market Supervisor Portal -> **Rental Applications** or **Manage Vendors** queue.
- **What to Say:**
    > _"Next, I will switch to the Market Supervisor. All submitted applications go directly to this centralized list that I am showing here._
    >
    > _As supervisor, I can check the vendor's details and view their Letter of Intent. With just one click on **Approve**, I can accept the vendor and assign them to a stall, without dealing with messy paperwork._
    >
    > _**So with this, it helps the Market Supervisor** manage vendor approvals easily and much faster, without digging through physical folders or losing records."_

---

### Step 3: Interactive Stall Mapping (`/market-supervisor/stall-mapping`)

- **SOP Addressed:** **SOP 3** (Interactive Stall Mapping & Spatial Monitoring)
- **Screen to Show:** **Stall Mapping** page showing the SVG layout.
- **What to Say:**
    > _"Now, I will show you our **Interactive Stall Map**._
    >
    > _Before, the supervisor had to walk around the market or look at spreadsheets to know which stalls were empty._
    >
    > _On this map that I am presenting, everything is color-coded in real time:_
    >
    > - **Green** means Available,
    > - **Red** means Occupied,
    > - **Orange / Yellow** means Reserved.
    >
    > _When I click any stall here, an inspection drawer opens instantly showing who is renting it, the monthly rate, and their current payment status._
    >
    > _**So with this, it helps the Market Supervisor** monitor all stall locations and occupancy easily at a single glance, without having to walk around under the heat or scan confusing spreadsheets."_

---

### Step 4: Payment Collection & Ledger (`/rcc/record-payment` & `/rcc/payments-history`)

- **SOP Addressed:** **SOP 1 & 4** (Automated Billing, Payment Tracking, & Receipts)
- **Screen to Show:** Revenue Clerk Collector (Cashier) -> Record Payment -> Official Receipt / Ledger.
- **What to Say:**
    > _"For payment monitoring, I will now switch to the Revenue Clerk (RCC)._
    >
    > _Before, cashiers used physical receipt booklets and manually calculated balances, which led to computation errors and missing records._
    >
    > _Here, I can search for the vendor or scan their QR code, enter their payment, and print an official receipt._
    >
    > _The system automatically calculates arrears and updates the vendor's digital ledger in real time._
    >
    > _**So with this, it helps the Market Supervisor and cashier** track rent collections accurately, easily see who is overdue, and eliminate manual computation mistakes."_

---

### Step 5: Dashboard & Reports (`/market-supervisor/dashboard` & `/reports`)

- **SOP Addressed:** **SOP 4** (Timely Reporting & Decision Support)
- **Screen to Show:** Supervisor / Head Admin Dashboard & Payment Reports.
- **What to Say:**
    > _"Finally, I will present the Dashboard and Reports._
    >
    > _Before, creating monthly reports for the Municipal Mayor and MEEDO heads required days of manual counting across paper logbooks._
    >
    > _Now, the dashboard shows real-time KPI metrics: total collections, stall occupancy rates, and overdue vendors._
    >
    > _I can also generate official Excel and PDF reports with just one click._
    >
    > _**So with this, it helps the Market Supervisor and MEEDO heads** make fast, data-driven decisions and submit official municipal reports in seconds without manual counting."_

---

## 4. Closing Speech

_(Turn back to panelists and conclude)_

> _"In summary: our system helps MEEDO move away from paper folders and spreadsheets, making vendor applications, stall mapping, payments, and reports faster, transparent, and easier for everyone._
>
> _Thank you very much, dear panelists. I am now ready for your questions."_

---

## 5. Panel Q&A Quick Reference

| Question                                                       | Direct Answer                                                                                                                                                                                  |
| :------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Why not just use Excel?**                                    | Excel cannot let vendors apply and submit documents online, has no interactive visual stall map, and cells or formulas can easily be accidentally overwritten or deleted.                      |
| **Why is the "My Documents" page helpful?**                    | Vendors can track their submitted documents and real-time approval status from their phone, avoiding unnecessary trips to the municipal hall.                                                  |
| **How does the map update?**                                   | It updates in real time from the database. When an application is approved or a stall is assigned, its color changes immediately to **red (occupied)** or **orange/yellow (reserved)**.        |
| **What happens if a vendor is overdue / has arrears?**         | The system automatically flags them in red on the cashier and supervisor dashboards, tracking accumulated monthly dues so MEEDO can issue notices before renewing contracts.                   |
| **What if there is a brownout or no internet at the cashier?** | Cashiers can issue standard manual LGU paper receipt booklets temporarily, then encode the exact Official Receipt (OR) numbers into the system once connection resumes, preventing duplicates. |
| **Can this be used for other municipal spaces?**               | Yes, the architecture is built to support other municipal economic enterprises under MEEDO (e.g., slaughterhouse, bus terminal, public cemetery), not just the market stalls.                  |
