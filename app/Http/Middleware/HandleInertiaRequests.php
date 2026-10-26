<?php

namespace App\Http\Middleware;

use App\Services\Cache\ReferenceDataCacheService;
use App\Services\NavigationBadgeService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $referenceCache = app(ReferenceDataCacheService::class);

        // Routes that actually need reference data (stall mapping, forms, etc.)
        $needsReferenceData = $request->routeIs([
            'market-supervisor.*',
            'vendor.*',
            'head.manage-users.*',
        ]);

        $user = $request->user();

        if ($user) {
            $user->loadMissing(['vendor.letterOfIntent', 'staff']);
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'csrf_token' => csrf_token(),
            'reference' => $needsReferenceData ? Inertia::lazy(function () use ($referenceCache) {
                return [
                    'establishments' => $referenceCache->getEstablishments(),
                    'sections' => $referenceCache->getSections(),
                    'locations' => $referenceCache->getLocations(),
                ];
            }) : null,
            'auth' => [
                'user' => $user ? [
                    'user_id' => $user->user_id,
                    'username' => $user->username,
                    'role' => $user->role,
                    'first_name' => $user->vendor?->first_name
                        ?? $user->staff?->first_name,
                    'last_name' => $user->vendor?->last_name
                        ?? $user->staff?->last_name,
                    'email' => $user->vendor?->email
                        ?? $user->staff?->email,
                    'vendor' => $user->vendor ? [
                        'vendor_id' => $user->vendor->vendor_id,
                        'first_name' => $user->vendor->first_name,
                        'last_name' => $user->vendor->last_name,
                        'email' => $user->vendor->email,
                        'contact_number' => $user->vendor->contact_number,
                        'account_status' => $user->vendor->account_status,
                        'address' => $user->vendor->address,
                        'approval_status' => $user->vendor->approval_status,
                        'loi_status' => $user->vendor->letterOfIntent?->approval_status,
                    ] : null,
                ] : null,
            ],
            // Moved to top-level lazy closures so they don't block the eager auth assembly.
            // These are still served on every page but resolved after the core auth props.
            'unread_notifications_count' => fn () => $user ? app(NotificationService::class)->getUnreadCount($user) : 0,
            'pending_toasts' => fn () => $user ? app(NotificationService::class)->getPendingToasts($user) : [],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'navigationBadges' => fn () => app(NavigationBadgeService::class)->getBadgeCounts($user),
            'flash' => fn () => $this->resolveFlashMessages($request),
        ];
    }

    /**
     * @return array{success: mixed, error: mixed, importResult: mixed}
     */
    protected function resolveFlashMessages(Request $request): array
    {
        $inertiaFlash = Inertia::getFlashed($request) ?? [];

        return [
            'success' => $request->session()->get('success') ?? ($inertiaFlash['success'] ?? null),
            'error' => $request->session()->get('error') ?? ($inertiaFlash['error'] ?? null),
            'importResult' => $request->session()->get('importResult') ?? ($inertiaFlash['importResult'] ?? null),
            'recordedPaymentId' => $request->session()->get('recordedPaymentId') ?? ($inertiaFlash['recordedPaymentId'] ?? null),
            'importedCredentials' => $request->session()->get('importedCredentials') ?? ($inertiaFlash['importedCredentials'] ?? null),
            'batchTimestamp' => $request->session()->get('batchTimestamp') ?? ($inertiaFlash['batchTimestamp'] ?? null),
        ];
    }
}
