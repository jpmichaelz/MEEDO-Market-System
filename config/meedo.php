<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Maximum Simultaneous Rental Applications
    |--------------------------------------------------------------------------
    |
    | Defines the maximum number of simultaneous pending or under-review
    | rental applications a single vendor can have active at any given time.
    |
    */
    'max_simultaneous_applications' => (int) env('MEEDO_MAX_SIMULTANEOUS_APPLICATIONS', 3),
];
