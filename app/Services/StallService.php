<?php

namespace App\Services;

use App\Models\Establishment;
use App\Models\Stall;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class StallService
{
    /**
     * Get all stalls with formatted data for mapping.
     */
    public function getStallsForMapping(): \Illuminate\Support\Collection
    {
        // Get all stalls that have an svg_cell_id assigned, preload establishment
        $allStalls = Stall::whereNotNull('svg_cell_id')->with(['establishment'])->get();

        // Get stalls with relationships in separate optimized queries
        $occupiedStalls = Stall::whereNotNull('svg_cell_id')
            ->whereIn('status', ['occupied', 'reserved'])
            ->with(['rentalApplications.vendor', 'establishment'])
            ->get()
            ->keyBy('stall_id');

        // Merge data efficiently without N+1 queries
        return $allStalls->map(function ($stall) use ($occupiedStalls) {
            if ($stall->status === 'occupied' || $stall->status === 'reserved') {
                $stallWithRelations = $occupiedStalls->get($stall->stall_id);
                if ($stallWithRelations) {
                    $stall->setRelation('rentalApplications', $stallWithRelations->rentalApplications);
                }
            }

            return $this->formatStallData($stall);
        });
    }

    /**
     * Get occupied stalls with vendor information.
     */
    public function getOccupiedStalls(): \Illuminate\Support\Collection
    {
        return Stall::whereNotNull('svg_cell_id')
            ->where('status', 'occupied')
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
            });
    }

    /**
     * Get stall by SVG cell ID and establishment.
     */
    public function getStallBySvgCellId(string $svgCellId, ?string $establishment = null): ?Stall
    {
        $query = Stall::where('svg_cell_id', $svgCellId)
            ->with(['rentalApplications.vendor', 'establishment']);

        if ($establishment) {
            $query->whereHas('establishment', function ($q) use ($establishment) {
                $q->where('name', $establishment);
            });
        }

        return $query->first();
    }

    /**
     * Update an existing stall.
     */
    public function updateStall(Stall $stall, array $data): Stall
    {
        // Check if stall is available for editing
        if ($stall->status !== 'available') {
            throw new \InvalidArgumentException('Cannot edit stall. Only available stalls can be edited.');
        }

        try {
            $establishment = Establishment::where('name', $data['establishment'])->first();

            $updateData = [
                'stall_number' => $data['stall_number'],
                'status' => $data['status'],
                'rental_rate' => $data['rental_rate'],
                'establishment_id' => $establishment?->id,
            ];

            // Only set section_id for public_market
            if ($data['establishment'] === 'public_market') {
                $updateData['section_id'] = $data['section_id'] ?? $this->getDefaultSectionId($data['establishment']);
            } else {
                // For other establishments, set section_id to null
                $updateData['section_id'] = null;
            }

            $stall->update($updateData);

            $stall->load(['rentalApplications.vendor', 'establishment']);

            return $stall;
        } catch (\Exception $e) {
            Log::error('Failed to update stall', [
                'stall_id' => $stall->stall_id,
                'error' => $e->getMessage(),
                'data' => $data,
            ]);
            throw new \RuntimeException('Failed to update stall: '.$e->getMessage());
        }
    }

    /**
     * Bulk update multiple stalls.
     */
    public function bulkUpdateStalls(array $stallIds, array $updates): array
    {
        $updatedStalls = collect();
        $skippedStalls = collect();

        DB::beginTransaction();
        try {
            foreach ($stallIds as $svgCellId) {
                $stall = Stall::where('svg_cell_id', $svgCellId)->first();

                if (! $stall) {
                    $skippedStalls->push(['svg_cell_id' => $svgCellId, 'reason' => 'Stall not found']);

                    continue;
                }

                // Skip non-available stalls for bulk editing
                if ($stall->status !== 'available') {
                    $skippedStalls->push([
                        'svg_cell_id' => $svgCellId,
                        'stall_number' => $stall->stall_number,
                        'reason' => 'Stall is not available (status: '.$stall->status.')',
                    ]);

                    continue;
                }

                $updateData = $this->prepareBulkUpdateData($updates, $stall);
                $stall->update($updateData);
                $stall->load(['rentalApplications.vendor', 'establishment']);
                $updatedStalls->push($this->formatStallData($stall));
            }

            DB::commit();

            return [
                'updated' => $updatedStalls->toArray(),
                'updated_count' => $updatedStalls->count(),
                'skipped' => $skippedStalls->toArray(),
                'skipped_count' => $skippedStalls->count(),
            ];
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to bulk update stalls', [
                'error' => $e->getMessage(),
                'stall_ids' => $stallIds,
                'updates' => $updates,
            ]);
            throw new \RuntimeException('Failed to bulk update stalls: '.$e->getMessage());
        }
    }

    /**
     * Check stall availability in real-time.
     */
    public function checkStallAvailability(int $stallId): array
    {
        try {
            // Double-check availability with database lock to prevent race conditions
            $stall = Stall::with('establishment')->lockForUpdate()->find($stallId);

            if (! $stall) {
                return [
                    'success' => false,
                    'message' => 'Stall not found',
                    'available' => false,
                ];
            }

            $isAvailable = $stall->status === 'available';

            return [
                'success' => true,
                'available' => $isAvailable,
                'status' => $stall->status,
                'stall_number' => $stall->stall_number,
                'rental_rate' => $stall->rental_rate,
                'establishment' => $stall->establishment?->name,
                'message' => $isAvailable
                    ? 'Stall is available for renting'
                    : 'This stall is not available for renting. Status: '.$stall->status,
            ];
        } catch (\Exception $e) {
            Log::error('Error checking stall availability', [
                'stall_id' => $stallId,
                'error' => $e->getMessage(),
            ]);

            return [
                'success' => false,
                'message' => 'Error checking stall availability',
                'available' => false,
            ];
        }
    }

    /**
     * Format stall data for API responses.
     */
    private function formatStallData(Stall $stall): array
    {
        // Load relationships to avoid N+1 queries
        $stall->load(['rentalApplications.vendor', 'establishment']);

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
            'establishment' => $stall->establishment?->name,
            'svg_cell_id' => $stall->svg_cell_id,
            'section_id' => $stall->section_id,
        ];
    }

    /**
     * Format vendor data for API responses.
     */
    private function formatVendorData(\App\Models\Vendor $vendor): array
    {
        // Get rental information for this vendor
        $stallRental = \App\Models\StallRental::where('vendor_id', $vendor->vendor_id)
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

    /**
     * Get default section ID for public market.
     */
    private function getDefaultSectionId(string $establishment): ?int
    {
        // Only apply default section for public_market
        if ($establishment !== 'public_market') {
            return null;
        }

        // Get the first valid section for public market
        $defaultSection = \App\Models\Section::where('section_name', 'Meat Section')->first();

        return $defaultSection?->section_id;
    }

    /**
     * Prepare bulk update data.
     */
    private function prepareBulkUpdateData(array $updates, Stall $stall): array
    {
        $updateData = [];

        // Only update rental_rate if it's provided (not null/undefined)
        if (isset($updates['rental_rate']) && $updates['rental_rate'] !== null) {
            $updateData['rental_rate'] = $updates['rental_rate'];
        }

        // Always update status and establishment
        $updateData['status'] = $updates['status'];

        // Get establishment for ID
        $establishment = Establishment::where('name', $updates['establishment'])->first();
        $updateData['establishment_id'] = $establishment?->id;

        // Only set section_id for public_market
        if ($updates['establishment'] === 'public_market') {
            $updateData['section_id'] = $this->getDefaultSectionId($updates['establishment']);
        } else {
            // For other establishments, set section_id to null
            $updateData['section_id'] = null;
        }

        return $updateData;
    }
}
