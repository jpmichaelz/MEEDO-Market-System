<?php

namespace App\Http\Controllers\Vendor\MyStall;

use App\Http\Controllers\Controller;
use App\Services\VendorQrCodeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GetQRCodeController extends Controller
{
    public function __construct(
        private VendorQrCodeService $qrCodeService
    ) {}

    public function __invoke(Request $request)
    {
        $user = Auth::user();

        // Check vendor if exists
        $vendor = $user->vendor;

        if (! $vendor) {
            return response()->json([
                'message' => 'Vendor not found',
            ], 404);
        }

        // Ensure QR code exists on disk and in database
        $qrFileName = $this->qrCodeService->ensureQrCode($vendor);

        if (! $qrFileName) {
            return response()->json([
                'message' => 'QR code could not be generated',
            ], 500);
        }

        return response()->json([
            'qr_code' => asset('storage/qrcodes/' . $qrFileName),
        ], 200);
    }
}
