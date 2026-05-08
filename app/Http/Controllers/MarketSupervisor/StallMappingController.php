<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Stall;
use App\Models\Vendor;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StallMappingController extends Controller
{
    public function index()
    {
        // Get all stalls that have an svg_cell_id assigned
        $allStalls = Stall::whereNotNull('svg_cell_id')->get();
        
        // Get stalls with relationships in separate optimized queries
        $occupiedStalls = Stall::whereNotNull('svg_cell_id')
            ->whereIn('status', ['occupied', 'reserved'])
            ->with(['rentalApplications.vendor'])
            ->get()
            ->keyBy('stall_id');
        
        // Merge data efficiently without N+1 queries
        $formattedStalls = $allStalls->map(function ($stall) use ($occupiedStalls) {
            if ($stall->status === 'occupied' || $stall->status === 'reserved') {
                $stallWithRelations = $occupiedStalls->get($stall->stall_id);
                if ($stallWithRelations) {
                    $stall->setRelation('rentalApplications', $stallWithRelations->rentalApplications);
                }
            }
            return $this->formatStallData($stall);
        });

        // Get all establishments for the filter
        $establishments = Establishment::all()->pluck('name');

        return Inertia::render('Market-Supervisor/Mapping/StallMaps', [
            'stalls' => $formattedStalls,
            'establishments' => $establishments,
        ]);
    }

    public function getOccupiedStalls()
    {
        $occupiedStalls = Stall::whereNotNull('svg_cell_id')
            ->where('status', 'occupied')  // Direct status check - no joins needed
            ->with(['rentalApplications.vendor'])
            ->get()
            ->map(function ($stall) {
                $rentalApplication = $stall->rentalApplications->first();

                return [
                    'id' => $stall->stall_id,
                    'stall_number' => $stall->stall_number,
                    'svg_cell_id' => $stall->svg_cell_id,
                    'vendor' => $rentalApplication && $rentalApplication->vendor
                        ? $rentalApplication->vendor->first_name.' '.$rentalApplication->vendor->last_name
                        : null,
                ];
            })
            ->values();

        return response()->json($occupiedStalls);
    }

    /**
     * Get stall by svg_cell_id and establishment.
     */
    public function getStallBySvgCellId(string $svgCellId, Request $request)
    {
        $establishment = $request->query('establishment');

        $query = Stall::where('svg_cell_id', $svgCellId)
            ->with(['rentalApplications.vendor']);

        if ($establishment) {
            $query->where('establishment', $establishment);
        }

        $stall = $query->first();

        if (! $stall) {
            return response()->json(null, 404);
        }

        return response()->json($this->formatStallData($stall));
    }

    
    /**
     * Update an existing stall.
     */
    public function updateStall(Request $request, Stall $stall)
    {
        // Check if stall is available for editing
        if ($stall->status !== 'available') {
            return response()->json([
                'message' => 'Cannot edit stall. Only available stalls can be edited.',
                'current_status' => $stall->status,
            ], 422);
        }

        $validated = $request->validate([
            'stall_number' => 'required|string|max:200',
            'status' => 'required|in:available,occupied,reserved,maintenance',
            'rental_rate' => 'required|numeric|min:0',
            'establishment' => 'required|in:public_market,public_gymnasium,bus_terminal,lambago_cafe_barangay_6,lambago_cafe_barangay_3',
            'section_id' => 'required_if:establishment,public_market|nullable|exists:sections,section_id',
        ]);

        try {
            $establishment = Establishment::where('name', $validated['establishment'])->first();

            $stall->update([
                'stall_number' => $validated['stall_number'],
                'status' => $validated['status'],
                'rental_rate' => $validated['rental_rate'],
                'establishment' => $validated['establishment'],
                'establishment_id' => $establishment?->id,
                'section_id' => $validated['section_id'] ?? $this->getDefaultSectionId($validated['establishment']),
            ]);

            $stall->load('rentalApplications.vendor');

            return response()->json($this->formatStallData($stall));
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to update stall: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Bulk update multiple stalls.
     */
    public function bulkUpdateStalls(Request $request)
    {
        $validated = $request->validate([
            'stall_ids' => 'required|array|min:1',
            'stall_ids.*' => 'required|string',
            'updates' => 'required|array',
            'updates.rental_rate' => 'nullable|numeric|min:0',
            'updates.status' => 'required|in:available,occupied,maintenance',
            'updates.establishment' => 'required|in:public_market,public_gymnasium,bus_terminal,lambago_cafe_barangay_6,lambago_cafe_barangay_3',
        ]);

        try {
            $updatedStalls = collect();
            $skippedStalls = collect();

            foreach ($validated['stall_ids'] as $svgCellId) {
                $stall = Stall::where('svg_cell_id', $svgCellId)->first();
                
                if (!$stall) {
                    $skippedStalls->push(['svg_cell_id' => $svgCellId, 'reason' => 'Stall not found']);
                    continue;
                }

                // Skip non-available stalls for bulk editing
                if ($stall->status !== 'available') {
                    $skippedStalls->push(['svg_cell_id' => $svgCellId, 'stall_number' => $stall->stall_number, 'reason' => 'Stall is not available (status: ' . $stall->status . ')']);
                    continue;
                }

                $updateData = [];

                // Only update rental_rate if it's provided (not null/undefined)
                if (isset($validated['updates']['rental_rate']) && $validated['updates']['rental_rate'] !== null) {
                    $updateData['rental_rate'] = $validated['updates']['rental_rate'];
                }

                // Always update status and establishment
                $updateData['status'] = $validated['updates']['status'];
                $updateData['establishment'] = $validated['updates']['establishment'];

                // Get establishment for ID
                $establishment = Establishment::where('name', $validated['updates']['establishment'])->first();
                $updateData['establishment_id'] = $establishment?->id;

                // Set default section based on establishment
                $updateData['section_id'] = $this->getDefaultSectionId($validated['updates']['establishment']);

                $stall->update($updateData);
                $stall->load('rentalApplications.vendor');
                
                $updatedStalls->push($this->formatStallData($stall));
            }

            if ($updatedStalls->isEmpty() && $skippedStalls->isNotEmpty()) {
                return response()->json([
                    'message' => 'No stalls could be updated. All selected stalls are not available for editing.',
                    'skipped' => $skippedStalls->toArray(),
                ], 422);
            }

            $response = [
                'updated' => $updatedStalls->toArray(),
                'updated_count' => $updatedStalls->count(),
            ];

            if ($skippedStalls->isNotEmpty()) {
                $response['skipped'] = $skippedStalls->toArray();
                $response['skipped_count'] = $skippedStalls->count();
                $response['message'] = "Updated {$updatedStalls->count()} stall(s). {$skippedStalls->count()} stall(s) were skipped because they are not available for editing.";
            } else {
                $response['message'] = "Successfully updated {$updatedStalls->count()} stall(s).";
            }

            return response()->json($response);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to bulk update stalls: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get the latest payment for a vendor by user_id.
     */
    public function getVendorPayment(string $userId)
    {
        $vendor = Vendor::where('user_id', $userId)->first();

        if (! $vendor) {
            return response()->json(null);
        }

        $rentalApp = RentalApplication::where('vendor_id', $vendor->vendor_id)
            ->where('application_status', 'approved')
            ->first();

        if (! $rentalApp) {
            return response()->json(null);
        }

        $stallRental = \App\Models\StallRental::where('vendor_id', $vendor->vendor_id)->first();

        if (! $stallRental) {
            return response()->json(null);
        }

        $payment = \App\Models\RentalPayment::where('rental_id', $stallRental->rental_id)
            ->orderByDesc('created_at')
            ->first();

        if (! $payment) {
            return response()->json([
                'id' => 0,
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
                'payment_method' => null,
                'payment_type' => 'rental',
                'status' => 'pending',
                'paid_at' => null,
                'created_at' => $stallRental->created_at,
            ]);
        }

        return response()->json([
            'id' => $payment->payment_id,
            'reference_number' => $payment->reference_number ?? 'N/A',
            'vendor_id' => $vendor->vendor_id,
            'vendor' => [
                'first_name' => $vendor->first_name,
                'last_name' => $vendor->last_name,
                'email' => $vendor->email,
                'contact_number' => $vendor->contact_number,
            ],
            'description' => $payment->notes ?? 'Stall rental payment',
            'amount' => $payment->amount_paid > 0 ? $payment->amount_paid : $payment->amount_due,
            'payment_method' => $payment->payment_method,
            'payment_type' => 'rental',
            'status' => $payment->payment_status,
            'paid_at' => $payment->payment_date,
            'created_at' => $payment->created_at,
        ]);
    }

    /**
     * Get default section ID for establishment.
     */
    private function getDefaultSectionId(string $establishment): int
    {
        $sectionMap = [
            'public_market' => 1,    // Meat Section
            'public_gymnasium' => 4, // Gymnasium
            'bus_terminal' => 1,     // Meat Section
            'lambago_cafe' => 1,     // Meat Section
        ];

        return $sectionMap[$establishment] ?? 1;
    }

    /**
     * Format stall data for API responses.
     *
     * @return array<string, mixed>
     */
    private function formatStallData(Stall $stall): array
    {
        // Get vendor info if stall is occupied
        $vendor = null;
        $vendorUserId = null;
        
        if ($stall->status === 'occupied' || $stall->status === 'reserved') {
            $rentalApplication = $stall->rentalApplications->first();
            if ($rentalApplication && $rentalApplication->vendor) {
                $vendor = $this->formatVendorData($rentalApplication->vendor);
                $vendorUserId = $rentalApplication->vendor->user_id;
            }
        }

        return [
            'id' => $stall->stall_id,
            'stall_number' => $stall->stall_number,
            'status' => $stall->status,
            'vendor' => $vendor,
            'vendor_user_id' => $vendorUserId,
            'rental_rate' => $stall->rental_rate,
            'establishment' => $stall->establishment,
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
            
            if (!$stall) {
                return response()->json([
                    'success' => false,
                    'message' => 'Stall not found',
                    'available' => false,
                ], 404);
            }

            // Double-check availability with database lock to prevent race conditions
            $stall = Stall::lockForUpdate()->find($stallId);
            
            $isAvailable = $stall->status === 'available';
            
            return response()->json([
                'success' => true,
                'available' => $isAvailable,
                'status' => $stall->status,
                'stall_number' => $stall->stall_number,
                'rental_rate' => $stall->rental_rate,
                'establishment' => $stall->establishment,
                'message' => $isAvailable 
                    ? 'Stall is available for renting' 
                    : 'This stall is not available for renting. Status: ' . $stall->status,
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
        $stallRental = \App\Models\StallRental::where('vendor_id', $vendor->vendor_id)
            ->where('rental_status', 'active')
            ->first();

        return [
            'name' => $vendor->first_name . ' ' . $vendor->last_name,
            'first_name' => $vendor->first_name,
            'last_name' => $vendor->last_name,
            'business_name' => $vendor->business_name ?? 'N/A',
            'contact' => $vendor->contact_number ?? 'N/A',
            'email' => $vendor->email ?? 'N/A',
            'address' => $vendor->address ?? 'N/A',
            'rental_start_date' => $stallRental?->start_date?->format('Y-m-d'),
            'rental_end_date' => $stallRental?->end_date?->format('Y-m-d'),
            'monthly_rent' => $stallRental?->monthly_rent ?? 0,
        ];
    }
}
