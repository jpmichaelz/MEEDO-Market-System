<?php

namespace App\Http\Controllers\MarketSupervisor\Stall;

use App\Http\Controllers\Controller;
use App\Http\Requests\MarketSupervisorRequest\StoreStallRequest;
use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Services\Cache\ReferenceDataCacheService;

class CreateStallController extends Controller
{
    /**
     * Create a new stall.
     */
    public function __invoke(StoreStallRequest $request)
    {

        $validated = $request->validated();

        // Check uniqueness of svg_cell_id + establishment
        $establishment = Establishment::where('name', $validated['establishment'])->first();

        if (! $establishment) {
            return response()->json([
                'message' => 'The specified establishment does not exist.',
            ], 422);
        }

        $exists = Stall::where('svg_cell_id', $validated['svg_cell_id'])
            ->where('establishment_id', $establishment->id)
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'This stall shape is already assigned to a stall record in this establishment.',
            ], 422);
        }

        try {
            $stall = Stall::create([
                'stall_number' => $validated['stall_number'],
                'title' => $validated['title'] ?? null,
                'status' => $validated['status'],
                'rental_rate' => $validated['rental_rate'],
                'establishment_id' => $establishment->id,
                'section_id' => $validated['section_id'] ?? $this->getDefaultSectionId($validated['establishment']),
                'svg_cell_id' => $validated['svg_cell_id'],
            ]);

            app(ReferenceDataCacheService::class)->clearStallMapping();

            return response()->json($this->formatStallData($stall), 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to create stall: '.$e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get default section ID for establishment.
     */
    private function getDefaultSectionId(string $establishment): ?int
    {
        if ($establishment === 'public_market') {
            // Get the first available section for public market
            $section = Section::first();

            return $section?->section_id;
        }

        return null; // Other establishments don't require sections
    }

    /**
     * Get all establishments.
     */
    private function getAllEstablishments()
    {
        return Establishment::pluck('name');
    }

    /**
     * Format stall data for API responses.
     *
     * @return array<string, mixed>
     */
    private function formatStallData(Stall $stall): array
    {
        $status = 'available';
        $vendor = null;
        $vendorUserId = null;

        // Load relationships to avoid N+1 queries
        $stall->load(['rentalApplications.vendor', 'establishment']);

        $rentalApplication = $stall->rentalApplications->first();
        if ($rentalApplication) {
            if ($rentalApplication->application_status === 'approved') {
                $status = 'occupied';
                $vendor = $rentalApplication->vendor
                    ? $rentalApplication->vendor->first_name.' '.$rentalApplication->vendor->last_name
                    : 'Unknown Vendor';
                $vendorUserId = $rentalApplication->vendor?->user_id;
            } elseif ($rentalApplication->application_status === 'pending') {
                $status = 'reserved';
                $vendor = $rentalApplication->vendor
                    ? $rentalApplication->vendor->first_name.' '.$rentalApplication->vendor->last_name
                    : 'Unknown Vendor';
                $vendorUserId = $rentalApplication->vendor?->user_id;
            }
        } elseif ($stall->status === 'maintenance') {
            $status = 'maintenance';
        }

        $allowedStatuses = ['available', 'occupied', 'reserved', 'maintenance'];
        if (! in_array($status, $allowedStatuses)) {
            $status = 'available';
        }

        return [
            'id' => $stall->stall_id,
            'stall_number' => $stall->stall_number,
            'title' => $stall->title,
            'status' => $status,
            'vendor' => $vendor,
            'vendor_user_id' => $vendorUserId,
            'rental_rate' => $stall->rental_rate,
            'establishment' => $stall->establishment?->name,
            'svg_cell_id' => $stall->svg_cell_id,
            'section_id' => $stall->section_id,
            'establishments' => $this->getAllEstablishments(),
        ];
    }
}
