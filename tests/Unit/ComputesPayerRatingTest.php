<?php

use App\Concerns\ComputesPayerRating;
use App\Models\RentalBill;
use App\Models\StallRental;
use App\Models\Vendor;

class PayerRatingTestDummy
{
    use ComputesPayerRating;

    public function testRating(Vendor $vendor): string
    {
        return $this->computePayerRating($vendor);
    }
}

test('computes neutral rating when vendor has no rentals', function () {
    $dummy = new PayerRatingTestDummy;
    $vendor = new Vendor;
    $vendor->setRelation('stallRentals', collect());

    expect($dummy->testRating($vendor))->toBe('neutral');
});

test('computes neutral rating for freshly imported vendor with unpaid rental and no bills', function () {
    $dummy = new PayerRatingTestDummy;
    $vendor = new Vendor;

    $rental = new StallRental(['payment_status' => 'unpaid']);
    $rental->setRelation('rentalBills', collect());

    $vendor->setRelation('stallRentals', collect([$rental]));

    expect($dummy->testRating($vendor))->toBe('neutral');
});

test('computes bad rating for vendor with overdue rental even without bills', function () {
    $dummy = new PayerRatingTestDummy;
    $vendor = new Vendor;

    $rental = new StallRental(['payment_status' => 'overdue']);
    $rental->setRelation('rentalBills', collect());

    $vendor->setRelation('stallRentals', collect([$rental]));

    expect($dummy->testRating($vendor))->toBe('bad');
});

test('computes good rating for vendor with paid rentals and no bills', function () {
    $dummy = new PayerRatingTestDummy;
    $vendor = new Vendor;

    $rental = new StallRental(['payment_status' => 'paid']);
    $rental->setRelation('rentalBills', collect());

    $vendor->setRelation('stallRentals', collect([$rental]));

    expect($dummy->testRating($vendor))->toBe('good');
});

test('computes bad rating when vendor has any overdue bill', function () {
    $dummy = new PayerRatingTestDummy;
    $vendor = new Vendor;

    $rental = new StallRental(['payment_status' => 'unpaid']);
    $bill1 = new RentalBill(['status' => 'paid']);
    $bill2 = new RentalBill(['status' => 'overdue']);
    $rental->setRelation('rentalBills', collect([$bill1, $bill2]));

    $vendor->setRelation('stallRentals', collect([$rental]));

    expect($dummy->testRating($vendor))->toBe('bad');
});

test('computes good rating when vendor has 80% or more paid bills and no overdue', function () {
    $dummy = new PayerRatingTestDummy;
    $vendor = new Vendor;

    $rental = new StallRental(['payment_status' => 'paid']);
    $bills = collect([
        new RentalBill(['status' => 'paid']),
        new RentalBill(['status' => 'paid']),
        new RentalBill(['status' => 'paid']),
        new RentalBill(['status' => 'paid']),
        new RentalBill(['status' => 'pending']),
    ]);
    $rental->setRelation('rentalBills', $bills);

    $vendor->setRelation('stallRentals', collect([$rental]));

    expect($dummy->testRating($vendor))->toBe('good');
});
