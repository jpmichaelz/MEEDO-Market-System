<?php

namespace App\Http\Controllers\Vendor\LetterOfIntent;

use App\Enums\VendorReviewStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\VendorRequest\StoreLoiUploadImageRequest;
use App\Models\LetterOfIntent;
use App\Models\User;
use App\Notifications\LoiSubmittedNotification;
use App\Notifications\VendorRejectedAlert;
use App\Services\NotificationService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class LetterOfIntentController extends Controller
{
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Delegate to upload method for consistency
        return $this->upload($request);
    }

    public function getStatus(Request $request)
    {
        try {
            // Check if user has vendor relationship
            if (! Auth::user()->vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor record not found for this user',
                ], 403);
            }

            $vendor = Auth::user()->vendor;

            // Optimized query - only select necessary columns, no eager loading
            $loi = LetterOfIntent::where('vendor_id', $vendor->vendor_id)
                ->where('approval_status', '!=', 'cancelled')
                ->latest('loi_id')
                ->select(['loi_id', 'vendor_id', 'file_path', 'file_name', 'file_size', 'approval_status', 'review_date', 'reviewed_by'])
                ->first();

            if ($loi) {
                $loi->image_url = asset('storage/'.$loi->file_path);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'loi' => $loi,
                    'vendor_approval_status' => $vendor->approval_status,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get LOI status: '.$e->getMessage(),
            ], 500);
        }
    }

    public function upload(StoreLoiUploadImageRequest $request)
    {
        try {
            $file = $request->file('file');

            // Check if user has vendor relationship
            if (! Auth::user()->vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor record not found for this user',
                ], 403);
            }

            $vendorId = Auth::user()->vendor->vendor_id;

            // Optimized upload with database transaction
            return DB::transaction(function () use ($file, $vendorId) {
                $vendor = Auth::user()->vendor;

                // 1. If capped at 3 attempts, block online upload
                if ($vendor->approval_status === VendorReviewStatus::NEEDS_IN_PERSON_VISIT->value) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Maximum online submission attempts reached (3/3). Please visit the MEEDO Office in Balingasag for in-person consultation.',
                    ], 422);
                }

                // 2. If already approved, block upload
                if ($vendor->approval_status === 'approved') {
                    return response()->json([
                        'success' => false,
                        'message' => 'Your vendor account is already approved.',
                    ], 422);
                }

                // 3. Check for existing pending LOI
                $existingPendingLoi = LetterOfIntent::where('vendor_id', $vendorId)
                    ->where('approval_status', 'pending')
                    ->first();

                if ($existingPendingLoi && ! in_array($vendor->approval_status, ['loi_revision_required', 'rejected', 'profile_changes_required'])) {
                    return response()->json([
                        'success' => false,
                        'message' => 'You have already submitted a Letter of Intent. Please wait for supervisor review.',
                    ], 422);
                }

                // 4. Mark existing pending LOI as superseded instead of deleting, to preserve history
                if ($existingPendingLoi) {
                    $existingPendingLoi->update([
                        'approval_status' => 'cancelled',
                    ]);
                }

                // If vendor was in revision, transition to pending_loi_review (Step 2 active)
                if (in_array($vendor->approval_status, ['loi_revision_required', 'rejected'])) {
                    $vendor->update([
                        'approval_status' => VendorReviewStatus::PENDING_LOI_REVIEW->value,
                        'rejection_reason' => null,
                    ]);

                    // Dismiss prior rejection notification so it does not toast again
                    Auth::user()->unreadNotifications()
                        ->where('type', VendorRejectedAlert::class)
                        ->update(['read_at' => now()]);
                    app(NotificationService::class)->clearUnreadCountCache(Auth::user());
                }

                // Store with a UUID filename to prevent path-traversal and client-name disclosure
                $safeExtension = $file->extension() ?: 'jpg';
                $filePath = $file->storeAs(
                    'letter-of-intent',
                    Str::uuid().'.'.$safeExtension,
                    'public'
                );

                // Create database record (history is strictly preserved!)
                $letterOfIntent = LetterOfIntent::create([
                    'vendor_id' => $vendorId,
                    'file_path' => $filePath,
                    'file_name' => basename($file->getClientOriginalName()), // strip any path component
                    'file_size' => $file->getSize(),
                    'approval_status' => 'pending',
                ]);

                $letterOfIntent->image_url = url('/vendor/letter-of-intent/file');

                // Notify all Market Supervisors (+ Head)
                $vendorName = Auth::user()->first_name.' '.Auth::user()->last_name;
                $supervisors = User::where('role', 'market_supervisor')->get();
                app(NotificationService::class)->send(
                    new LoiSubmittedNotification($vendorName),
                    $supervisors
                );

                return response()->json([
                    'success' => true,
                    'message' => 'File uploaded successfully',
                    'data' => $letterOfIntent,
                ]);
            });
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to upload file: '.$e->getMessage(),
            ], 500);
        }
    }

    public function download(Request $request)
    {
        $validated = $request->validate([
            'recipient' => 'required|string|max:255',
            'address' => 'required|string|max:500',
            'subject' => 'required|string|max:255',
            'body' => 'required|string|max:5000',
        ]);

        $data = array_merge($validated, [
            'date' => now()->format('F d, Y'),
        ]);

        if ($request->query('format') === 'docx' || $request->query('format') === 'doc') {
            $html = view('pdf.loi_template', $data)->render();

            return response($html)
                ->header('Content-Type', 'application/msword')
                ->header('Content-Disposition', 'attachment; filename="Letter_of_Intent.doc"');
        }

        $pdf = Pdf::loadView('pdf.loi_template', $data)
            ->setPaper('a4', 'portrait')
            ->setOption('isRemoteEnabled', false)
            ->setOption('isHtml5ParserEnabled', true);

        return $pdf->download('Letter_of_Intent.pdf');
    }

    public function cancelLoi(Request $request)
    {
        try {
            // Check if user has vendor relationship
            if (! Auth::user()->vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor record not found for this user',
                ], 403);
            }

            $vendor = Auth::user()->vendor;
            $vendorId = $vendor->vendor_id;

            // Find the LOI record
            $loi = LetterOfIntent::where('vendor_id', $vendorId)
                ->where('approval_status', 'pending')
                ->first();

            if (! $loi) {
                return response()->json([
                    'success' => false,
                    'message' => 'No pending LOI found to cancel',
                ], 404);
            }

            return DB::transaction(function () use ($loi, $vendor) {
                // Delete the file from storage
                if (Storage::disk('public')->exists($loi->file_path)) {
                    Storage::disk('public')->delete($loi->file_path);
                }
                if (Storage::disk('local')->exists($loi->file_path)) {
                    Storage::disk('local')->delete($loi->file_path);
                }

                // Mark as cancelled instead of deleting to maintain audit trail
                $loi->update([
                    'approval_status' => 'cancelled',
                    'reviewed_by' => null,
                    'review_date' => null,
                ]);

                // Release reserved stall if vendor has pending rental
                $pendingRentals = $vendor->stallRentals()->where('rental_status', 'pending')->get();
                foreach ($pendingRentals as $rental) {
                    if ($rental->stall) {
                        $rental->stall->update(['status' => 'available']);
                    }
                    $rental->update(['rental_status' => 'terminated']);
                }

                return response()->json([
                    'success' => true,
                    'message' => 'LOI cancelled successfully',
                ]);
            });
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to cancel LOI: '.$e->getMessage(),
            ], 500);
        }
    }

    public function resubmitLoi(Request $request)
    {
        try {
            // Check if user has vendor relationship
            if (! Auth::user()->vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor record not found for this user',
                ], 403);
            }

            $vendorId = Auth::user()->vendor->vendor_id;

            // Find existing LOI (pending or cancelled)
            $existingLoi = LetterOfIntent::where('vendor_id', $vendorId)
                ->whereIn('approval_status', ['pending', 'cancelled'])
                ->first();

            if (! $existingLoi) {
                return response()->json([
                    'success' => false,
                    'message' => 'No LOI found to resubmit',
                ], 404);
            }

            return DB::transaction(function () use ($existingLoi) {
                // Delete the old file from storage
                if (Storage::disk('public')->exists($existingLoi->file_path)) {
                    Storage::disk('public')->delete($existingLoi->file_path);
                }
                if (Storage::disk('local')->exists($existingLoi->file_path)) {
                    Storage::disk('local')->delete($existingLoi->file_path);
                }

                // Delete the old record
                $existingLoi->delete();

                return response()->json([
                    'success' => true,
                    'message' => 'LOI cleared for resubmission',
                ]);
            });
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to clear LOI for resubmission: '.$e->getMessage(),
            ], 500);
        }
    }

    public function preview(Request $request)
    {
        $validated = $request->validate([
            'recipient' => 'required|string|max:255',
            'address' => 'required|string|max:500',
            'subject' => 'required|string|max:255',
            'body' => 'required|string|max:5000',
        ]);

        $data = array_merge($validated, [
            'date' => now()->format('F d, Y'),
        ]);

        $pdf = Pdf::loadView('pdf.loi_template', $data)
            ->setPaper('a4', 'portrait')
            ->setOption('isRemoteEnabled', false)
            ->setOption('isHtml5ParserEnabled', true);

        return $pdf->stream('Letter_of_Intent.pdf');
    }
}
