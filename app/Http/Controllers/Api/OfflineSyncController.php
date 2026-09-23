<?php

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Offline\BatchSyncRequest;
use App\Models\LetterOfIntent;
use App\Models\RentalApplication;
use App\Models\Stall;
use App\Models\StallMaintenanceTicket;
use App\Models\StallRental;
use App\Services\OfficialReceiptService;
use App\Services\OfflineSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OfflineSyncController extends Controller
{
    public function __construct(
        protected OfflineSyncService $syncService
    ) {}

    /**
     * Synchronize a batch of offline-queued operations.
     */
    public function syncBatch(BatchSyncRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        $result = $this->syncService->processBatch($validated['items'], $user);

        return response()->json($result, $result['success'] ? 200 : 207);
    }

    /**
     * Download pre-cached masterlist data for offline lookups.
     */
    public function getMasterlist(Request $request): JsonResponse
    {
        $user = $request->user();
        $role = $user->role;
        $roleValue = $role instanceof UserRole ? $role->value : (string) $role;

        $data = [
            'timestamp' => now()->toISOString(),
            'role' => $roleValue,
        ];

        if (in_array($roleValue, ['revenue_clerk_collector', 'rcc', 'head', 'admin'])) {
            // Fetch active rentals with calculated balances for RCC
            $rentals = StallRental::with(['vendor.user', 'stall.establishment', 'stall.section'])
                ->where('rental_status', 'active')
                ->get()
                ->map(function (StallRental $rental) {
                    $outstandingBills = $rental->getOutstandingBills();
                    $totalDue = $outstandingBills->sum(fn ($b) => $b->calculateRemainingBalance());

                    return [
                        'rental_id' => $rental->rental_id,
                        'vendor_id' => $rental->vendor_id,
                        'vendor_name' => $rental->vendor?->full_name ?? 'Unknown Vendor',
                        'vendor_contact' => $rental->vendor?->user?->contact_number,
                        'stall_id' => $rental->stall_id,
                        'stall_number' => $rental->stall?->stall_number ?? 'N/A',
                        'section_name' => $rental->stall?->section?->section_name ?? 'N/A',
                        'establishment_name' => $rental->stall?->establishment?->name ?? 'N/A',
                        'monthly_rent' => (float) $rental->monthly_rent,
                        'total_due' => (float) $totalDue,
                        'unpaid_bills_count' => $outstandingBills->count(),
                        'payment_status' => $rental->payment_status,
                    ];
                });

            $data['rcc_roster'] = $rentals;
            $data['next_or_number'] = OfficialReceiptService::getNextOrNumber();
        }

        if (in_array($role, ['market_supervisor', 'supervisor', 'head', 'admin'])) {
            // Fetch stalls and tenant directory for Supervisor
            $stalls = Stall::with(['section', 'establishment', 'activeRental.vendor'])
                ->get()
                ->map(function (Stall $stall) {
                    $activeRental = $stall->activeRental;

                    return [
                        'stall_id' => $stall->stall_id,
                        'stall_number' => $stall->stall_number,
                        'title' => $stall->title,
                        'status' => $stall->status,
                        'section_id' => $stall->section_id,
                        'section_name' => $stall->section?->section_name,
                        'establishment_name' => $stall->establishment?->name,
                        'current_vendor' => $activeRental?->vendor?->full_name,
                        'rental_id' => $activeRental?->rental_id,
                        'rental_status' => $activeRental?->rental_status,
                    ];
                });

            // Pending LOIs
            $pendingLois = LetterOfIntent::with('vendor')
                ->where('approval_status', 'pending')
                ->get()
                ->map(function (LetterOfIntent $loi) {
                    return [
                        'loi_id' => $loi->loi_id,
                        'vendor_id' => $loi->vendor_id,
                        'vendor_name' => $loi->vendor?->full_name,
                        'business_name' => $loi->vendor?->business_name,
                        'created_at' => $loi->created_at->toISOString(),
                    ];
                });

            // Pending Applications
            $pendingApplications = RentalApplication::with(['vendor', 'stall.section'])
                ->whereIn('application_status', ['pending', 'under_review'])
                ->get()
                ->map(function (RentalApplication $app) {
                    return [
                        'application_id' => $app->application_id,
                        'vendor_id' => $app->vendor_id,
                        'vendor_name' => $app->vendor?->full_name,
                        'stall_id' => $app->stall_id,
                        'stall_number' => $app->stall?->stall_number,
                        'application_status' => $app->application_status,
                        'created_at' => $app->created_at->toISOString(),
                    ];
                });

            // Open Maintenance Tickets
            $openTickets = StallMaintenanceTicket::with(['stall', 'vendor'])
                ->whereIn('status', ['pending', 'in_progress'])
                ->get()
                ->map(function (StallMaintenanceTicket $t) {
                    return [
                        'ticket_id' => $t->ticket_id,
                        'ticket_number' => $t->ticket_number,
                        'stall_number' => $t->stall?->stall_number,
                        'vendor_name' => $t->vendor?->full_name,
                        'issue_type' => $t->issue_type,
                        'urgency' => $t->urgency,
                        'status' => $t->status,
                        'description' => $t->description,
                        'created_at' => $t->created_at->toISOString(),
                    ];
                });

            $data['stalls_directory'] = $stalls;
            $data['pending_lois'] = $pendingLois;
            $data['pending_applications'] = $pendingApplications;
            $data['open_tickets'] = $openTickets;
        }

        return response()->json($data);
    }
}
