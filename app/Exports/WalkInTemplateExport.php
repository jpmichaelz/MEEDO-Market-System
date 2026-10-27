<?php

namespace App\Exports;

use App\Models\Stall;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class WalkInTemplateExport implements WithMultipleSheets
{
    public function sheets(): array
    {
        return [
            new WalkInSampleSheetExport,
            new AvailableStallsSheetExport,
        ];
    }
}

class WalkInSampleSheetExport implements FromCollection, ShouldAutoSize, WithHeadings, WithStyles, WithTitle
{
    public function title(): string
    {
        return 'Walk-in Template';
    }

    public function collection(): Collection
    {
        return collect([
            [
                'first_name' => 'Juan',
                'middle_name' => 'Protacio',
                'last_name' => 'Dela Cruz',
                'email' => 'juan.delacruz@example.com',
                'contact_number' => '09171234567',
                'address' => 'Poblacion, Balingasag, Misamis Oriental',
                'birthdate' => '1990-05-15',
                'sex' => 'Male',
                'residence' => 'Poblacion',
                'civil_status' => 'Married',
                'occupation' => 'Retailer',
                'annual_gross_income' => '120000',
                'stall_number' => 'A-01',
                'rental_start_date' => now()->toDateString(),
                'rental_end_date' => now()->addYear()->toDateString(),
                'paper_loi_verified' => 'Yes',
                'security_deposit_paid' => 'Yes',
                'security_deposit_or_number' => '5019981 B',
            ],
            [
                'first_name' => 'Maria',
                'middle_name' => 'Clara',
                'last_name' => 'Santos',
                'email' => '', // optional, can be left blank
                'contact_number' => '09189876543',
                'address' => 'Hermano, Balingasag, Misamis Oriental',
                'birthdate' => '1995-10-20',
                'sex' => 'Female',
                'residence' => 'Hermano',
                'civil_status' => 'Single',
                'occupation' => 'Fish Vendor',
                'annual_gross_income' => '96000',
                'stall_number' => 'B-02',
                'rental_start_date' => now()->toDateString(),
                'rental_end_date' => now()->addYear()->toDateString(),
                'paper_loi_verified' => 'No',
                'security_deposit_paid' => 'No',
                'security_deposit_or_number' => '',
            ],
        ]);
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
            'security_deposit_paid',
            'security_deposit_or_number',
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

class AvailableStallsSheetExport implements FromCollection, ShouldAutoSize, WithHeadings, WithMapping, WithStyles, WithTitle
{
    public function title(): string
    {
        return 'Available Stalls';
    }

    public function collection(): Collection
    {
        return Stall::query()
            ->where('status', 'available')
            ->with(['section', 'establishment'])
            ->orderBy('stall_number')
            ->get();
    }

    public function headings(): array
    {
        return [
            'Stall Number',
            'Section',
            'Establishment',
            'Rental Rate (PHP)',
            'Status',
        ];
    }

    /**
     * @param  Stall  $stall
     */
    public function map($stall): array
    {
        return [
            $stall->stall_number,
            $stall->section?->section_name ?? 'N/A',
            $stall->establishment?->name ?? 'N/A',
            number_format((float) ($stall->rental_rate ?? 0), 2),
            ucfirst($stall->status),
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => '065F46']],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'ECFDF5'],
                ],
            ],
        ];
    }
}
