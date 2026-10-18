<?php

namespace App\Services;

use App\Models\StallRental;
use App\Models\Vendor;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Support\Facades\Log;

class VendorQrCodeService
{
    /**
     * Generate or ensure the QR code SVG file and DB fields exist for a given Vendor.
     *
     * @return string Relative filename (e.g. "vendor_1.svg") or null on failure
     */
    public function ensureQrCode(Vendor $vendor): ?string
    {
        try {
            $user = $vendor->user;
            $username = $user?->username ?? 'vendor_'.$vendor->vendor_id;

            $qrValue = json_encode([
                'vendor_id' => $vendor->vendor_id,
                'user_id' => $vendor->user_id,
                'username' => $username,
                'name' => trim($vendor->first_name.' '.$vendor->last_name),
            ]);

            $fileName = 'vendor_'.$vendor->vendor_id.'.svg';
            $qrcodesDir = storage_path('app/public/qrcodes');

            if (! is_dir($qrcodesDir)) {
                mkdir($qrcodesDir, 0755, true);
            }

            $filePath = $qrcodesDir.'/'.$fileName;

            // Generate file if it doesn't exist on disk or vendor is missing qr_code
            if (! file_exists($filePath) || empty($vendor->qr_code) || empty($vendor->qr_value)) {
                $renderer = new ImageRenderer(
                    new RendererStyle(300),
                    new SvgImageBackEnd
                );

                $writer = new Writer($renderer);
                $qrCodeSvg = $writer->writeString($qrValue);

                file_put_contents($filePath, $qrCodeSvg);

                $vendor->updateQuietly([
                    'qr_value' => $qrValue,
                    'qr_code' => $fileName,
                ]);
            }

            return $fileName;
        } catch (\Throwable $e) {
            Log::error('Failed to generate vendor QR code', [
                'vendor_id' => $vendor->vendor_id ?? null,
                'error' => $e->getMessage(),
            ]);

            return $vendor->qr_code ?? null;
        }
    }

    /**
     * Generate or ensure the QR code SVG file exists for a specific StallRental.
     *
     * @return string Relative filename (e.g. "stall_rental_1.svg") or null on failure
     */
    public function ensureStallQrCode(StallRental $rental): ?string
    {
        try {
            $vendor = $rental->vendor;
            $stall = $rental->stall;
            if (! $vendor || ! $stall) {
                return null;
            }

            $user = $vendor->user;
            $username = $user?->username ?? 'vendor_'.$vendor->vendor_id;

            $qrValue = json_encode([
                'rental_id' => $rental->rental_id,
                'stall_number' => $stall->stall_number,
                'stall_id' => $stall->stall_id,
                'vendor_id' => $vendor->vendor_id,
                'user_id' => $vendor->user_id,
                'username' => $username,
                'name' => trim($vendor->first_name.' '.$vendor->last_name),
                'establishment' => $stall->establishment?->name,
            ]);

            $fileName = 'stall_rental_'.$rental->rental_id.'.svg';
            $qrcodesDir = storage_path('app/public/qrcodes');

            if (! is_dir($qrcodesDir)) {
                mkdir($qrcodesDir, 0755, true);
            }

            $filePath = $qrcodesDir.'/'.$fileName;

            // Generate file if it doesn't exist on disk
            if (! file_exists($filePath)) {
                $renderer = new ImageRenderer(
                    new RendererStyle(300),
                    new SvgImageBackEnd
                );

                $writer = new Writer($renderer);
                $qrCodeSvg = $writer->writeString($qrValue);

                file_put_contents($filePath, $qrCodeSvg);
            }

            return $fileName;
        } catch (\Throwable $e) {
            Log::error('Failed to generate stall rental QR code', [
                'rental_id' => $rental->rental_id ?? null,
                'error' => $e->getMessage(),
            ]);

            return null;
        }
    }
}
