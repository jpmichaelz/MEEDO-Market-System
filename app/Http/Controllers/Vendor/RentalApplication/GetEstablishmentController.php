<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Establishment;

class GetEstablishmentController extends Controller
{
    public function getEstablishment()
    {
        return Establishment::pluck('name');
    }
}
