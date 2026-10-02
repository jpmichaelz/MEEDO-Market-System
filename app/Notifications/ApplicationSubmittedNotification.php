<?php

namespace App\Notifications;

class ApplicationSubmittedNotification extends BaseNotification
{
    /**
     * @param  string|array<int, string>  $stallInfo
     */
    public function __construct(string $vendorName, string|array $stallInfo = '', int $applicationCount = 1)
    {
        $isMultiple = (is_array($stallInfo) && count($stallInfo) > 1) || $applicationCount > 1;
        $count = is_array($stallInfo) ? count($stallInfo) : $applicationCount;

        if ($isMultiple) {
            $title = 'New Rental Applications Submitted';
            $message = "{$vendorName} submitted {$count} rental applications.";
        } else {
            $stallNumber = is_array($stallInfo) ? ($stallInfo[0] ?? '') : $stallInfo;
            $title = 'New Rental Application Submitted';
            $message = ! empty($stallNumber)
                ? "{$vendorName} has submitted a rental application for Stall {$stallNumber}."
                : "{$vendorName} has submitted a rental application.";
        }

        parent::__construct('application_submitted', [
            'title' => $title,
            'message' => $message,
            'icon' => 'user-plus',
            'origin_role' => 'vendor',
            'priority' => 'normal',
            'url' => '/market-supervisor/rental-applications',
        ]);
    }
}
