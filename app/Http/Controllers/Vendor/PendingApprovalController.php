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
                ->where('approval_status', '!=', 'cancelled')
                ->latest('loi_id')
                ->first();

            if ($loiRecord) {
                $loi = [
                    'loi_id' => $loiRecord->loi_id,
                    'file_name' => $loiRecord->file_name,
                    'file_path' => $loiRecord->file_path,
                    'file_size' => $loiRecord->file_size,
                    'image_url' => url('/vendor/letter-of-intent/file'),
                    'fallback_url' => asset('storage/'.$loiRecord->file_path),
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

    /**
     * Stream the authenticated vendor's uploaded Letter of Intent file directly.
     * Works seamlessly on shared hosting without requiring public/storage symlinks.
     */
    public function loiFile()
    {
        $user = Auth::user();
        $vendor = $user?->vendor;

        if (! $vendor) {
            abort(404, 'Vendor not found.');
        }

        $loi = LetterOfIntent::where('vendor_id', $vendor->vendor_id)
            ->latest('loi_id')
            ->first();

        if (! $loi || ! $loi->file_path) {
            abort(404, 'Letter of intent file not found.');
        }

        $filePath = $loi->file_path;

        // Check storage/app/public
        $fullPath = storage_path('app/public/'.$filePath);
        if (! file_exists($fullPath)) {
            $fullPath = storage_path('app/'.$filePath);
        }
        if (! file_exists($fullPath)) {
            $fullPath = public_path('storage/'.$filePath);
        }

        if (! file_exists($fullPath)) {
            abort(404, 'File not found on server.');
        }

        $mimeType = mime_content_type($fullPath) ?: 'application/octet-stream';

        return response()->file($fullPath, [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'inline; filename="'.basename($loi->file_name ?: $filePath).'"',
            'Cache-Control' => 'no-cache, private',
        ]);
    }
}
