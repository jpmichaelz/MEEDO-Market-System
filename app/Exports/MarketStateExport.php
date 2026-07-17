<?php

namespace App\Exports;

use App\Models\Stall;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class MarketStateExport implements FromCollection, ShouldAutoSize, WithHeadings, WithMapping, WithStyles
{
    /**
     * @return Collection
     */
    public function collection()
    {
        return Stall::with([
            'section',
            'establishment',
            'stallRentals.vendor',
            'rentalApplications',
        ])->get();
    }

    public function headings(): array
    {
        return [
            'Stall ID',
            'Stall Number',
            'Section',
            'Establishment',
            'Current Status',
            'Current Vendor',
            'Current Rental Start Date',
            'Current Rental End Date',
            'Rental Application Status',
            'Rental Application Submitted At',
            'Rental Application Reviewed At',
            'New Vendor First Name',
            'New Vendor Last Name',
            'New Vendor Email',
            'New Vendor Contact Number',
            'New Vendor Address',
        ];
    }

    /**
     * @var Stall
     */
    public function map($stall): array
    {
        $currentRental = $stall->current_rental;
        $currentVendorName = $currentRental ? $currentRental->vendor->full_name : 'N/A';

        // Get the most recent rental application for this stall
        $latestApplication = $stall->rentalApplications()->latest()->first();

        return [
            $stall->stall_id,
            $stall->stall_number,
            $stall->section ? $stall->section->section_name : 'N/A',
            $stall->establishment ? $stall->establishment->name : 'N/A',
            $stall->status,
            $currentVendorName,
            $currentRental?->start_date?->toDateString(),
            $currentRental?->end_date?->toDateString(),
            $latestApplication?->application_status,
            $latestApplication?->submitted_at?->toDateTimeString(),
            $latestApplication?->reviewed_at?->toDateTimeString(),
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
            1 => ['font' => ['bold' => true]],
        ];
    }
}
