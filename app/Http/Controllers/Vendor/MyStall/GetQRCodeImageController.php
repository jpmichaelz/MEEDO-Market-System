<?php

namespace App\Http\Controllers\Vendor\MyStall;

use App\Http\Controllers\Controller;
use App\Services\VendorQrCodeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class GetQRCodeImageController extends Controller
{
    public function __construct(
        private VendorQrCodeService $qrCodeService
    ) {}

    public function __invoke(Request $request): BinaryFileResponse
    {
        $user = Auth::user();
        $vendor = $user?->vendor;

        if (! $vendor) {
            abort(404, 'Vendor not found');
        }

        $rentalId = $request->query('rental_id');
        $stallNumber = $request->query('stall_number');

        if ($rentalId || $stallNumber) {
            $rental = $vendor->stallRentals()
                ->when($rentalId, fn ($q) => $q->where('rental_id', $rentalId))
                ->when($stallNumber, fn ($q) => $q->whereHas('stall', fn ($sq) => $sq->where('stall_number', $stallNumber)))
                ->first();

            if ($rental) {
                $fileName = $this->qrCodeService->ensureStallQrCode($rental);
                if ($fileName) {
                    $filePath = storage_path('app/public/qrcodes/'.$fileName);
                    if (file_exists($filePath)) {
                        return response()->file($filePath, [
                            'Content-Type' => 'image/svg+xml',
                            'Cache-Control' => 'no-cache, private',
                        ]);
                    }
                }
            }
        }

        $fileName = $this->qrCodeService->ensureQrCode($vendor);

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
}
