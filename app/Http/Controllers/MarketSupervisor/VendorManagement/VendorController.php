<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Staff;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\VendorRejectedAlert;
use App\Services\VendorQrCodeService;
use Illuminate\Contracts\Database\Query\Expression;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class VendorController extends Controller
{
    /**
     * Display a listing of vendors.
     */
    public function index(Request $request)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        // Start with base query - only vendors, with left join to include vendors without vendor records
        // Get the most recent valid/active rental application per vendor to avoid duplicates
        // (Excludes cancelled/rejected applications so lost/rejected applicants do not show as assigned to that stall)
        $latestRentalApps = DB::table('rental_applications')
            ->select('vendor_id', DB::raw('MAX(created_at) as latest_created_at'))
            ->whereNotIn('application_status', ['cancelled', 'rejected'])
            ->groupBy('vendor_id');

        // Subquery: count of pending termination requests for this vendor
        $pendingTerminationSub = DB::table('stall_rentals')
            ->select('vendor_id', DB::raw('COUNT(*) as pending_termination_requests'))
            ->where('termination_request_status', 'pending')
            ->groupBy('vendor_id');

        $query = User::leftJoin('vendors', 'users.user_id', '=', 'vendors.user_id')
            ->leftJoinSub($latestRentalApps, 'latest_rental_apps', 'latest_rental_apps.vendor_id', '=', 'vendors.vendor_id')
            ->leftJoin('rental_applications', function ($join) {
                $join->on('rental_applications.vendor_id', '=', 'vendors.vendor_id')
                    ->on('rental_applications.created_at', '=', 'latest_rental_apps.latest_created_at')
                    ->whereNotIn('rental_applications.application_status', ['cancelled', 'rejected']);
            })
            ->leftJoin('stalls', 'stalls.stall_id', '=', 'rental_applications.stall_id')
            ->leftJoin('sections', 'sections.section_id', '=', 'stalls.section_id')
            ->leftJoin('establishments', 'establishments.id', '=', 'stalls.establishment_id')
            ->leftJoinSub($pendingTerminationSub, 'term_counts', 'term_counts.vendor_id', '=', 'vendors.vendor_id')
            ->where('role', UserRole::VENDOR);

        // Select only necessary lightweight columns to optimize payload and memory
        $query->select([
            'users.user_id',
            'users.username',
            'users.role',
            'users.created_at',
            'vendors.vendor_id',
            'vendors.first_name as vendor_first_name',
            'vendors.last_name as vendor_last_name',
            'vendors.email as vendor_email',
            'vendors.contact_number',
            'vendors.address',
            'vendors.birthdate',
            'vendors.sex',
            'vendors.residence',
            'vendors.civil_status',
            'vendors.occupation',
            'vendors.annual_gross_income',
            'vendors.account_status',
            'vendors.approval_status',
            'vendors.record_source',
            'vendors.loi_required_by',
            'vendors.rejection_reason',
            'vendors.qr_code',
            'vendors.qr_value',
            'stalls.stall_number',
            'stalls.status as stall_status',
            'stalls.rental_rate as stall_rental_rate',
            'sections.section_name as section_name',
            'establishments.name as establishment',
            'rental_applications.application_id',
            'rental_applications.created_at as application_created_at',
            $this->getAgeSqlExpression(),
            DB::raw('COALESCE(term_counts.pending_termination_requests, 0) as pending_termination_requests'),
        ]);

        // Eager load nested relationships with restricted columns to prevent N+1 and minimize memory
        $query->with([
            'vendor' => fn ($v) => $v->select([
                'vendor_id',
                'user_id',
                'first_name',
                'last_name',
                'email',
                'contact_number',
                'address',
                'birthdate',
                'sex',
                'residence',
                'civil_status',
                'occupation',
                'annual_gross_income',
                'account_status',
                'approval_status',
                'record_source',
                'loi_required_by',
                'rejection_reason',
                'qr_code',
                'qr_value',
            ]),
            'vendor.letterOfIntent.reviewer',
            'vendor.lettersOfIntent',
            'vendor.stallRentals' => fn ($srQuery) => $srQuery
                ->whereIn('rental_status', ['active', 'pending'])
                ->select([
                    'rental_id',
                    'vendor_id',
                    'stall_id',
                    'rental_status',
                    'monthly_rent',
                    'current_balance',
                    'start_date',
                    'end_date',
                    'occupancy_start_date',
                ])
                ->with([
                    'stall' => fn ($sq) => $sq->select(['stall_id', 'stall_number', 'establishment_id', 'section_id'])
                        ->with([
                            'establishment' => fn ($eq) => $eq->select(['id', 'name']),
                            'section' => fn ($secQ) => $secQ->select(['section_id', 'section_name']),
                        ]),
                ]),
        ]);

        // Apply search filter (search in users table, vendors table, and stall numbers)
        $rawSearch = $request->input('search');
        if (is_string($rawSearch) && trim($rawSearch) !== '') {
            $searchTerm = '%'.trim($rawSearch).'%';
            $query->where(function ($q) use ($searchTerm) {
                $q->where('vendors.email', 'like', $searchTerm)
                    ->orWhere('vendors.first_name', 'like', $searchTerm)
                    ->orWhere('vendors.last_name', 'like', $searchTerm)
                    ->orWhere('users.username', 'like', $searchTerm)
                    ->orWhere(DB::raw("CONCAT(COALESCE(vendors.first_name, ''), ' ', COALESCE(vendors.last_name, ''))"), 'like', $searchTerm)
                    ->orWhere('stalls.stall_number', 'like', $searchTerm)
                    ->orWhereExists(function ($sub) use ($searchTerm) {
                        $sub->select(DB::raw(1))
                            ->from('stall_rentals')
                            ->join('stalls as sr_stalls', 'sr_stalls.stall_id', '=', 'stall_rentals.stall_id')
                            ->whereColumn('stall_rentals.vendor_id', 'vendors.vendor_id')
                            ->where('sr_stalls.stall_number', 'like', $searchTerm);
                    });
            });
        }

        // Apply approval_status filter
        if ($request->approval_status) {
            $query->where('vendors.approval_status', $request->approval_status);
        }

        // Apply sorting by vendor's first_name (fallback to username if no vendor record)
        if ($request->sort) {
            $sortDirection = in_array(strtolower($request->sort), ['asc', 'desc']) ? strtolower($request->sort) : 'asc';
            $query->orderByRaw('CASE 
                WHEN vendors.first_name IS NOT NULL THEN vendors.first_name 
                ELSE users.username 
                END '.$sortDirection);
        } else {
            $query->orderBy('users.user_id', 'asc');
        }

        // Fetch all vendors so in-memory client-side filtering works instantaneously on all vendors
        $allVendors = $query->get();

        // Transform items to attach active_stalls and letter_of_intent
        $allVendors->transform(function ($u) {
            $rentals = $u->vendor?->stallRentals ?? collect();

            $activeStalls = $rentals
                ->where('rental_status', 'active')
                ->map(function ($sr) {
                    return [
                        'rental_id' => $sr->rental_id,
                        'stall_id' => $sr->stall_id,
                        'stall_number' => $sr->stall?->stall_number ?? 'N/A',
                        'establishment_name' => $sr->stall?->establishment?->name ?? 'N/A',
                        'monthly_rent' => (float) $sr->monthly_rent,
                        'outstanding_balance' => (float) $sr->current_balance,
                        'has_balance' => (float) $sr->current_balance > 0,
                        'start_date' => $sr->start_date ? $sr->start_date->format('M d, Y') : 'N/A',
                        'end_date' => $sr->end_date ? $sr->end_date->format('M d, Y') : 'N/A',
                    ];
                })->values()->toArray();

            $u->active_stalls = $activeStalls;
            $loi = $u->vendor?->letterOfIntent;
            if ($loi) {
                if ($loi->file_path === 'physical_loi_on_file') {
                    $loi->is_physical = true;
                    $loi->file_url = null;
                } else {
                    $loi->file_url = route('staff.vendor.loi-file', $u->user_id);
                }
            }
            $u->letter_of_intent = $loi;

            $history = $u->vendor?->lettersOfIntent ?? collect();
            $u->loi_history = $history->map(function ($item) use ($u) {
                return [
                    'loi_id' => $item->loi_id,
                    'file_name' => $item->file_name,
                    'approval_status' => $item->approval_status,
                    'rejection_reason' => $item->rejection_reason,
                    'file_url' => route('staff.vendor.loi-file', $u->user_id),
                    'review_date' => $item->review_date ? $item->review_date->format('M d, Y h:i A') : null,
                    'created_at' => $item->created_at ? $item->created_at->format('M d, Y h:i A') : null,
                ];
            })->values()->toArray();

            return $u;
        });

        // Check if this is an API request from our React component
        $isApiRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' &&
            $request->header('Accept') === 'application/json';

        if ($isApiRequest) {
            return response()->json([
                'vendors' => $allVendors,
            ]);
        }

        // For regular page requests, return the Inertia page with all initial vendors
        return Inertia::render('Market-Supervisor/Manage-vendors/Index', [
            'initialVendors' => [
                'data' => $allVendors,
            ],
        ]);
    }

    /**
     * Display the specified vendor.
     */
    public function show(Request $request, string $id)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR && $auth->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        $user = User::with([
            'vendor',
            'vendor.letterOfIntent.reviewer',
            'vendor.lettersOfIntent',
            'vendor.stallRentals' => fn ($srQuery) => $srQuery
                ->whereIn('rental_status', ['active', 'pending'])
                ->with(['stall.establishment', 'stall.section']),
        ])
            ->leftJoin('vendors', 'users.user_id', '=', 'vendors.user_id')
            ->leftJoin('rental_applications', function ($join) {
                $join->on('rental_applications.vendor_id', '=', 'vendors.vendor_id')
                    ->whereNotIn('rental_applications.application_status', ['cancelled', 'rejected']);
            })
            ->leftJoin('stalls', 'stalls.stall_id', '=', 'rental_applications.stall_id')
            ->leftJoin('sections', 'sections.section_id', '=', 'stalls.section_id')
            ->leftJoin('establishments', 'establishments.id', '=', 'stalls.establishment_id')
            ->where('role', UserRole::VENDOR)
            ->where(function ($query) use ($id) {
                $query->where('users.user_id', $id)
                    ->orWhere('vendors.vendor_id', $id);
            })
            ->select(
                'users.*',
                'vendors.vendor_id',
                'vendors.contact_number',
                'vendors.first_name as vendor_first_name',
                'vendors.last_name as vendor_last_name',
                'vendors.address',
                'vendors.birthdate',
                'vendors.sex',
                'vendors.residence',
                'vendors.civil_status',
                'vendors.occupation',
                'vendors.annual_gross_income',
                'vendors.account_status',
                'vendors.approval_status',
                'vendors.record_source',
                'vendors.loi_required_by',
                'vendors.rejection_reason',
                'vendors.qr_code',
                'vendors.qr_value',
                'stalls.stall_number',
                'stalls.status as stall_status',
                'stalls.rental_rate as stall_rental_rate',
                'sections.section_name as section_name',
                'establishments.name as establishment',
                'rental_applications.application_id',
                'rental_applications.created_at as application_created_at',
                'rental_applications.application_status as rental_status',
                $this->getAgeSqlExpression()
            )
            ->firstOrFail();

        $rentals = $user->vendor?->stallRentals ?? collect();

        $activeStalls = $rentals
            ->where('rental_status', 'active')
            ->map(function ($sr) {
                return [
                    'rental_id' => $sr->rental_id,
                    'stall_id' => $sr->stall_id,
                    'stall_number' => $sr->stall?->stall_number ?? 'N/A',
                    'establishment_name' => $sr->stall?->establishment?->name ?? 'N/A',
                    'monthly_rent' => (float) $sr->monthly_rent,
                    'outstanding_balance' => (float) $sr->current_balance,
                    'has_balance' => (float) $sr->current_balance > 0,
                    'start_date' => $sr->start_date ? $sr->start_date->format('M d, Y') : 'N/A',
                    'end_date' => $sr->end_date ? $sr->end_date->format('M d, Y') : 'N/A',
                ];
            })->values()->toArray();

        $pendingTerm = $rentals
            ->where('termination_request_status', 'pending')
            ->first();

        $pendingTerminationRequest = $pendingTerm ? [
            'rental_id' => $pendingTerm->rental_id,
            'stall_id' => $pendingTerm->stall_id,
            'stall_number' => $pendingTerm->stall?->stall_number ?? 'N/A',
            'vendor_name' => trim(($user->vendor?->first_name ?? $user->first_name ?? '').' '.($user->vendor?->last_name ?? $user->last_name ?? '')),
            'vendor_id' => $user->vendor?->vendor_id ?? $user->user_id,
            'requested_at' => $pendingTerm->termination_requested_at ? $pendingTerm->termination_requested_at->format('M d, Y g:i A') : 'N/A',
            'reason' => $pendingTerm->termination_reason ?? 'voluntary',
            'notes' => $pendingTerm->termination_notes,
            'outstanding_balance' => (float) $pendingTerm->current_balance,
        ] : null;

        $user->active_stalls = $activeStalls;
        $user->pending_termination_request = $pendingTerminationRequest;
        $loi = $user->vendor?->letterOfIntent;
        if ($loi) {
            if ($loi->file_path === 'physical_loi_on_file') {
                $loi->is_physical = true;
                $loi->file_url = null;
            } else {
                $loi->is_physical = false;
                $loi->file_url = route('staff.vendor.loi-file', $user->user_id);
            }
        }
        $user->letter_of_intent = $loi;

        $history = $user->vendor?->lettersOfIntent ?? collect();
        $user->loi_history = $history->map(function ($item) use ($user) {
            return [
                'loi_id' => $item->loi_id,
                'file_name' => $item->file_name,
                'approval_status' => $item->approval_status,
                'rejection_reason' => $item->rejection_reason,
                'file_url' => route('staff.vendor.loi-file', $user->user_id),
                'review_date' => $item->review_date ? $item->review_date->format('M d, Y h:i A') : null,
                'created_at' => $item->created_at ? $item->created_at->format('M d, Y h:i A') : null,
            ];
        })->values()->toArray();

        if ($request->wantsJson() || $request->ajax() || $request->header('X-Requested-With') === 'XMLHttpRequest') {
            return response()->json($user);
        }

        return redirect()->route('market-supervisor.manage-vendors.index', ['viewVendorId' => $id]);
    }

    /**
     * Reject the vendor's letter of intent.
     */
    public function rejectLetterOfIntent(Request $request, string $id)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            return response()->json(['error' => 'Unauthorized action.'], 403);
        }

        try {
            $request->validate([
                'loi_id' => 'required|integer|exists:letter_of_intent,loi_id',
                'rejection_reason' => 'required|string|min:10|max:1000',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        }

        $vendor = User::with(['vendor', 'vendor.letterOfIntent'])
            ->where('role', UserRole::VENDOR)
            ->findOrFail($id);

        // Verify that the loi_id belongs to this vendor
        if (! $vendor->vendor || ! $vendor->vendor->letterOfIntent || $vendor->vendor->letterOfIntent->loi_id != $request->loi_id) {
            return response()->json([
                'success' => false,
                'error' => 'Letter of Intent not found for this vendor',
            ], 404);
        }

        // Use database transaction to ensure data consistency
        try {
            DB::transaction(function () use ($vendor, $request, $auth) {
                // Update vendor status and rejection reason
                if ($vendor->vendor) {
                    $vendor->vendor->update([
                        'approval_status' => 'rejected',
                        'rejection_reason' => $request->rejection_reason,
                    ]);
                }

                // Update letter of intent status to rejected instead of hard-deleting
                if ($vendor->vendor && $vendor->vendor->letterOfIntent) {
                    $staff = Staff::where('user_id', $auth->user_id)->first();
                    $vendor->vendor->letterOfIntent->update([
                        'approval_status' => 'rejected',
                        'reviewed_by' => $staff?->staff_id,
                        'review_date' => now(),
                    ]);
                }

                // Send database notification to vendor about rejection
                $vendorName = $vendor->vendor->first_name.' '.$vendor->vendor->last_name;
                $rejectionReason = $request->rejection_reason ?: 'Your letter of intent was not approved. Please review requirements and submit a new one.';

                $vendor->notify(new VendorRejectedAlert($vendorName, $rejectionReason));

                Log::info('Vendor rejection database notification sent', [
                    'vendor_id' => $vendor->user_id,
                    'vendor_name' => $vendorName,
                    'rejection_reason' => $rejectionReason,
                ]);
            });

            // Return JSON response for API compatibility
            return response()->json([
                'success' => true,
                'message' => 'Letter of intent rejected successfully',
            ]);
        } catch (\Exception $e) {
            Log::error('Error rejecting letter of intent: '.$e->getMessage(), [
                'vendor_id' => $id,
                'loi_id' => $request->loi_id,
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'success' => false,
                'error' => 'Failed to reject letter of intent. Please try again.',
            ], 500);
        }
    }

    /**
     * Get database-compatible age calculation SQL expression.
     */
    private function getAgeSqlExpression(): Expression
    {
        $driver = DB::connection()->getDriverName();
        $sql = $driver === 'sqlite'
            ? "CAST(strftime('%Y', 'now') - strftime('%Y', vendors.birthdate) AS INTEGER) as age"
            : 'TIMESTAMPDIFF(YEAR, vendors.birthdate, CURDATE()) as age';

        return DB::raw($sql);
    }

    /**
     * Return direct SVG response for a vendor's QR code pass.
     * Accessible by Market Supervisor, Market Head, RCC, and Admin.
     */
    public function qrImage(string $id)
    {
        $vendor = Vendor::where('vendor_id', $id)
            ->orWhere('user_id', $id)
            ->first();

        if (! $vendor) {
            abort(404, 'Vendor not found');
        }

        $qrCodeService = app(VendorQrCodeService::class);
        $fileName = $qrCodeService->ensureQrCode($vendor);

        if (! $fileName) {
            abort(404, 'QR code not found');
        }

        $filePath = storage_path('app/public/qrcodes/'.$fileName);

        if (! file_exists($filePath)) {
            abort(404, 'QR code file missing');
        }

        return response()->file($filePath, [
            'Content-Type' => 'image/svg+xml',
            'Cache-Control' => 'no-cache, private',
        ]);
    }

    /**
     * Return direct file response (stream) for a vendor's Letter of Intent.
     * Accessible by Market Supervisor, Market Head, RCC, and Admin.
     */
    public function loiFile(string $id)
    {
        $vendor = Vendor::with('letterOfIntent')
            ->where('vendor_id', $id)
            ->orWhere('user_id', $id)
            ->first();

        if (! $vendor || ! $vendor->letterOfIntent) {
            abort(404, 'Letter of intent not found.');
        }

        $loi = $vendor->letterOfIntent;
        $filePath = $loi->file_path;

        // Check storage/app/public
        $fullPath = storage_path('app/public/'.$filePath);
        if (! file_exists($fullPath)) {
            // Also check storage/app/
            $fullPath = storage_path('app/'.$filePath);
        }

        // Also check if in public/storage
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
