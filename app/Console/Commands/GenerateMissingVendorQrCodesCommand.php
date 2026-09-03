<?php

namespace App\Console\Commands;

use App\Models\Vendor;
use App\Services\VendorQrCodeService;
use Illuminate\Console\Command;

class GenerateMissingVendorQrCodesCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'vendors:generate-qr {--force : Re-generate QR codes even if they already exist} {--clean : Remove orphaned QR files that do not belong to any vendor}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Generate QR codes and SVG files for all vendors who are missing them, and optionally clean orphaned files';

    /**
     * Execute the console command.
     */
    public function handle(VendorQrCodeService $qrCodeService): int
    {
        $this->info('Checking vendor QR codes...');

        $vendors = Vendor::with('user')->get();
        $validFileNames = [];
        $count = 0;

        foreach ($vendors as $vendor) {
            $force = $this->option('force');
            $fileName = 'vendor_' . $vendor->vendor_id . '.svg';
            $validFileNames[] = $fileName;
            $filePath = storage_path('app/public/qrcodes/' . $fileName);

            if ($force || empty($vendor->qr_code) || ! file_exists($filePath)) {
                $qrCodeService->ensureQrCode($vendor);
                $count++;
                $this->line("  ✓ Generated QR code for vendor #{$vendor->vendor_id} ({$vendor->first_name} {$vendor->last_name})");
            }
        }

        // Clean orphaned QR files if requested
        if ($this->option('clean')) {
            $qrcodesDir = storage_path('app/public/qrcodes');
            if (is_dir($qrcodesDir)) {
                $files = glob($qrcodesDir . '/vendor_*.svg');
                $cleaned = 0;
                foreach ($files as $file) {
                    $basename = basename($file);
                    if (! in_array($basename, $validFileNames)) {
                        @unlink($file);
                        $cleaned++;
                        $this->line("  ✗ Removed orphaned QR file: {$basename}");
                    }
                }
                if ($cleaned > 0) {
                    $this->info("Cleaned {$cleaned} orphaned QR file(s).");
                }
            }
        }

        $this->info("Completed! Generated/verified QR codes for {$count} vendor(s).");

        return Command::SUCCESS;
    }
}
