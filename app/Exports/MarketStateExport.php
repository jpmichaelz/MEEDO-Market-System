<?php

namespace App\Exports;

use App\Models\Stall;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class MarketStateExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize, WithStyles
{
    /**
     * @return \Illuminate\Support\Collection
     */
    public function collection()
    {
        return Stall::with(['section', 'establishment', 'stallRentals.vendor'])->get();
    }

    /**
     * @return array
     */
    public function headings(): array
    {
        return [
            'Stall ID',
            'Stall Number',
            'Section',
            'Establishment',
            'Current Status',
            'Current Vendor',
            'New Vendor First Name',
            'New Vendor Last Name',
            'New Vendor Email',
            'New Vendor Contact Number',
            'New Vendor Address',
        ];
    }

    /**
     * @var Stall $stall
     */
    public function map($stall): array
    {
        $currentRental = $stall->current_rental;
        $currentVendorName = $currentRental ? $currentRental->vendor->full_name : 'N/A';

        return [
            $stall->stall_id,
            $stall->stall_number,
            $stall->section ? $stall->section->section_name : 'N/A',
            $stall->establishment ? $stall->establishment->name : 'N/A',
            $stall->status,
            $currentVendorName,
            '', // New Vendor First Name
            '', // New Vendor Last Name
            '', // New Vendor Email
            '', // New Vendor Contact Number
            '', // New Vendor Address
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            // Style the first row as bold text.
            1    => ['font' => ['bold' => true]],
        ];
    }
}
