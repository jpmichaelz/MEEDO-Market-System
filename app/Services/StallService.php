<?php

namespace App\Services;

use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\Vendor;
use App\Services\Cache\ReferenceDataCacheService;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class StallService
{
    /**
     * Get all stalls with formatted data for mapping.
     *
     * Uses a fixed small set of queries (no per-stall N+1).
     */
    public function getStallsForMapping(): Collection
    {
        $stalls = Stall::query()
            ->whereNotNull('svg_cell_id')
            ->select([
                'stall_id',
                'stall_number',
                'title',
                'status',
                'rental_rate',
                'establishment_id',
                'svg_cell_id',
                'section_id',
            ])
            ->with(['establishment:id,name', 'section:section_id,section_name'])
            ->get();

        $occupiedStallIds = $stalls
            ->whereIn('status', ['occupied', 'reserved'])
            ->pluck('stall_id');

        $latestApplicationByStallId = collect();
        $activeRentalsByStallId = collect();
        $activeRentalsByVendorId = collect();

        if ($occupiedStallIds->isNotEmpty()) {
            $latestApplicationByStallId = RentalApplication::query()
                ->whereIn('stall_id', $occupiedStallIds)
                ->where('application_status', 'approved')
                ->with([
                    'vendor:vendor_id,user_id,first_name,last_name,contact_number,email,address,account_status,approval_status,qr_code',
                ])
                ->orderByDesc('created_at')
                ->get()
                ->unique('stall_id')
                ->keyBy('stall_id');

            $vendorIds = $latestApplicationByStallId
                ->pluck('vendor_id')
                ->unique()
                ->filter()
                ->values();

            $rentalsWithBillsQuery = fn () => StallRental::query()
                ->whereIn('rental_status', ['active', 'pending'])
                ->with([
                    'rentalBills' => function ($q) {
                        $q->whereIn('status', ['pending', 'overdue', 'partial'])
                            ->select('bill_id', 'rental_id', 'billing_month', 'due_date', 'amount_due', 'amount_paid', 'status');
                    },
                ])
                ->orderByDesc('rental_id');

            $activeRentalsByStallId = (clone $rentalsWithBillsQuery())
                ->whereIn('stall_id', $occupiedStallIds)
                ->get(['rental_id', 'stall_id', 'vendor_id', 'start_date', 'end_date', 'monthly_rent', 'rental_status', 'payment_status', 'security_deposit_due_at', 'intended_start_date', 'application_id'])
                ->unique('stall_id')
                ->keyBy('stall_id');

            if ($vendorIds->isNotEmpty()) {
                $activeRentalsByVendorId = (clone $rentalsWithBillsQuery())
                    ->whereIn('vendor_id', $vendorIds)
                    ->get(['rental_id', 'stall_id', 'vendor_id', 'start_date', 'end_date', 'monthly_rent', 'rental_status', 'payment_status', 'security_deposit_due_at', 'intended_start_date', 'application_id'])
                    ->unique('vendor_id')
                    ->keyBy('vendor_id');
            }
        }

        return $stalls->map(function (Stall $stall) use ($latestApplicationByStallId, $activeRentalsByStallId, $activeRentalsByVendorId) {
            if ($latestApplicationByStallId->has($stall->stall_id)) {
                $stall->setRelation(
                    'rentalApplications',
                    collect([$latestApplicationByStallId->get($stall->stall_id)])
                );
            } else {
                $stall->setRelation('rentalApplications', collect());
            }

            return $this->formatStallData($stall, $activeRentalsByStallId, $activeRentalsByVendorId);
        });
    }

    /**
     * Get occupied stalls with vendor information.
     */
    public function getOccupiedStalls(): Collection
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
            ->with(['rentalApplications.vendor', 'establishment', 'section']);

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
        // Check if stall is available or under maintenance for editing
        if (! in_array($stall->status, ['available', 'maintenance'], true)) {
            throw new \InvalidArgumentException('Cannot edit stall. Only available or maintenance stalls can be edited.');
        }

        try {
            $establishment = Establishment::where('name', $data['establishment'])->first();

            $updateData = [
                'stall_number' => $data['stall_number'],
                'title' => $data['title'] ?? null,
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
            // Pre-fetch all candidate stalls in a single query keyed by svg_cell_id
            $existingStalls = Stall::whereIn('svg_cell_id', $stallIds)
                ->with(['rentalApplications.vendor', 'establishment', 'section'])
                ->get()
                ->keyBy('svg_cell_id');

            // Resolve target establishment once if provided
            $targetEstablishment = null;
            if (! empty($updates['establishment'])) {
                $targetEstablishment = Establishment::where('name', $updates['establishment'])->first();
            }

            // Identify vendors among candidate stalls to pre-fetch active rentals in one query
            $vendorIds = $existingStalls->flatMap(function ($s) {
                return $s->rentalApplications->pluck('vendor_id');
            })->unique()->filter()->values();

            $activeRentalsByVendorId = collect();
            if ($vendorIds->isNotEmpty()) {
                $activeRentalsByVendorId = StallRental::query()
                    ->whereIn('vendor_id', $vendorIds)
                    ->where('rental_status', 'active')
                    ->orderByDesc('rental_id')
                    ->get(['rental_id', 'vendor_id', 'start_date', 'end_date', 'monthly_rent'])
                    ->unique('vendor_id')
                    ->keyBy('vendor_id');
            }

            foreach ($stallIds as $svgCellId) {
                $stall = $existingStalls->get($svgCellId);

                if (! $stall) {
                    $skippedStalls->push(['svg_cell_id' => $svgCellId, 'reason' => 'Stall not found']);

                    continue;
                }

                // Skip non-available and non-maintenance stalls for bulk editing
                if (! in_array($stall->status, ['available', 'maintenance'], true)) {
                    $skippedStalls->push([
                        'svg_cell_id' => $svgCellId,
                        'stall_number' => $stall->stall_number,
                        'reason' => 'Stall cannot be edited (status: '.$stall->status.')',
                    ]);

                    continue;
                }

                $updateData = $this->prepareBulkUpdateData($updates, $stall, $targetEstablishment);
                $stall->update($updateData);

                // Update loaded relations in-memory if changed
                if (isset($updateData['establishment_id']) && $targetEstablishment) {
                    $stall->setRelation('establishment', $targetEstablishment);
                }

                $updatedStalls->push($this->formatStallData($stall, null, $activeRentalsByVendorId));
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
     * Bulk assign / create stalls from SVG floor plan cells.
     */
    public function bulkAssignStalls(array $data): array
    {
        return DB::transaction(function () use ($data) {
            $establishmentName = $data['establishment'];
            $establishment = Establishment::where('name', $establishmentName)->firstOrFail();

            $sectionId = $data['section_id'] ?? null;
            $rentalRate = $data['rental_rate'] ?? 0;
            $status = $data['status'] ?? 'available';
            $cells = $data['cells'] ?? [];

            $createdStalls = collect();

            foreach ($cells as $cell) {
                $svgCellId = $cell['svg_cell_id'];
                $stallNumber = $cell['stall_number'];

                // Check if stall already exists for this svg_cell_id in this establishment
                $stall = Stall::where('establishment_id', $establishment->id)
                    ->where('svg_cell_id', $svgCellId)
                    ->first();

                if ($stall) {
                    $stall->update([
                        'stall_number' => $stallNumber,
                        'rental_rate' => $rentalRate,
                        'section_id' => $sectionId,
                        'status' => $status,
                    ]);
                } else {
                    $stall = Stall::create([
                        'stall_number' => $stallNumber,
                        'establishment_id' => $establishment->id,
                        'section_id' => $sectionId,
                        'rental_rate' => $rentalRate,
                        'status' => $status,
                        'svg_cell_id' => $svgCellId,
                    ]);
                }

                $stall->load(['establishment', 'section']);
                $createdStalls->push($stall);
            }

            app(ReferenceDataCacheService::class)->clearStallMapping();

            return [
                'stalls' => $createdStalls,
                'count' => $createdStalls->count(),
            ];
        });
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
     *
     * @param  Collection<int|string, StallRental>|null  $activeRentalsByStallId
     * @param  Collection<int|string, StallRental>|null  $activeRentalsByVendorId
     */
    private function formatStallData(
        Stall $stall,
        ?Collection $activeRentalsByStallId = null,
        ?Collection $activeRentalsByVendorId = null
    ): array {
        if (! $stall->relationLoaded('establishment') || ! $stall->relationLoaded('rentalApplications')) {
            $stall->load(['rentalApplications.vendor', 'establishment']);
        }

        $vendor = null;
        $vendorUserId = null;
        $stallRental = null;

        if ($stall->status === 'occupied' || $stall->status === 'reserved') {
            $rentalApplication = $stall->rentalApplications->first(function ($app) {
                return $app->application_status === 'approved';
            });
            if ($rentalApplication && $rentalApplication->vendor) {
                $stallRental = $activeRentalsByStallId?->get($stall->stall_id)
                    ?? $activeRentalsByVendorId?->get($rentalApplication->vendor->vendor_id);

                $vendor = $this->formatVendorData($rentalApplication->vendor, $stallRental);
                $vendorUserId = $rentalApplication->vendor->user_id;
            }
        }

        $rawStatus = $stall->status;
        $displayStatus = $stall->status;
        $paymentStatus = 'up_to_date';
        $outstandingBalance = 0.0;
        $overdueBalance = 0.0;
        $daysOverdue = 0;
        $rentalId = $stallRental?->rental_id;

        if ($stallRental) {
            $outstandingBalance = (float) $stallRental->calculateOutstandingBalance();

            $today = now()->toDateString();
            $overdueBills = $stallRental->rentalBills->filter(function ($bill) use ($today) {
                return $bill->status === 'overdue' || ($bill->due_date && $bill->due_date->toDateString() < $today);
            });

            if ($overdueBills->isNotEmpty()) {
                $overdueBalance = (float) $overdueBills->sum(fn ($b) => (float) ($b->amount_due - $b->amount_paid));

                $oldestDueDate = $overdueBills->min(fn ($b) => $b->due_date?->toDateString());
                if ($oldestDueDate) {
                    $daysOverdue = (int) Carbon::parse($oldestDueDate)->diffInDays(now());
                }

                if ($overdueBalance > 0) {
                    $paymentStatus = 'overdue';
                    if ($stall->status === 'occupied') {
                        $displayStatus = 'missed_payments';
                    }
                }
            } elseif ($stall->status === 'reserved' && $stallRental->rental_status === 'pending') {
                $paymentStatus = $stallRental->hasSecurityDepositPaid() ? 'paid' : 'pending_deposit';
            } elseif ($outstandingBalance > 0) {
                $paymentStatus = 'pending';
            } else {
                $paymentStatus = 'paid';
            }
        } elseif ($stall->status === 'reserved') {
            $paymentStatus = 'pending_deposit';
        }

        $securityDepositDueAt = $stallRental?->security_deposit_due_at;
        $depositExpiryDays = null;
        $isDepositExpired = false;
        if ($securityDepositDueAt) {
            $depositExpiryDays = max(0, (int) now()->diffInDays($securityDepositDueAt, false));
            $isDepositExpired = $securityDepositDueAt < now();
        }
        $applicationId = $rentalApplication?->application_id ?? $stallRental?->application_id;
        $applicationRef = $applicationId ? '#APP-'.str_pad((string) $applicationId, 4, '0', STR_PAD_LEFT) : null;

        return [
            'id' => $stall->stall_id,
            'stall_number' => $stall->stall_number,
            'title' => $stall->title,
            'status' => $displayStatus,
            'raw_status' => $rawStatus,
            'payment_status' => $paymentStatus,
            'outstanding_balance' => $outstandingBalance,
            'overdue_balance' => $overdueBalance,
            'days_overdue' => $daysOverdue,
            'rental_id' => $rentalId,
            'vendor' => $vendor,
            'vendor_user_id' => $vendorUserId,
            'rental_rate' => $stall->rental_rate,
            'establishment' => $stall->establishment?->name,
            'svg_cell_id' => $stall->svg_cell_id,
            'section_id' => $stall->section_id,
            'section_name' => $stall->section?->section_name,
            'security_deposit_due_at' => $securityDepositDueAt?->toIso8601String(),
            'deposit_expiry_days' => $depositExpiryDays,
            'is_deposit_expired' => $isDepositExpired,
            'application_id' => $applicationId,
            'application_ref' => $applicationRef,
            'intended_start_date' => $stallRental?->intended_start_date?->format('Y-m-d') ?? $stallRental?->start_date?->format('Y-m-d'),
        ];
    }

    /**
     * Format vendor data for API responses.
     */
    private function formatVendorData(Vendor $vendor, ?StallRental $stallRental = null): array
    {
        if ($stallRental === null) {
            if ($vendor->relationLoaded('activeRental')) {
                $stallRental = $vendor->getRelation('activeRental');
            } else {
                $stallRental = StallRental::query()
                    ->where('vendor_id', $vendor->vendor_id)
                    ->whereIn('rental_status', ['active', 'pending'])
                    ->first();
            }
        }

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
        $defaultSection = Section::where('section_name', 'Meat Section')->first();

        return $defaultSection?->section_id;
    }

    /**
     * Prepare bulk update data.
     */
    private function prepareBulkUpdateData(array $updates, Stall $stall, ?Establishment $targetEstablishment = null): array
    {
        $updateData = [];

        if (array_key_exists('rental_rate', $updates) && $updates['rental_rate'] !== null) {
            $updateData['rental_rate'] = $updates['rental_rate'];
        }

        if (! empty($updates['status'])) {
            $updateData['status'] = $updates['status'];
        }

        if (! empty($updates['establishment'])) {
            $establishment = $targetEstablishment ?? Establishment::where('name', $updates['establishment'])->first();
            if ($establishment) {
                $updateData['establishment_id'] = $establishment->id;
            }
        }

        if (array_key_exists('section_id', $updates)) {
            $updateData['section_id'] = $updates['section_id'];
        }

        return $updateData;
    }
}
