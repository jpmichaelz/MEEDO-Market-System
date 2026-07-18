<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Services\Help\HelpContentService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HelpSupportController extends Controller
{
    public function __construct(private HelpContentService $helpContent) {}

    /**
     * Display the role-specific Help & Support page.
     */
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $role = $user->role instanceof UserRole
            ? $user->role
            : UserRole::from((string) $user->role);

        return Inertia::render('Help/Index', [
            'help' => $this->helpContent->forRole($role),
        ]);
    }
}
