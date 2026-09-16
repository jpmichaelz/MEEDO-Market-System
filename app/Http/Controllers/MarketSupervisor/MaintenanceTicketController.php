<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use App\Http\Requests\MarketSupervisor\UpdateMaintenanceTicketStatusRequest;
use App\Models\MaintenanceTicket;
use App\Models\Staff;
use App\Notifications\MaintenanceTicketStatusUpdatedNotification;
use App\Services\ActivityLogger;
use App\Services\NavigationBadgeService;
use App\Services\NotificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class MaintenanceTicketController extends Controller
{
    /**
     * Display a listing of all stall maintenance tickets for supervisor triage.
     */
    public function index(Request $request): Response
    {
        $tickets = MaintenanceTicket::with([
            'vendor.user',
            'stall.establishment',
            'stall.section',
            'assignedStaff',
        ])
            ->latest()
            ->get();

        $countsRow = MaintenanceTicket::query()
            ->selectRaw('
                COUNT(*) as total,
                COUNT(CASE WHEN status = "pending" THEN 1 END) as pending,
                COUNT(CASE WHEN status = "in_progress" THEN 1 END) as in_progress,
                COUNT(CASE WHEN status = "resolved" THEN 1 END) as resolved,
                COUNT(CASE WHEN status IN ("pending", "in_progress") AND priority = "urgent" THEN 1 END) as urgent
            ')
            ->first();

        $counts = [
            'total' => (int) ($countsRow->total ?? 0),
            'pending' => (int) ($countsRow->pending ?? 0),
            'in_progress' => (int) ($countsRow->in_progress ?? 0),
            'resolved' => (int) ($countsRow->resolved ?? 0),
            'urgent' => (int) ($countsRow->urgent ?? 0),
        ];

        return Inertia::render('Market-Supervisor/Maintenance/Index', [
            'tickets' => [
                'data' => $tickets,
                'total' => $tickets->count(),
            ],
            'counts' => $counts,
            'staffList' => fn () => Staff::where('employment_status', 'active')
                ->select('staff_id', 'first_name', 'last_name', 'position', 'contact_number')
                ->get(),
            'filters' => [
                'status' => 'all',
                'priority' => 'all',
                'issue_type' => 'all',
                'search' => '',
            ],
        ]);
    }

    /**
     * Update the status, assigned staff, and resolution notes for a maintenance ticket.
     */
    public function update(
        UpdateMaintenanceTicketStatusRequest $request,
        MaintenanceTicket $ticket,
        NotificationService $notificationService,
        NavigationBadgeService $badgeService
    ): RedirectResponse {
        $validated = $request->validated();
        $user = Auth::user();

        $oldStatus = $ticket->status;
        $newStatus = $validated['status'];

        $ticket->status = $newStatus;
        if (isset($validated['priority'])) {
            $ticket->priority = $validated['priority'];
        }
        if (array_key_exists('assigned_staff_id', $validated)) {
            $ticket->assigned_staff_id = $validated['assigned_staff_id'];
        }
        if (array_key_exists('resolution_notes', $validated)) {
            $ticket->resolution_notes = $validated['resolution_notes'];
        }

        if ($newStatus === 'resolved' && $oldStatus !== 'resolved') {
            $ticket->resolved_at = now();
        } elseif ($newStatus !== 'resolved') {
            $ticket->resolved_at = null;
        }

        $ticket->save();
        $ticket->load(['stall', 'vendor.user', 'assignedStaff']);

        // Log Activity
        ActivityLogger::log(
            action: 'update',
            subjectType: MaintenanceTicket::class,
            subjectId: $ticket->ticket_id,
            description: "Updated maintenance ticket {$ticket->ticket_number} status to '{$newStatus}'",
            user: $user
        );

        // Clear navigation badge caches
        $badgeService->clearCacheForRoles(['market_supervisor', 'head', 'vendor']);

        // Notify vendor user
        if ($ticket->vendor?->user) {
            $notificationService->send(
                new MaintenanceTicketStatusUpdatedNotification($ticket),
                $ticket->vendor->user
            );
        }

        return redirect()->back()->with('success', "Ticket {$ticket->ticket_number} updated successfully!");
    }
}
