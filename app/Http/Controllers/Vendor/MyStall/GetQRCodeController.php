<?php

namespace App\Http\Controllers\Vendor\MyStall;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GetQRCodeController extends Controller
{
    //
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

        // Check if QR code exists
        if (! $vendor->qr_code) {
            return response()->json([
                'message' => 'QR code not found',
            ], 404);
        }

        return response()->json([
            'qr_code' => asset('storage/qrcodes/'.$vendor->qr_code),
        ], 200);

    }
}
