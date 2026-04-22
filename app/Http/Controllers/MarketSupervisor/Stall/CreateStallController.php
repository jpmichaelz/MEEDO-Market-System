<?php

namespace App\Http\Controllers\MarketSupervisor\Stall;

use App\Http\Controllers\Controller;
use App\Models\Establishment;
use App\Models\Stall;
use Illuminate\Http\Request;

class CreateStallController extends Controller
{
    /**
     * Create a new stall.
     */
    public function __invoke(Request $request)
    {
        $validated = $request->validate([
            'stall_number' => 'required|string|max:200|unique:stalls,stall_number',
            'status' => 'required|in:available,occupied,reserved,maintenance',
            'rental_rate' => 'required|numeric|min:0',
            'establishment' => 'required|in:public_market,public_gymnasium,bus_terminal,lambago_cafe_barangay_6,lambago_cafe_barangay_3',
            'svg_cell_id' => 'required|string|max:255',
            'section_id' => 'required_if:establishment,public_market|nullable|exists:sections,section_id',
        ]);

        // Check uniqueness of svg_cell_id + establishment
        $exists = Stall::where('svg_cell_id', $validated['svg_cell_id'])
            ->where('establishment', $validated['establishment'])
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'This stall shape is already assigned to a stall record in this establishment.',
            ], 422);
        }

        try {
            $establishment = Establishment::where('name', $validated['establishment'])->first();

            $stall = Stall::create([
                'stall_number' => $validated['stall_number'],
                'status' => $validated['status'],
                'rental_rate' => $validated['rental_rate'],
                'establishment' => $validated['establishment'],
                'establishment_id' => $establishment?->id,
                'section_id' => $validated['section_id'] ?? $this->getDefaultSectionId($validated['establishment']),
                'svg_cell_id' => $validated['svg_cell_id'],
            ]);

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
        $status = 'available';
        $vendor = null;
        $vendorUserId = null;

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
            'status' => $status,
            'vendor' => $vendor,
            'vendor_user_id' => $vendorUserId,
            'rental_rate' => $stall->rental_rate,
            'establishment' => $stall->establishment,
            'svg_cell_id' => $stall->svg_cell_id,
            'section_id' => $stall->section_id,
        ];
    }
}
