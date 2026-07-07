
# View Vendor Tabs Refactoring Plan

## Overview
Extract existing tabs from `View.tsx` into separate files in `Dialogs/ViewTabs/`, and add a new `Stalls` tab to display vendor stall information.

## Current Structure Analysis

### File: `View.tsx`
- Contains 2 existing tabs: `profile` and `documents`
- Uses state: `activeTab` with values `'profile' | 'documents'`
- Tab buttons in header (lines 224-252)
- Tab content rendered conditionally (lines 258-455 for profile, 457-781 for documents)

### Existing Files (Empty)
- `Profile.tsx`
- `Document.tsx`
- `StallTabs.tsx`

## Implementation Steps

### 1. Extract Shared Components
Move shared helper components from `View.tsx` to shared location or keep in `View.tsx`:
- `StatusPill` (lines 43-79)
- `Field` (lines 81-107)
- `SectionLabel` (lines 109-118)

### 2. Create `ProfileTab.tsx`
Extract profile tab content from `View.tsx` (lines 258-455) into `Profile.tsx`:
- Accept props: `vendor`, `approvalStatus`, `setActiveTab`
- Include all profile fields, contact info, approval section

### 3. Create `DocumentTab.tsx`
Extract documents tab content from `View.tsx` (lines 457-781) into `Document.tsx`:
- Accept props: `vendor`, `approvalStatus`, `setIsProcessing`, `handleApprove`, `handleReject`, `setImageZoomOpen`, `setRejectDialogOpen`, `isProcessing`, `loiUrl`, `qr_code`, `fullName`
- Include LOI preview, review actions, QR code

### 4. Create `StallTabs.tsx`
Create new stall tab component:
- Display stall information for vendor
- Use vendor's stall data from the type definition
- Show stall number, establishment, rental status, etc.

### 5. Update `View.tsx`
- Import new tab components
- Update `activeTab` type to `'profile' | 'documents' | 'stalls'`
- Add "Stalls" button to tab navigation
- Replace inline tab content with imported components
- Pass necessary props to each tab component

## Files to Modify/Create

| File | Action |
|------|--------|
| `View.tsx` | Refactor to use tab components |
| `Dialogs/ViewTabs/Profile.tsx` | Implement profile tab |
| `Dialogs/ViewTabs/Document.tsx` | Implement documents tab |
| `Dialogs/ViewTabs/StallTabs.tsx` | Implement stalls tab |

## Dependencies
- Existing type definitions in `type.ts`
- Shared UI components from `@/components/ui/`
- Icons from `lucide-react`
