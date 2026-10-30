<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Http\Controllers\Controller;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\Concerns\FormatsPaymentRecords;
use App\Models\Vendor;
use Illuminate\Http\JsonResponse;

class GetVendorPaymentsController extends Controller
{
    use FormatsPaymentRecords;

    /**
     * Get payment transaction records for a specific vendor (JSON endpoint for QR Scanner).
     */
    public function __invoke($vendorId): JsonResponse
    {
        $identifier = trim(urldecode((string) $vendorId));

        if (empty($identifier)) {
            return response()->json([
                'vendor' => null,
                'payments' => [],
                'hasPendingSecurityDeposit' => false,
                'message' => 'Empty vendor identifier provided.',
            ], 400);
        }

        // Clean common prefixes (e.g. "vendor_1.svg" -> 1, "VND-000002" -> 2, "vendor-1" -> 1)
        $cleanNumericId = null;
        $hasExplicitVendorPrefix = false;
        if (preg_match('/^(?:vendor[_-]|vnd[_-]|rnt[_-])0*(\d+)(?:\.svg)?$/i', $identifier, $matches)) {
            $cleanNumericId = (int) $matches[1];
            $hasExplicitVendorPrefix = true;
        } elseif (is_numeric($identifier)) {
            $cleanNumericId = (int) $identifier;
        }

        $baseQuery = Vendor::with([
            'user',
            'stallRentals' => function ($query) {
                $query->whereIn('rental_status', ['active', 'pending'])
                    ->with([
                        'stall.section',
                        'stall.establishment',
                        'rentalBills',
                        'rentalPayments' => function ($pq) {
                            $pq->with('recordedBy');
                        },
                    ]);
            },
        ]);

        $vendor = null;

        // 1. Explicit vendor ID lookup (only if vendor/vnd/rnt prefix was provided)
        if ($hasExplicitVendorPrefix && $cleanNumericId !== null) {
            $vendor = (clone $baseQuery)->where('vendor_id', $cleanNumericId)->first();
        }

        // 2. Primary Stall Lookup: If user typed stall number, numeric stall identifier, or stall name/establishment
        if (! $vendor) {
            // A. Exact stall number match
            $vendor = (clone $baseQuery)->whereHas('stallRentals', function ($rq) use ($identifier) {
                $rq->whereHas('stall', function ($sq) use ($identifier) {
                    $sq->where('stall_number', $identifier);
                });
            })->first();

            // Direct vendor ID lookup before fuzzy/wildcard stall matching
            if (! $vendor && $cleanNumericId !== null) {
                $vendor = (clone $baseQuery)->where('vendor_id', $cleanNumericId)->first();
            }

            // B. If numeric (e.g. "1"), check stalls ending in that number (e.g. "MARKET-1", "LC6-01", "1", "001") or stall_id
            if (! $vendor && $cleanNumericId !== null) {
                $numericMatches = (clone $baseQuery)->whereHas('stallRentals', function ($rq) use ($cleanNumericId) {
                    $rq->whereHas('stall', function ($sq) use ($cleanNumericId) {
                        $sq->where('stall_number', (string) $cleanNumericId)
                            ->orWhere('stall_number', str_pad((string) $cleanNumericId, 2, '0', STR_PAD_LEFT))
                            ->orWhere('stall_number', str_pad((string) $cleanNumericId, 3, '0', STR_PAD_LEFT))
                            ->orWhere('stall_number', 'like', "%-{$cleanNumericId}")
                            ->orWhere('stall_number', 'like', '%-'.str_pad((string) $cleanNumericId, 2, '0', STR_PAD_LEFT))
                            ->orWhere('stall_number', 'like', '%-'.str_pad((string) $cleanNumericId, 3, '0', STR_PAD_LEFT))
                            ->orWhere('stall_id', $cleanNumericId);
                    });
                })->take(5)->get();

                if ($numericMatches->count() > 1) {
                    $matchedStalls = $numericMatches->flatMap(function ($v) {
                        return $v->stallRentals->map(function ($r) use ($v) {
                            $stallNum = $r->stall?->stall_number ?? 'N/A';
                            $vName = $v->first_name ? "{$v->first_name} {$v->last_name}" : ($v->user->username ?? 'Vendor');

                            return "{$stallNum} ({$vName})";
                        });
                    })->unique()->take(3)->implode(', ');

                    return response()->json([
                        'vendor' => null,
                        'payments' => [],
                        'hasPendingSecurityDeposit' => false,
                        'message' => "Ambiguous stall query '{$identifier}': matches multiple stalls [{$matchedStalls}]. Please enter the full stall code (e.g. LC6-01) or vendor full name.",
                    ], 422);
                }

                $vendor = $numericMatches->first();
            }

            // C. Partial stall number or establishment/section name match (e.g. "Lambago")
            if (! $vendor && mb_strlen($identifier) >= 2) {
                $vendor = (clone $baseQuery)->whereHas('stallRentals', function ($rq) use ($identifier) {
                    $rq->whereHas('stall', function ($sq) use ($identifier) {
                        $sq->where('stall_number', 'like', "{$identifier}%")
                            ->orWhere('stall_number', 'like', "%{$identifier}%")
                            ->orWhereHas('establishment', fn ($eq) => $eq->where('name', 'like', "%{$identifier}%"))
                            ->orWhereHas('section', fn ($seq) => $seq->where('section_name', 'like', "%{$identifier}%"));
                    });
                })->first();
            }
        }

        // 3. Fallback: Numeric vendor_id (e.g. when no stall matched numeric input)
        if (! $vendor && $cleanNumericId !== null) {
            $vendor = (clone $baseQuery)->where('vendor_id', $cleanNumericId)->first();
        }

        // 4. Fallback: Numeric user_id
        if (! $vendor && $cleanNumericId !== null) {
            $vendor = (clone $baseQuery)->where('user_id', $cleanNumericId)->first();
        }

        // 5. Lookup by username
        if (! $vendor) {
            $vendor = (clone $baseQuery)->whereHas('user', function ($uq) use ($identifier) {
                $uq->where('username', $identifier);
            })->first();
        }

        // 6. Lookup by email
        if (! $vendor) {
            $vendor = (clone $baseQuery)->where('email', $identifier)->first();
        }

        // 7. Lookup by qr_code filename or qr_value contents
        if (! $vendor) {
            $vendor = (clone $baseQuery)
                ->where(function ($q) use ($identifier, $cleanNumericId) {
                    $q->where('qr_code', $identifier)
                        ->orWhere('qr_code', 'vendor_'.$identifier.'.svg')
                        ->orWhere('qr_value', 'like', '%"username":"'.$identifier.'"%');

                    // Without a numeric id the pattern would be '"vendor_id":' and match every vendor.
                    if ($cleanNumericId !== null) {
                        $q->orWhere('qr_value', 'like', '%"vendor_id":'.$cleanNumericId.'%');
                    }
                })
                ->first();
        }

        // 8. Lookup by rental reference ID
        if (! $vendor && $cleanNumericId !== null) {
            $vendor = (clone $baseQuery)->whereHas('stallRentals', function ($rq) use ($cleanNumericId) {
                $rq->where('rental_id', $cleanNumericId);
            })->first();
        }

        // 9. Lookup by contact number
        if (! $vendor) {
            $vendor = (clone $baseQuery)->where('contact_number', $identifier)->first();
        }

        // Check if vendor exists in trashed/archived state
        if (! $vendor) {
            $archivedVendor = Vendor::onlyTrashed()
                ->where('vendor_id', $cleanNumericId)
                ->orWhere('user_id', $cleanNumericId)
                ->first();

            if ($archivedVendor) {
                return response()->json([
                    'vendor' => null,
                    'payments' => [],
                    'hasPendingSecurityDeposit' => false,
                    'message' => "Vendor record (#{$archivedVendor->vendor_id}) is archived / inactive.",
                ], 404);
            }

            return response()->json([
                'vendor' => null,
                'payments' => [],
                'hasPendingSecurityDeposit' => false,
                'message' => "Vendor identifier '{$identifier}' was not found in the records.",
            ], 404);
        }

        $report = [];
        $hasPendingSecurityDeposit = false;
        $hasOverdue = false;
        $totalBalance = 0.0;

        foreach ($vendor->stallRentals as $rental) {
            $formatted = $this->formatRentalReportItem($rental, $vendor);
            $report[] = $formatted['item'];

            if ($formatted['isPendingDeposit']) {
                $hasPendingSecurityDeposit = true;
            }

            if ($formatted['paymentStatus'] === 'overdue') {
                $hasOverdue = true;
            }

            $totalBalance += (float) ($formatted['item']['balance'] ?? 0);
        }

        $isFullyPaid = count($report) > 0 && ! $hasPendingSecurityDeposit && ! $hasOverdue && $totalBalance <= 0 && collect($report)->every(
            fn ($p) => in_array($p['status'], ['completed', 'advance']) && (float) ($p['balance'] ?? 0) <= 0
        );

        $statusSummary = 'no_rentals';
        if ($hasPendingSecurityDeposit) {
            $statusSummary = 'security_deposit_required';
        } elseif ($hasOverdue) {
            $statusSummary = 'overdue';
        } elseif ($isFullyPaid) {
            $statusSummary = 'good_standing';
        } elseif (count($report) > 0) {
            $statusSummary = 'pending_payment';
        }

        return response()->json([
            'vendor' => [
                'vendor_id' => $vendor->vendor_id,
                'user_id' => $vendor->user_id,
                'vendor_name' => trim($vendor->first_name.' '.$vendor->last_name) ?: ($vendor->user?->username ?? 'Vendor'),
                'username' => $vendor->user?->username ?? null,
                'email' => $vendor->email,
                'contact_number' => $vendor->contact_number,
                'account_status' => $vendor->account_status,
                'approval_status' => $vendor->approval_status,
            ],
            'payments' => $report,
            'hasPendingSecurityDeposit' => $hasPendingSecurityDeposit,
            'hasOverdue' => $hasOverdue,
            'isFullyPaid' => $isFullyPaid,
            'totalBalance' => $totalBalance,
            'statusSummary' => $statusSummary,
        ]);
    }
}
