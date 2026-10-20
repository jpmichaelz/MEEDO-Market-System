<?php

namespace App\Services\Help;

use App\Enums\UserRole;

class HelpContentService
{
    /**
     * @return array{
     *     role: string,
     *     role_label: string,
     *     title: string,
     *     subtitle: string,
     *     overview: string,
     *     steps: list<array{title: string, body: string}>,
     *     reminders: list<string>,
     *     statuses: list<array{label: string, meaning: string, group: string}>,
     *     faqs: list<array{question: string, answer: string}>,
     *     quick_links: list<array{label: string, href: string, description: string}>
     * }
     */
    public function forRole(UserRole|string $role): array
    {
        $role = $role instanceof UserRole ? $role : UserRole::from($role);

        return match ($role) {
            UserRole::VENDOR => $this->vendor(),
            UserRole::SUPERVISOR => $this->marketSupervisor(),
            UserRole::REVENUE_CLERK_COLLECTOR => $this->revenueClerk(),
            UserRole::HEAD => $this->head(),
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function vendor(): array
    {
        return [
            'role' => UserRole::VENDOR->value,
            'role_label' => 'Vendor',
            'title' => 'Help & Support',
            'subtitle' => 'Your guide to applying for a stall, tracking bills, and paying rent.',
            'overview' => 'As a vendor, your main path is: submit a Letter of Intent → wait for approval → apply for a stall → use My Stall & QR → pay rent at the Revenue Clerk office.',
            'steps' => [
                [
                    'title' => '1. Submit your Letter of Intent (LOI)',
                    'body' => 'Go to Letter of Intent and upload your signed LOI (JPG or PNG only, maximum 5MB). You can also generate an official digital LOI file from the page. Until this is approved, your account stays pending and you cannot rent a stall.',
                ],
                [
                    'title' => '2. Wait for Market Supervisor approval',
                    'body' => 'Check your dashboard and the notification bell. If rejected, open Letter of Intent again — you can re-upload a new file after rejection or cancellation.',
                ],
                [
                    'title' => '3. Apply for a stall',
                    'body' => 'Open Rental Application from your dashboard (Apply for Stall). Complete the 3-step wizard: 1. Your details → 2. Select an available stall on the map → 3. Review and submit. The stall becomes reserved while your application is pending review.',
                ],
                [
                    'title' => '4. After approval — ₱5,000 security deposit & first bill',
                    'body' => 'When your application is approved, a standard ₱5,000 security deposit is required within 30 days before taking full occupancy of the stall. Once the deposit is paid at the Revenue Clerk Collector office, your stall is officially active under My Stall and your first rent bill is issued.',
                ],
                [
                    'title' => '5. Track bills and payments',
                    'body' => 'Use your dashboard balance/overdue cards or Payment History. You cannot record payments yourself — pay in person (Cash or GCash) through the Revenue Clerk.',
                ],
            ],
            'reminders' => [
                'You must be LOI-approved before applying for a stall.',
                'LOI upload files must strictly be in JPG or PNG format only (max 5MB).',
                'The stall rental application wizard consists of 3 steps.',
                'A statutory ₱5,000 security deposit is required upon approval before stall handover.',
                'Only available (green) stalls can be selected on the map.',
                'Payments are recorded by the Revenue Clerk — not online in this system.',
                'Watch the notification bell for approval or rejection updates.',
            ],
            'statuses' => [
                ['group' => 'Your account', 'label' => 'Pending', 'meaning' => 'LOI not yet approved — submit or wait for review.'],
                ['group' => 'Your account', 'label' => 'Approved', 'meaning' => 'You can apply for a stall.'],
                ['group' => 'Your account', 'label' => 'Rejected', 'meaning' => 'Re-upload a new LOI and wait for review again.'],
                ['group' => 'Stall (map)', 'label' => 'Available', 'meaning' => 'Open for application.'],
                ['group' => 'Stall (map)', 'label' => 'Reserved', 'meaning' => 'Someone already applied — not selectable.'],
                ['group' => 'Stall (map)', 'label' => 'Occupied', 'meaning' => 'Already rented.'],
                ['group' => 'Bills', 'label' => 'Pending / Partial / Overdue / Paid', 'meaning' => 'What you still owe for the billing month.'],
            ],
            'faqs' => [
                [
                    'question' => 'Why can’t I apply for a stall yet?',
                    'answer' => 'Your vendor approval must be Approved first. Submit your Letter of Intent and wait for the Market Supervisor to approve it. Your dashboard shows an “Account Pending Approval” alert when you still need to do this.',
                ],
                [
                    'question' => 'My LOI was rejected. What do I do?',
                    'answer' => 'Open Letter of Intent and submit a new file. Rejection removes the old LOI so you can upload again. Fix whatever the supervisor noted in the rejection reason.',
                ],
                [
                    'question' => 'How do I pay my rent?',
                    'answer' => 'Go to the Revenue Clerk Collector office with your amount due. Bring or show your vendor QR code from My Stall so they can find your account quickly. Payment methods: Cash, GCash, Bank Transfer, or Check.',
                ],
                [
                    'question' => 'How much is the required security deposit?',
                    'answer' => 'Approved vendors must pay a standard ₱5,000 security deposit at the Revenue Clerk Collector office within 30 days of application approval. This deposit is held as an accountable bond and protects your lease agreement before you occupy the stall.',
                ],
                [
                    'question' => 'Why do I already have a bill right after approval?',
                    'answer' => 'When your rental application is approved, the system creates your first monthly bill immediately. Check Payment History or your dashboard balance for the amount.',
                ],
                [
                    'question' => 'Can I renew or transfer my stall online?',
                    'answer' => 'Not in this system yet. Talk to the Market Supervisor office for renewals or transfers.',
                ],
                [
                    'question' => 'I didn’t get an email or SMS. Is that normal?',
                    'answer' => 'Yes. MEEDO sends updates through the in-app notification bell and your dashboard. Check Notifications regularly.',
                ],
            ],
            'quick_links' => [
                ['label' => 'Dashboard', 'href' => '/vendor/dashboard', 'description' => 'Status alerts and quick actions'],
                ['label' => 'Letter of Intent', 'href' => '/vendor/LetterOfIntent/letter-of-intent', 'description' => 'Upload or re-submit your LOI'],
                ['label' => 'Rental Application', 'href' => '/vendor/rental-application', 'description' => 'Apply for an available stall'],
                ['label' => 'My Stall', 'href' => '/vendor/mystall', 'description' => 'Assigned stall and QR code'],
                ['label' => 'Payment History', 'href' => '/vendor/payment-history', 'description' => 'Bills and recorded payments'],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function marketSupervisor(): array
    {
        return [
            'role' => UserRole::SUPERVISOR->value,
            'role_label' => 'Market Supervisor',
            'title' => 'Help & Support',
            'subtitle' => 'How to verify vendors, process applications, manage the stall map, and run reports.',
            'overview' => 'You handle two separate approvals: (1) vendor LOI / account approval, then (2) stall rental applications. You also maintain the SVG stall map and can import walk-in vendors. You view payment history and reports — you do not record payments (that is the Revenue Clerk).',
            'steps' => [
                [
                    'title' => '1. Approve or reject vendor LOI',
                    'body' => 'Open Manage Vendors when a new vendor appears (or from a New Vendor notification). Review Documents / LOI, then Approve or Reject with a reason. Rejecting deletes the LOI so the vendor can re-upload.',
                ],
                [
                    'title' => '2. Review rental applications',
                    'body' => 'Under Rental Applications, open a pending application. Approve only if the stall is free. Approval creates an active tenancy, marks the stall occupied, and generates the vendor’s first bill. If the stall is already occupied, approval is blocked.',
                ],
                [
                    'title' => '3. Manage stalls on the map',
                    'body' => 'Maps → pick an establishment → click a stall. Create, edit rate/status, or use bulk edit. Statuses: Available, Reserved (pending application), Occupied (active rental), Maintenance.',
                ],
                [
                    'title' => '4. Walk-in vendor import',
                    'body' => 'From Manage Vendors, export the Excel/CSV template, fill rows, Import to validate, then Confirm. Walk-ins are created as approved and can skip LOI. Review failed rows in the result dialog before confirming.',
                ],
                [
                    'title' => '5. Reports & Payment Ledgers',
                    'body' => 'Reports & Analytics provides the Analytics & Performance tab and Reports Generator tab (filters, charts, export/print). Payment Ledgers shows live vendor accounts and stall lease ledgers — recording collections is performed by the Revenue Clerk Collector.',
                ],
            ],
            'reminders' => [
                'LOI approval ≠ stall rental approval — they are two steps.',
                'Cannot approve an application if the stall is occupied or has another active rental.',
                'Only Available stalls can normally be edited/deleted on the map.',
                'Walk-in import is validate → confirm (two steps). Check failed rows.',
                'You do not record rent payments — send vendors to the Revenue Clerk.',
            ],
            'statuses' => [
                ['group' => 'Vendor', 'label' => 'Pending / Approved / Rejected', 'meaning' => 'LOI / account verification state.'],
                ['group' => 'Application', 'label' => 'Pending', 'meaning' => 'Waiting for your review; stall is reserved.'],
                ['group' => 'Application', 'label' => 'Approved / Rejected', 'meaning' => 'Tenancy created, or application declined.'],
                ['group' => 'Stall', 'label' => 'Available', 'meaning' => 'Open for applications / editable.'],
                ['group' => 'Stall', 'label' => 'Reserved', 'meaning' => 'Application in progress.'],
                ['group' => 'Stall', 'label' => 'Occupied', 'meaning' => 'Active rental — blocks new approval.'],
                ['group' => 'Stall', 'label' => 'Maintenance', 'meaning' => 'Not available for rent.'],
            ],
            'faqs' => [
                [
                    'question' => 'Why can’t I approve this rental application?',
                    'answer' => 'The stall is marked occupied or another vendor already has an active rental on it. Free the stall first (resolve the existing rental / status) before approving.',
                ],
                [
                    'question' => 'What’s the difference between approving a vendor and approving an application?',
                    'answer' => 'Approving a vendor (LOI) lets them apply for stalls. Approving a rental application assigns the stall, creates the tenancy, and creates the first bill.',
                ],
                [
                    'question' => 'Walk-in import failed some rows. What now?',
                    'answer' => 'Open the import result dialog’s Failed tab, fix the listed issues (duplicates, invalid stall, missing fields), then import again. Only confirm when successful rows look correct.',
                ],
                [
                    'question' => 'Can I record a vendor’s payment?',
                    'answer' => 'No. Use Payments History or Reports to view collections. Recording is done under the Revenue Clerk Collector role (Payment Transaction / QR scan).',
                ],
                [
                    'question' => 'What happens if I reject an already-approved application?',
                    'answer' => 'The related rental can be terminated, unpaid bills removed, and the stall returned to available (if no other active rental). Use carefully.',
                ],
            ],
            'quick_links' => [
                ['label' => 'Manage Vendors', 'href' => '/market-supervisor/manage-vendors', 'description' => 'LOI approve/reject and walk-in import'],
                ['label' => 'Rental Applications', 'href' => '/market-supervisor/rental-applications', 'description' => 'Approve or reject stall applications'],
                ['label' => 'Stall Maps', 'href' => '/market-supervisor/stall-mapping', 'description' => 'SVG map, rates, and statuses'],
                ['label' => 'Reports & Analytics', 'href' => '/market-supervisor/payment-reports', 'description' => 'Analytics & Performance and Reports Generator'],
                ['label' => 'Payment Ledgers', 'href' => '/market-supervisor/manage-payments', 'description' => 'Read-only vendor payment ledgers'],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function revenueClerk(): array
    {
        return [
            'role' => UserRole::REVENUE_CLERK_COLLECTOR->value,
            'role_label' => 'Revenue Clerk Collector',
            'title' => 'Help & Support',
            'subtitle' => 'How to find dues, scan vendor QR codes, and record rent payments correctly.',
            'overview' => 'You collect and record stall rent. Vendors do not pay inside the app — they pay at your office. Use Payment Transaction (list or QR scan), then Payments History to review past collections.',
            'steps' => [
                [
                    'title' => '1. Find who needs to pay',
                    'body' => 'Open Payment Transaction. Filter by search or status (unpaid, partial, overdue, paid). Your dashboard also lists pending collections.',
                ],
                [
                    'title' => '2. Or scan the vendor QR',
                    'body' => 'Use Scan Vendor QR on Payment Transaction. The QR identifies the vendor so you open the correct dues without searching manually.',
                ],
                [
                    'title' => '3. Record the payment',
                    'body' => 'Enter the amount received. The transaction amount is strictly capped at the outstanding balance owed or the maximum single transaction limit (₱100,000.00). Select payment method (Cash or GCash), confirm the date, and issue the official receipt.',
                ],
                [
                    'title' => '4. Partial payments & surplus',
                    'body' => 'If the vendor pays less than due, the bill stays Partial with a remaining balance. If they overpay relative to one bill, surplus can roll to the next outstanding bill.',
                ],
                [
                    'title' => '5. Review history & voiding errors',
                    'body' => 'Payments can be voided from Payments History (open the vendor\'s dedicated stall ledger and click Void on the receipt row) or from Payment Transaction (under the receipt actions). Voiding requires a mandatory justification reason and immediately reverses the balance.',
                ],
            ],
            'reminders' => [
                'Always confirm the correct vendor before posting (name + QR).',
                'Amount is capped by the remaining balance or maximum single transaction limit (₱100,000.00).',
                'Partial is normal — remaining balance stays collectible.',
                'You record payments and manage voids; Market Supervisor only views history/reports.',
                'Vendors see their balance on their own dashboard after you record.',
                'Privileges: RCC cannot approve rental applications, configure stalls, or modify system user accounts.',
            ],
            'statuses' => [
                ['group' => 'Bill / due', 'label' => 'Pending', 'meaning' => 'Not yet paid for the billing month.'],
                ['group' => 'Bill / due', 'label' => 'Partial', 'meaning' => 'Some amount paid; balance remains.'],
                ['group' => 'Bill / due', 'label' => 'Overdue', 'meaning' => 'Past due date and still unpaid/partial.'],
                ['group' => 'Bill / due', 'label' => 'Paid', 'meaning' => 'Fully settled for that bill.'],
                ['group' => 'Payment', 'label' => 'Voided', 'meaning' => 'Reversed payment with recorded reason; balance is restored.'],
            ],
            'faqs' => [
                [
                    'question' => 'The QR scanner isn’t working. What can I do?',
                    'answer' => 'Allow camera permission in the browser, ensure good lighting, and hold the vendor’s QR steady. You can always search/select the vendor from the Payment Transaction list instead.',
                ],
                [
                    'question' => 'Can I accept a partial payment?',
                    'answer' => 'Yes. Enter the amount received. The bill becomes Partial and the remaining balance stays on the account for the next collection.',
                ],
                [
                    'question' => 'Where are payment voids performed and is there a limit?',
                    'answer' => 'You can void an erroneous payment directly in Payments History by opening the vendor’s stall ledger and clicking Void on the receipt record, or from Payment Transaction. A mandatory audit reason must be entered. The receipt is stamped VOIDED, and the allocated amount is immediately restored to the vendor\'s balance. Transaction collections are capped at the remaining balance or maximum single limit of ₱100,000.00.',
                ],
                [
                    'question' => 'What payment methods are allowed?',
                    'answer' => 'Cash and GCash. For GCash, record the reference number in the reference/notes field.',
                ],
                [
                    'question' => 'What privileges does the Revenue Clerk Collector have?',
                    'answer' => 'The RCC role is authorized to look up vendor dues, scan vendor QR codes, collect and record cash/GCash rent payments, issue receipts, and void erroneous transactions. RCC does not have permission to approve applications, alter stall rates, or access system activity logs and user management.',
                ],
                [
                    'question' => 'Where do vendors see that they paid?',
                    'answer' => 'On their Vendor dashboard balance and Payment History after you successfully record the payment.',
                ],
            ],
            'quick_links' => [
                ['label' => 'Dashboard', 'href' => '/rcc/dashboard', 'description' => 'Revenue metrics and pending collection'],
                ['label' => 'Payment Transaction', 'href' => '/rcc/payment-transaction', 'description' => 'Record dues, void transactions, and open QR scan'],
                ['label' => 'Scan Vendor QR', 'href' => '/rcc/payment-transaction/scan-qr', 'description' => 'Look up vendor by QR code'],
                ['label' => 'Payments History', 'href' => '/rcc/payments-history', 'description' => 'Past recorded payments and receipts'],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function head(): array
    {
        return [
            'role' => UserRole::HEAD->value,
            'role_label' => 'Head',
            'title' => 'Help & Support',
            'subtitle' => 'How to manage users, review market activity, and understand staff responsibilities.',
            'overview' => 'As Head, you create and manage staff accounts (Market Supervisors and Revenue Clerk Collectors), oversee vendors in Manage Users, and review dashboards, reports, and activity logs. Day-to-day stall approvals and payment recording are done by Supervisor and RCC roles.',
            'steps' => [
                [
                    'title' => '1. Create staff accounts',
                    'body' => 'Manage Users → create a Market Supervisor or Revenue Clerk Collector. Vendors usually self-register from the public site; you can still view them under the Vendors filter.',
                ],
                [
                    'title' => '2. Know who does what',
                    'body' => 'Market Supervisor: LOI, rental applications, stall map, walk-in import, reports. Revenue Clerk: record rent payments (list or QR). Vendor: LOI, apply, view bills. You: users, oversight, logs.',
                ],
                [
                    'title' => '3. Review dashboard & reports',
                    'body' => 'Dashboard shows high-level vendor/stall/occupancy figures. Reports & Analytics supports period views and export/print for management review.',
                ],
                [
                    'title' => '4. Activity logs',
                    'body' => 'Archive/Logs (Activity Logs) shows system actions. You can view all roles’ activity, export, and clear logs when needed. Other roles only see limited logs.',
                ],
                [
                    'title' => '5. Backups (system)',
                    'body' => 'Database backups run automatically on a schedule (Spatie backup). There is no day-to-day “restore” button in the UI — treat backup issues as a technical/ops task.',
                ],
            ],
            'reminders' => [
                'Deleting users is permanent — confirm carefully.',
                'Do not expect Supervisors or RCC to create each other’s accounts — that is your job.',
                'Payment recording is RCC-only; stall approvals are Supervisor-only.',
                'Activity log clear/export is Head-privileged for clear; export may also be available to Supervisor.',
                'If staff forget a workflow, point them to Help & Support under their own login — each role sees its own guide.',
            ],
            'statuses' => [
                ['group' => 'Roles', 'label' => 'Head', 'meaning' => 'User management and system oversight.'],
                ['group' => 'Roles', 'label' => 'Market Supervisor', 'meaning' => 'Vendors, applications, maps, reports.'],
                ['group' => 'Roles', 'label' => 'Revenue Clerk Collector', 'meaning' => 'Records rent payments.'],
                ['group' => 'Roles', 'label' => 'Vendor', 'meaning' => 'Applies for stalls and tracks bills.'],
                ['group' => 'Vendor account', 'label' => 'Active / Inactive / Suspended', 'meaning' => 'Whether the vendor account can operate normally.'],
                ['group' => 'Vendor approval', 'label' => 'Pending / Approved / Rejected', 'meaning' => 'LOI verification state before renting.'],
            ],
            'faqs' => [
                [
                    'question' => 'How do I add a Market Supervisor or Revenue Clerk?',
                    'answer' => 'Go to Manage Users, choose the role filter or create user, and set the role to Market Supervisor or Revenue Clerk Collector. Share their username/password securely so they can log in.',
                ],
                [
                    'question' => 'Can vendors be created by Head?',
                    'answer' => 'Vendors normally register themselves. You can still manage/view them under Manage Users → Vendors. Walk-in vendors are imported by the Market Supervisor.',
                ],
                [
                    'question' => 'Who should staff ask when a stall won’t approve?',
                    'answer' => 'That is a Market Supervisor workflow. Usually the stall is occupied or already has an active rental — they should check Maps and Rental Applications.',
                ],
                [
                    'question' => 'Who records cash/GCash rent payments?',
                    'answer' => 'Only the Revenue Clerk Collector via Payment Transaction (or QR scan). Supervisors and Head view reports/history.',
                ],
                [
                    'question' => 'Where are activity logs?',
                    'answer' => 'Open Archive/Logs in the sidebar (Activity Logs page). Filter by action, user, or date; export if needed.',
                ],
            ],
            'quick_links' => [
                ['label' => 'Dashboard', 'href' => '/head/dashboard', 'description' => 'Market overview metrics'],
                ['label' => 'Manage Users', 'href' => '/head/manage-users', 'description' => 'Create and manage accounts'],
                ['label' => 'Reports & Analytics', 'href' => '/head/reports', 'description' => 'Management reports'],
                ['label' => 'Activity Logs', 'href' => '/activity-logs', 'description' => 'System activity and audit trail'],
            ],
        ];
    }
}
