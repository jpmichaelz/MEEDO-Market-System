<?php

use App\Providers\ActivityLogServiceProvider;
use App\Providers\AppServiceProvider;
use App\Providers\FortifyServiceProvider;
use App\Providers\UserEmailServiceProvider;

return [
    AppServiceProvider::class,
    FortifyServiceProvider::class,
    UserEmailServiceProvider::class,
    ActivityLogServiceProvider::class,
];
