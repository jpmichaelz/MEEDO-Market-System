<?php

namespace App\Http\Controllers\Vendor;

use App\Enums\VendorReviewStatus;
use App\Http\Controllers\Controller;
use App\Models\LetterOfIntent;
use App\Models\Vendor;
use App\Services\ActivityLogger;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PendingApprovalController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $vendor = $user?->vendor;

        $loi = null;
        $loiHistory = [];
        $attemptsCount = 0;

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

            $loiHistory = LetterOfIntent::where('vendor_id', $vendor->vendor_id)
                ->orderByDesc('loi_id')
                ->get()
                ->map(fn ($item) => [
                    'loi_id' => $item->loi_id,
                    'file_name' => $item->file_name,
                    'approval_status' => $item->approval_status,
                    'created_at' => $item->created_at?->format('M d, Y h:i A'),
                    'review_date' => $item->review_date?->format('M d, Y h:i A'),
                ])
                ->all();

            $attemptsCount = LetterOfIntent::where('vendor_id', $vendor->vendor_id)
                ->where('approval_status', 'rejected')
                ->count();
        }

        $approvalStatus = $vendor?->approval_status ?? 'pending';
        $isProfileApproved = in_array($approvalStatus, [
            'pending_loi_review',
            'loi_revision_required',
            'needs_in_person_visit',
            'approved',
        ], true);

        return Inertia::render('Vendor/PendingApproval', [
            'vendor' => [
                'first_name' => $vendor?->first_name ?? '',
                'middle_name' => $vendor?->middle_name ?? '',
                'last_name' => $vendor?->last_name ?? '',
                'email' => $vendor?->email ?? '',
                'contact_number' => $vendor?->contact_number ?? '',
                'address' => $vendor?->address ?? '',
                'birthdate' => $vendor?->birthdate instanceof Carbon
                    ? $vendor->birthdate->format('Y-m-d')
                    : (string) ($vendor?->birthdate ?? ''),
                'sex' => $vendor?->sex ?? '',
                'occupation' => $vendor?->occupation ?? '',
                'approval_status' => $approvalStatus,
                'record_source' => $vendor?->record_source ?? 'digital',
                'rejection_reason' => $vendor?->rejection_reason ?? null,
                'is_profile_approved' => $isProfileApproved,
                'attempts_count' => $attemptsCount,
                'max_attempts' => 3,
            ],
            'loi' => $loi,
            'loi_history' => $loiHistory,
        ]);
    }

    /**
     * Resubmit profile changes when in profile_changes_required state.
     */
    public function resubmitProfile(Request $request)
    {
        $user = Auth::user();
        $vendor = $user?->vendor;

        if (! $vendor) {
            abort(404, 'Vendor not found.');
        }

        if ($vendor->approval_status !== 'profile_changes_required') {
            return back()->with('error', 'Profile editing is locked while under review.');
        }

        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'middle_name' => 'nullable|string|max:255',
            'last_name' => 'required|string|max:255',
            'contact_number' => 'required|string|regex:/^09\d{9}$/',
            'address' => 'required|string|max:500',
            'birthdate' => 'required|date|before_or_equal:'.now()->subYears(18)->toDateString(),
            'sex' => 'required|string|in:male,female',
            'occupation' => 'required|string|max:255',
        ]);

        $vendor->update(array_merge($validated, [
            'approval_status' => VendorReviewStatus::PENDING_PROFILE_REVIEW->value,
            'rejection_reason' => null,
        ]));

        ActivityLogger::log(
            action: 'resubmit_profile',
            subjectType: Vendor::class,
            subjectId: $vendor->vendor_id,
            description: "Vendor {$vendor->first_name} {$vendor->last_name} resubmitted their profile after making requested changes.",
            user: $user
        );

        return back()->with('success', 'Profile resubmitted successfully. It is now awaiting supervisor review.');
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
