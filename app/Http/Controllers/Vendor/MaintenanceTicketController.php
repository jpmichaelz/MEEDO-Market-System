<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use App\Http\Requests\Vendor\StoreMaintenanceTicketRequest;
use App\Models\MaintenanceTicket;
use App\Models\StallRental;
use App\Notifications\MaintenanceTicketCreatedNotification;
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
     * Display a listing of the vendor's maintenance tickets.
     */
    public function index(Request $request): Response
    {
        $user = Auth::user();
        $vendor = $user->vendor;

        $rentedStalls = collect();
        if ($vendor) {
            $rentedStalls = StallRental::with(['stall.establishment', 'stall.section'])
                ->where('vendor_id', $vendor->vendor_id)
                ->whereIn('rental_status', ['active', 'pending', 'overdue'])
                ->get()
                ->pluck('stall')
                ->filter()
                ->unique('stall_id')
                ->values();
        }

        $ticketsQuery = MaintenanceTicket::with(['stall.establishment', 'stall.section', 'assignedStaff'])
            ->where('vendor_id', $vendor?->vendor_id ?? 0)
            ->filter($request->only(['status', 'priority', 'issue_type', 'search']))
            ->latest();

        $tickets = $ticketsQuery->paginate(10)->withQueryString();

        $counts = [
            'total' => MaintenanceTicket::where('vendor_id', $vendor?->vendor_id ?? 0)->count(),
            'pending' => MaintenanceTicket::where('vendor_id', $vendor?->vendor_id ?? 0)->where('status', 'pending')->count(),
            'in_progress' => MaintenanceTicket::where('vendor_id', $vendor?->vendor_id ?? 0)->where('status', 'in_progress')->count(),
            'resolved' => MaintenanceTicket::where('vendor_id', $vendor?->vendor_id ?? 0)->where('status', 'resolved')->count(),
        ];

        return Inertia::render('Vendor/Maintenance/Index', [
            'tickets' => $tickets,
            'counts' => $counts,
            'rentedStalls' => $rentedStalls,
            'filters' => $request->only(['status', 'priority', 'issue_type', 'search']),
        ]);
    }

    /**
     * Store a newly created maintenance ticket.
     */
    public function store(
        StoreMaintenanceTicketRequest $request,
        NotificationService $notificationService,
        NavigationBadgeService $badgeService
    ): RedirectResponse {
        $user = Auth::user();
        $vendor = $user->vendor;

        $validated = $request->validated();

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('maintenance-tickets', 'public');
        }

        $ticket = MaintenanceTicket::create([
            'stall_id' => $validated['stall_id'],
            'vendor_id' => $vendor->vendor_id,
            'issue_type' => $validated['issue_type'],
            'title' => $validated['title'],
            'description' => $validated['description'],
            'priority' => $validated['priority'],
            'status' => 'pending',
            'photo_path' => $photoPath,
        ]);

        $ticket->load(['stall', 'vendor']);

        // Log Activity
        ActivityLogger::log(
            action: 'create',
            subjectType: MaintenanceTicket::class,
            subjectId: $ticket->ticket_id,
            description: "Filed maintenance ticket {$ticket->ticket_number} for stall {$ticket->stall?->stall_number}",
            user: $user
        );

        // Clear Badge Cache
        $badgeService->clearCacheForRoles(['market_supervisor', 'head', 'vendor']);

        // Dispatch Notification to Supervisors and Head
        $notificationService->sendToRole(
            new MaintenanceTicketCreatedNotification($ticket),
            'market_supervisor'
        );

        return redirect()->back()->with('success', "Maintenance ticket {$ticket->ticket_number} submitted successfully!");
    }
}
