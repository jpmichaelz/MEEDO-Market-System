<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class WalkInFailedRowsExport implements FromCollection, ShouldAutoSize, WithHeadings, WithStyles
{
    protected array $records;

    public function __construct(array $records)
    {
        $this->records = $records;
    }

    public function collection(): Collection
    {
        return collect($this->records)->map(function ($item) {
            $raw = $item['raw_row'] ?? [];

            return [
                'first_name' => $raw['first_name'] ?? $item['name'] ?? '',
                'middle_name' => $raw['middle_name'] ?? '',
                'last_name' => $raw['last_name'] ?? '',
                'email' => $item['email'] !== 'N/A' && $item['email'] !== 'Auto-generated ID' ? $item['email'] : ($raw['email'] ?? ''),
                'contact_number' => $raw['contact_number'] ?? '',
                'address' => $raw['address'] ?? '',
                'birthdate' => $raw['birthdate'] ?? $raw['birth_date'] ?? $raw['dob'] ?? '',
                'sex' => $raw['sex'] ?? $raw['gender'] ?? '',
                'residence' => $raw['residence'] ?? '',
                'civil_status' => $raw['civil_status'] ?? '',
                'occupation' => $raw['occupation'] ?? '',
                'annual_gross_income' => $raw['annual_gross_income'] ?? $raw['gross_income'] ?? $raw['income'] ?? '',
                'stall_number' => $item['stall'] !== 'None' ? $item['stall'] : ($raw['stall_number'] ?? ''),
                'rental_start_date' => $raw['rental_start_date'] ?? '',
                'rental_end_date' => $raw['rental_end_date'] ?? '',
                'paper_loi_verified' => $raw['paper_loi_verified'] ?? '',
                'error_reason' => $item['reason'] ?? 'Validation failed',
            ];
        });
    }

    public function headings(): array
    {
        return [
            'first_name',
            'middle_name',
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
            'stall_number',
            'rental_start_date',
            'rental_end_date',
            'paper_loi_verified',
            'error_reason',
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => '991B1B']],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'FEE2E2'],
                ],
            ],
        ];
    }
}
