<?php

namespace App\Observers;

use App\Models\LetterOfIntent;
use App\Services\NavigationBadgeService;

class LetterOfIntentObserver
{
    /**
     * Handle the LetterOfIntent "saved" event.
     */
    public function saved(LetterOfIntent $letterOfIntent): void
    {
        $this->clearBadgeCache();
    }

    /**
     * Handle the LetterOfIntent "deleted" event.
     */
    public function deleted(LetterOfIntent $letterOfIntent): void
    {
        $this->clearBadgeCache();
    }

    /**
     * Handle the LetterOfIntent "restored" event.
     */
    public function restored(LetterOfIntent $letterOfIntent): void
    {
        $this->clearBadgeCache();
    }

    /**
     * Clear cached navigation badges for relevant roles.
     */
    protected function clearBadgeCache(): void
    {
        app(NavigationBadgeService::class)->clearCacheForRoles([
            'market_supervisor',
            'supervisor',
        ]);
    }
}
