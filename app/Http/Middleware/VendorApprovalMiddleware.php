<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class VendorApprovalMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! Auth::check()) {
            return redirect()->route('login');
        }

        $user = Auth::user();

        // Check if current user is a vendor
        if ($user->role && $user->role->value === 'vendor') {
            $vendor = $user->vendor;

            // If vendor is NOT approved yet
            if (! $vendor || $vendor->approval_status !== 'approved') {
                // Allowed routes for pending/unapproved vendors
                $allowedRouteNames = [
                    'vendor.pending-approval',
                    'vendor.letter-of-intent.cancel',
                    'vendor.letter-of-intent.resubmit',
                    'vendor.letter-of-intent.upload',
                    'vendor.letter-of-intent.status',
                    'logout',
                ];

                if (! in_array($request->route()?->getName(), $allowedRouteNames)) {
                    return redirect()->route('vendor.pending-approval');
                }
            } else {
                // If vendor IS approved and trying to visit pending-approval page, send to dashboard
                if ($request->route()?->getName() === 'vendor.pending-approval') {
                    return redirect()->route('vendor.dashboard');
                }
            }
        }

        return $next($request);
    }
}
