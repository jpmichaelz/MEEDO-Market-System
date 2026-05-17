# Walk-in Feature Plan (Backup Plan for No Internet or Blackouts)

This document explains the **Export-Edit-Import** workflow. It allows supervisors to keep working during a blackout and sync their work later using either **Excel** or **CSV** files.

**Why use these files?**: During a blackout, the website is down. Supervisors use a file as an **"Offline Logbook"**. They fill it out while offline and upload it when the power returns.

---

## **The Workflow: How it works**

1. **Export (Before Blackout)**: The supervisor downloads the "Latest Market State". They can choose to download an **Excel** file (recommended) or a **CSV** file.
2. **Edit (During Blackout)**: When a new vendor walks in, the supervisor finds an empty stall in the file and types in the new vendor's details.
3. **Import (After Blackout)**: Once the internet is back, the supervisor uploads the file (**Excel or CSV**). The system reads the new data and saves it to the database.

---

## **7-Day Step-by-Step Plan**

### **Day 1: Multi-Format Support (Excel & CSV)**

- **Goal**: Set up the system to handle both Excel and CSV files.
- **Why we support both**:
    - **Excel (.xlsx)**: Best for supervisors because it includes **dropdown menus** and **locked columns** to prevent mistakes.
    - **CSV (.csv)**: A simple, lightweight backup that works on any device, even old ones.
- **Tech Task**: Install and configure the `maatwebsite/excel` tool, which handles both formats easily.

### **Day 2: The "Smart Check" System**

- **Goal**: Make sure the uploaded file (Excel or CSV) is correct.
- **What it checks**:
    - **Double-Booking**: Checks if a stall in the file was already taken by someone else online.
    - **Data Cleanup**: Automatically fixes small mistakes (like extra spaces in names or wrong phone number formats).
- **Feedback**: Show a clear list of rows that have problems so they can be fixed.

### **Day 3: Safe Saving (The "All-or-Nothing" Rule)**

- **Goal**: Move the data from the file into the system safely.
- **How it works**:
    - **Automatic Accounts**: Creates User accounts and Vendor profiles for every new person.
    - **Safety Lock**: If the file has a major error, the system stops the whole upload to prevent messy data.

### **Day 4: The Sync Dashboard**

- **Goal**: Build the page where supervisors export and import files.
- **Features**:
    - **Download Buttons**: Separate buttons for "Download Excel" and "Download CSV".
    - **Flexible Upload**: A box that accepts both `.xlsx` and `.csv` files.
    - **Sync History**: Shows who uploaded what and which format they used.

### **Day 5: The "Conflict Solver" Tool**

- **Goal**: A simple way to handle overlapping data.
- **The Screen**:
    - If a stall in the file conflicts with the database, a screen pops up.
    - **Choices**: "Use my file info" or "Keep System info".

### **Day 6: Format Stress Testing**

- **Goal**: Ensure both Excel and CSV work perfectly.
- **Tasks**:
    - Test a 500-row Excel file and a 500-row CSV file.
    - Check "CSV quirks": Make sure names with commas or symbols don't break the CSV import.
    - Ensure dates look the same in both formats.

### **Day 7: User Guide & Final Test**

- **Goal**: Make sure supervisors know how to use both formats.
- **Tasks**:
    - **The "Blackout Guide"**: Explains when to use Excel (easier) and when to use CSV (faster).
    - **Simulated Test**: We simulate a blackout, use both formats, and sync them back to prove they both work.

---

## **Technical Details (For Developers)**

### **Format Handling**

- The system uses the same logic for both Excel and CSV to ensure the data is saved the same way.
- **Excel**: Uses `Excel::import()` with the `Xlsx` reader.
- **CSV**: Uses `Excel::import()` with the `Csv` reader.

### **Safety Rules**

1. **Email ID**: Used to identify vendors in both formats.
2. **Rollback**: Every import (Excel or CSV) happens inside a "Transaction." If one part fails, everything is undone automatically.
