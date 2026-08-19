<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use App\Models\LetterOfIntent;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PendingApprovalController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $vendor = $user?->vendor;

        $loi = null;
        if ($vendor) {
            $loiRecord = LetterOfIntent::where('vendor_id', $vendor->vendor_id)
                ->latest('loi_id')
                ->first();

            if ($loiRecord) {
                $loi = [
                    'loi_id' => $loiRecord->loi_id,
                    'file_name' => $loiRecord->file_name,
                    'file_path' => $loiRecord->file_path,
                    'file_size' => $loiRecord->file_size,
                    'image_url' => asset('storage/'.$loiRecord->file_path),
                    'approval_status' => $loiRecord->approval_status,
                    'review_date' => $loiRecord->review_date?->toFormattedDateString(),
                ];
            }
        }

        return Inertia::render('Vendor/PendingApproval', [
            'vendor' => [
                'first_name' => $vendor?->first_name ?? '',
                'last_name' => $vendor?->last_name ?? '',
                'email' => $vendor?->email ?? '',
                'contact_number' => $vendor?->contact_number ?? '',
                'approval_status' => $vendor?->approval_status ?? 'pending',
                'record_source' => $vendor?->record_source ?? 'digital',
                'rejection_reason' => $vendor?->rejection_reason ?? null,
            ],
            'loi' => $loi,
        ]);
    }
}
