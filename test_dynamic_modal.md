# Dynamic Stall Modal Test Plan

## Test Cases

### 1. Available Stall Modal

1. Click on an available stall (green)
2. **Expected**:
    - Modal shows "Available" status with green indicator
    - Shows "No vendor is currently renting this stall" message
    - Shows "Edit Stall" button
    - No vendor information displayed

### 2. Occupied Stall Modal

1. Click on an occupied stall (red)
2. **Expected**:
    - Modal shows "Occupied" status with red indicator
    - Shows complete vendor information:
        - Vendor name
        - Business name (if available)
        - Contact number
        - Email
        - Rental start/end dates (if available)
    - Shows "View Vendor" and "Payment" buttons
    - Shows "Edit Stall" button

### 3. Edit Mode Transition

1. Click on any stall
2. Click "Edit Stall" button
3. **Expected**:
    - Modal switches to edit form
    - Form is pre-filled with current stall data
    - Can edit stall information

### 4. Save and Refresh

1. Edit a stall and save changes
2. Click the same stall again
3. **Expected**:
    - Modal reflects updated status
    - If status changed to occupied, shows vendor info
    - If status changed to available, shows available message

### 5. API Response Validation

Check browser network tab for `/api/stalls/by-svg-cell/{id}` calls:

- **Available stall**: Returns `vendor: null`
- **Occupied stall**: Returns `vendor` object with complete details including:
    ```json
    {
        "vendor": {
            "name": "Juan Dela Cruz",
            "first_name": "Juan",
            "last_name": "Dela Cruz",
            "business_name": "JD Store",
            "contact": "09123456789",
            "email": "juan@example.com",
            "address": "Sample Address",
            "rental_start_date": "2024-01-01",
            "rental_end_date": "2024-12-31",
            "monthly_rent": 5000
        }
    }
    ```

## Visual Indicators

- **Green**: Available stalls
- **Red**: Occupied stalls
- **Amber**: Reserved stalls
- **Gray**: Maintenance stalls

## Smooth Transitions

- Modal should fade in smoothly (0.3s animation)
- Status indicators should have color transitions
- No jarring UI changes when switching between stalls
