<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use App\Http\Requests\Stall\BulkAssignStallsRequest;
use App\Http\Requests\Stall\BulkUpdateStallsRequest;
use App\Http\Requests\Stall\UpdateStallRequest;
use App\Http\Resources\StallResource;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\Vendor;
use App\Services\Cache\ReferenceDataCacheService;
use App\Services\StallService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class StallMappingController extends Controller
{
    public function __construct(
        private StallService $stallService,
        private ReferenceDataCacheService $referenceCache,
    ) {}

    public function index()
    {
        $stalls = $this->referenceCache->getStallsForMapping();

        $establishments = $this->referenceCache->getEstablishments()->pluck('name');
        $sections = $this->referenceCache->getSections()
            ->map(fn ($section) => [
                'section_id' => $section->section_id,
                'section_name' => $section->section_name,
            ])
            ->values();

        return Inertia::render('Market-Supervisor/Mapping/StallMaps', [
            'stalls' => $stalls,
            'establishments' => $establishments,
            'sections' => $sections,
        ]);
    }

    public function getOccupiedStalls()
    {
        $occupiedStalls = $this->stallService->getOccupiedStalls();

        return response()->json($occupiedStalls);
    }

    /**
     * Get stall by svg_cell_id and establishment.
     */
    public function getStallBySvgCellId(string $svgCellId, Request $request)
    {
        $establishment = $request->query('establishment');
        $stall = $this->stallService->getStallBySvgCellId($svgCellId, $establishment);

        if (! $stall) {
            return response()->json(null, 404);
        }

        return response()->json(new StallResource($stall));
    }

    /**
     * Update an existing stall.
     */
    public function updateStall(UpdateStallRequest $request, Stall $stall)
    {
        try {
            $updatedStall = $this->stallService->updateStall($stall, $request->validated());
            $this->referenceCache->clearStallMapping();

            return response()->json(new StallResource($updatedStall));
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'status' => 'update_error',
            ], 422);
        }
    }

    /**
     * Bulk update multiple stalls.
     */
    public function bulkUpdateStalls(BulkUpdateStallsRequest $request)
    {
        try {
            $result = $this->stallService->bulkUpdateStalls(
                $request->validated()['stall_ids'],
                $request->validated()['updates']
            );

            $response = [
                'updated' => $result['updated'],
                'updated_count' => $result['updated_count'],
            ];

            if ($result['skipped_count'] > 0) {
                $response['skipped'] = $result['skipped'];
                $response['skipped_count'] = $result['skipped_count'];
                $response['message'] = "Updated {$result['updated_count']} stall(s). {$result['skipped_count']} stall(s) were skipped because they are not available for editing.";
            } else {
                $response['message'] = "Successfully updated {$result['updated_count']} stall(s).";
            }

            return response()->json($response);
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'status' => 'bulk_update_error',
            ], 422);
        }
    }

    /**
     * Bulk assign / create stalls from SVG floor plan cells.
     */
    public function bulkAssignStalls(BulkAssignStallsRequest $request)
    {
        \Log::info('BulkAssignStalls incoming', [
            'section_id' => $request->input('section_id'),
            'section_id_type' => gettype($request->input('section_id')),
            'establishment' => $request->input('establishment'),
        ]);

        try {
            $result = $this->stallService->bulkAssignStalls($request->validated());

            return response()->json([
                'status' => 'success',
                'message' => "Successfully assigned {$result['count']} stall(s) to the map.",
                'count' => $result['count'],
                'stalls' => StallResource::collection($result['stalls']),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'status' => 'bulk_assign_stalls_error',
            ], 422);
        }
    }

    /**
     * Get the latest payment for a vendor by user_id, optionally filtered by stall_id.
     */
    public function getVendorPayment(Request $request, string $userId)
    {
        $stallId = $request->query('stall_id');

        $vendor = Vendor::where('user_id', $userId)
            ->with([
                'rentalApplications' => fn ($q) => $q->where('application_status', 'approved')->limit(1),
                'stallRentals' => function ($q) {
                    $q->with(['latestPayment', 'rentalBills' => function ($bq) {
                        $bq->whereIn('status', ['pending', 'overdue', 'partial']);
                    }]);
                },
            ])
            ->first();

        if (! $vendor) {
            return response()->json(null);
        }

        $rentalApp = $vendor->rentalApplications->first();

        if (! $rentalApp && $vendor->stallRentals->isEmpty()) {
            return response()->json(null);
        }

        $stallRental = null;
        if ($stallId) {
            $stallRental = $vendor->stallRentals->firstWhere('stall_id', (int) $stallId);
        }
        if (! $stallRental) {
            $stallRental = $vendor->stallRentals->first();
        }

        if (! $stallRental) {
            return response()->json(null);
        }

        $payment = $stallRental->latestPayment;
        $outstandingBalance = (float) $stallRental->calculateOutstandingBalance();

        if (! $payment) {
            return response()->json([
                'id' => 0,
                'rental_id' => $stallRental->rental_id,
                'stall_id' => $stallRental->stall_id,
                'reference_number' => 'N/A',
                'vendor_id' => $vendor->vendor_id,
                'vendor' => [
                    'first_name' => $vendor->first_name,
                    'last_name' => $vendor->last_name,
                    'email' => $vendor->email,
                    'contact_number' => $vendor->contact_number,
                ],
                'description' => 'Stall rental payment',
                'amount' => $stallRental->monthly_rent ?? 0,
                'outstanding_balance' => $outstandingBalance,
                'payment_method' => null,
                'payment_type' => 'rental',
                'status' => 'pending',
                'paid_at' => null,
                'created_at' => $stallRental->created_at,
            ]);
        }

        $referenceNumber = $payment->reference_number
            ?? $payment->or_number
            ?? $payment->payment_tracking_number
            ?? 'N/A';

        $amount = (float) ($payment->amount ?? $payment->amount_paid ?? $payment->amount_due ?? 0);
        $status = is_object($payment->status) ? $payment->status->value : ($payment->status ?? $payment->payment_status ?? 'pending');

        return response()->json([
            'id' => $payment->payment_id,
            'rental_id' => $stallRental->rental_id,
            'stall_id' => $stallRental->stall_id,
            'reference_number' => $referenceNumber,
            'vendor_id' => $vendor->vendor_id,
            'vendor' => [
                'first_name' => $vendor->first_name,
                'last_name' => $vendor->last_name,
                'email' => $vendor->email,
                'contact_number' => $vendor->contact_number,
            ],
            'description' => $payment->notes ?? 'Stall rental payment',
            'amount' => $amount,
            'outstanding_balance' => $outstandingBalance,
            'payment_method' => $payment->payment_method,
            'payment_type' => 'rental',
            'status' => $status,
            'paid_at' => $payment->payment_date,
            'created_at' => $payment->created_at,
        ]);
    }

    /**
     * Get default section ID for establishment.
     */
    private function getDefaultSectionId(string $establishment): ?int
    {
        $sectionMap = [
            'public_market' => 1,    // Meat Section
            'public_gymnasium' => 4, // Gymnasium
            'bus_terminal' => null,  // No section for Bus Terminal
            'lambago_cafe' => null,  // No section for Lambago Cafe
            'memory_square' => null, // No section for Memory Square
        ];

        return $sectionMap[$establishment] ?? null;
    }

    /**
     * Format stall data for API responses.
     *
     * @return array<string, mixed>
     */
    private function formatStallData(Stall $stall): array
    {
        // Load relationships to avoid N+1 queries
        $stall->load(['rentalApplications.vendor', 'establishment']);

        // Get vendor info if stall is occupied
        $vendor = null;
        $vendorUserId = null;

        if ($stall->status === 'occupied' || $stall->status === 'reserved') {
            $rentalApplication = $stall->rentalApplications->first(function ($app) {
                return $app->application_status === 'approved';
            });
            if ($rentalApplication && $rentalApplication->vendor) {
                $vendor = $this->formatVendorData($rentalApplication->vendor);
                $vendorUserId = $rentalApplication->vendor->user_id;
            }
        }

        return [
            'id' => $stall->stall_id,
            'stall_number' => $stall->stall_number,
            'title' => $stall->title,
            'status' => $stall->status,
            'vendor' => $vendor,
            'vendor_user_id' => $vendorUserId,
            'rental_rate' => $stall->rental_rate,
            'establishment' => $stall->establishment?->name,
            'svg_cell_id' => $stall->svg_cell_id,
            'section_id' => $stall->section_id,
        ];
    }

    /**
     * Check stall availability in real-time.
     */
    public function checkStallAvailability($stallId)
    {
        try {
            $stall = Stall::find($stallId);

            if (! $stall) {
                return response()->json([
                    'success' => false,
                    'message' => 'Stall not found',
                    'available' => false,
                ], 404);
            }

            // Double-check availability with database lock inside transaction
            $stall = DB::transaction(function () use ($stallId) {
                return Stall::with('establishment')->lockForUpdate()->find($stallId);
            });

            $isAvailable = $stall->status === 'available';

            return response()->json([
                'success' => true,
                'available' => $isAvailable,
                'status' => $stall->status,
                'stall_number' => $stall->stall_number,
                'rental_rate' => $stall->rental_rate,
                'establishment' => $stall->establishment?->name,
                'message' => $isAvailable
                    ? 'Stall is available for renting'
                    : 'This stall is not available for renting. Status: '.$stall->status,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error checking stall availability',
                'available' => false,
            ], 500);
        }
    }

    /**
     * Format vendor data for API responses.
     *
     * @return array<string, mixed>
     */
    private function formatVendorData(Vendor $vendor): array
    {
        // Get rental information for this vendor
        $stallRental = StallRental::where('vendor_id', $vendor->vendor_id)
            ->where('rental_status', 'active')
            ->first();

        return [
            'name' => $vendor->first_name.' '.$vendor->last_name,
            'first_name' => $vendor->first_name,
            'last_name' => $vendor->last_name,
            'business_name' => $vendor->business_name ?? 'N/A',
            'contact' => $vendor->contact_number ?? 'N/A',
            'email' => $vendor->email ?? 'N/A',
            'address' => $vendor->address ?? 'N/A',
            'account_status' => $vendor->account_status ?? 'active',
            'approval_status' => $vendor->approval_status ?? 'pending',
            'qr_code' => $vendor->qr_code,
            'rental_start_date' => $stallRental?->start_date?->format('Y-m-d'),
            'rental_end_date' => $stallRental?->end_date?->format('Y-m-d'),
            'monthly_rent' => $stallRental?->monthly_rent ?? 0,
        ];
    }
}
