<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class VendorCredentialsExport implements FromCollection, ShouldAutoSize, WithHeadings, WithStyles
{
    protected array $records;

    public function __construct(array $records)
    {
        $this->records = $records;
    }

    public function collection(): Collection
    {
        return collect($this->records)->map(function ($item) {
            return [
                'full_name' => $item['full_name'] ?? 'N/A',
                'username' => $item['username'] ?? 'N/A',
                'default_password' => $item['default_password'] ?? 'password12345',
                'stall' => $item['stall'] ?? 'Unassigned',
                'contact_number' => $item['contact_number'] ?? 'N/A',
                'email' => $item['email'] ?? 'N/A',
                'approval_status' => ucfirst($item['approval_status'] ?? 'pending'),
                'created_at' => $item['created_at'] ?? now()->toDateTimeString(),
            ];
        });
    }

    public function headings(): array
    {
        return [
            'Vendor Name',
            'System Username',
            'Default Password',
            'Assigned Stall',
            'Contact Number',
            'Email Address',
            'Approval Status',
            'Date Onboarded',
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => '1E3A8A']],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'E0F2FE'],
                ],
            ],
        ];
    }
}
