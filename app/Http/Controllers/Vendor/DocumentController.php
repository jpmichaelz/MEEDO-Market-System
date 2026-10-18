<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use App\Models\LetterOfIntent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DocumentController extends Controller
{
    /**
     * Display the vendor's submitted documents page.
     */
    public function index(Request $request): Response
    {
        $user = Auth::user();
        $vendor = $user?->vendor;

        if ($vendor) {
            $vendor->loadMissing('supervisor');
        }

        $loiRecords = LetterOfIntent::query()
            ->where('vendor_id', $vendor?->vendor_id)
            ->with(['reviewer'])
            ->latest('loi_id')
            ->get();

        $activeLoi = $loiRecords->first();

        $formatLoi = function (?LetterOfIntent $record) use ($vendor) {
            if (! $record) {
                return null;
            }

            $fileName = $record->file_name ?: basename($record->file_path);
            $isPdf = str_ends_with(strtolower($fileName), '.pdf') ||
                str_ends_with(strtolower($record->file_path), '.pdf');

            return [
                'loi_id' => $record->loi_id,
                'file_name' => $fileName,
                'file_path' => $record->file_path,
                'file_size' => $record->file_size,
                'formatted_size' => $this->formatBytes($record->file_size),
                'is_pdf' => $isPdf,
                'approval_status' => $record->approval_status ?? 'pending',
                'rejection_reason' => $record->approval_status === 'rejected' ? ($vendor?->rejection_reason ?? null) : null,
                'reviewer_name' => $record->reviewer_name,
                'review_date' => $record->review_date?->format('M d, Y h:i A'),
                'submitted_at' => $record->created_at?->format('M d, Y h:i A'),
                'file_url' => route('vendor.documents.file', ['id' => $record->loi_id]),
                'download_url' => route('vendor.documents.download', ['id' => $record->loi_id]),
            ];
        };

        $primaryLoi = $formatLoi($activeLoi);

        $history = $loiRecords->slice(1)->map($formatLoi)->values()->all();

        $supervisorName = $vendor?->supervisor
            ? trim("{$vendor->supervisor->first_name} {$vendor->supervisor->last_name}")
            : null;

        return Inertia::render('Vendor/Documents/Index', [
            'vendor' => [
                'vendor_id' => $vendor?->vendor_id,
                'full_name' => trim(($vendor?->first_name ?? '').' '.($vendor?->last_name ?? '')) ?: ($user?->name ?? 'Vendor'),
                'email' => $vendor?->email ?? $user?->email,
                'contact_number' => $vendor?->contact_number,
                'approval_status' => $vendor?->approval_status ?? 'approved',
                'account_status' => $vendor?->account_status ?? 'active',
                'record_source' => $vendor?->record_source ?? 'digital',
                'supervisor_name' => $supervisorName,
            ],
            'primaryDocument' => $primaryLoi,
            'history' => $history,
            'hasSubmitted' => $primaryLoi !== null,
        ]);
    }

    /**
     * Stream the document file inline for preview modal.
     */
    public function file(Request $request, ?int $id = null): BinaryFileResponse
    {
        $record = $this->resolveLoiRecord($id);
        $fullPath = $this->resolveFilePath($record->file_path);

        $mimeType = mime_content_type($fullPath) ?: 'application/octet-stream';
        $fileName = basename($record->file_name ?: $record->file_path);

        return response()->file($fullPath, [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
            'Cache-Control' => 'no-cache, private',
        ]);
    }

    /**
     * Download the submitted document file.
     */
    public function download(Request $request, ?int $id = null): BinaryFileResponse
    {
        $record = $this->resolveLoiRecord($id);
        $fullPath = $this->resolveFilePath($record->file_path);

        $fileName = basename($record->file_name ?: $record->file_path);

        return response()->download($fullPath, $fileName, [
            'Cache-Control' => 'no-cache, private',
        ]);
    }

    /**
     * Resolve and authorize the LOI record for the current vendor.
     */
    protected function resolveLoiRecord(?int $id = null): LetterOfIntent
    {
        $user = Auth::user();
        $vendor = $user?->vendor;

        if (! $vendor) {
            abort(403, 'Unauthorized vendor account.');
        }

        $query = LetterOfIntent::query()->where('vendor_id', $vendor->vendor_id);

        if ($id) {
            $record = $query->where('loi_id', $id)->first();
        } else {
            $record = $query->latest('loi_id')->first();
        }

        if (! $record || ! $record->file_path) {
            abort(404, 'Submitted document not found.');
        }

        return $record;
    }

    /**
     * Locate the physical file across storage locations.
     */
    protected function resolveFilePath(string $filePath): string
    {
        if (Storage::disk('public')->exists($filePath)) {
            return Storage::disk('public')->path($filePath);
        }

        if (Storage::disk('local')->exists($filePath)) {
            return Storage::disk('local')->path($filePath);
        }

        $locations = [
            storage_path('app/public/'.$filePath),
            storage_path('app/'.$filePath),
            public_path('storage/'.$filePath),
        ];

        foreach ($locations as $path) {
            if (file_exists($path)) {
                return $path;
            }
        }

        abort(404, 'File not found on server.');
    }

    /**
     * Format byte sizes into readable string.
     */
    protected function formatBytes(?int $bytes, int $precision = 1): string
    {
        if (! $bytes || $bytes <= 0) {
            return '—';
        }

        $units = ['B', 'KB', 'MB', 'GB'];
        $power = floor(log($bytes, 1024));
        $power = min($power, count($units) - 1);

        return round($bytes / pow(1024, $power), $precision).' '.$units[$power];
    }
}
