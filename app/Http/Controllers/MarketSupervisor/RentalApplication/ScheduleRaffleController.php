<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Notifications\RaffleScheduledNotification;
use App\Services\NotificationService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class ScheduleRaffleController extends Controller
{
    /**
     * Schedule a raffle draw date for competing rental applications of a stall.
     */
    public function __invoke(Request $request, NotificationService $notificationService)
    {
        Log::info('ScheduleRaffleController called', [
            'request_data' => $request->all(),
            'user_id' => Auth::id(),
        ]);

        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validate([
            'stall_id' => 'required|exists:stalls,stall_id',
            'scheduled_raffle_at' => 'required|date|after:now',
        ], [
            'scheduled_raffle_at.after' => 'The scheduled raffle date must be in the future.',
        ]);

        // Find all competing applications for this stall
        $competingApps = RentalApplication::with(['vendor.user', 'stall'])
            ->where('stall_id', $validated['stall_id'])
            ->whereIn('application_status', ['pending', 'submitted', 'under_review'])
            ->get();

        $count = $competingApps->count();

        if ($count < 2) {
            return back()->with('error', 'There must be at least 2 competing applications to schedule a raffle.');
        }

        RentalApplication::where('stall_id', $validated['stall_id'])
            ->whereIn('application_status', ['pending', 'submitted', 'under_review'])
            ->update([
                'scheduled_raffle_at' => $validated['scheduled_raffle_at'],
            ]);

        // Dispatch notifications to competing vendors
        $stallNumber = $competingApps->first()->stall->stall_number ?? 'N/A';
        $formattedDate = Carbon::parse($validated['scheduled_raffle_at'])->format('F d, Y \a\t g:i A');

        $usersToNotify = $competingApps
            ->map(fn ($app) => $app->vendor->user ?? null)
            ->filter()
            ->unique('user_id');

        if ($usersToNotify->isNotEmpty()) {
            $notificationService->send(
                new RaffleScheduledNotification($stallNumber, $formattedDate),
                $usersToNotify
            );
        }

        Log::info("Scheduled raffle for {$count} applications on stall ID {$validated['stall_id']}");

        return back()->with('success', 'Raffle draw has been scheduled successfully and competing vendors have been notified.');
    }
}
