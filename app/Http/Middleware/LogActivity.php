<?php

namespace App\Http\Middleware;

use App\Services\ActivityLogger;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class LogActivity
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        
        // Only log successful requests (not redirects, errors, etc.)
        if ($response->isSuccessful() && Auth::check()) {
            $user = Auth::user();
            $method = $request->method();
            $route = $request->route();
            
            // Log login/logout actions
            if ($route && in_array($route->getName(), ['login', 'logout'])) {
                if ($route->getName() === 'login') {
                    ActivityLogger::login($user);
                } else {
                    ActivityLogger::logout($user);
                }
            }
            
            // Log CRUD operations for specific routes
            if ($route && $this->shouldLogRoute($route->getName(), $method)) {
                $action = $this->getActionFromMethod($method);
                $description = $this->getActionDescription($request, $action);
                
                ActivityLogger::log(
                    action: $action,
                    description: $description,
                    user: $user
                );
            }
        }
        
        return $response;
    }
    
    /**
     * Determine if the route should be logged.
     */
    private function shouldLogRoute(?string $routeName, string $method): bool
    {
        if (!$routeName) return false;
        
        // Define which route patterns to log
        $loggablePatterns = [
            'stalls.*',
            'rentals.*', 
            'applications.*',
            'users.*',
            'payments.*',
            'revenues.*',
        ];
        
        foreach ($loggablePatterns as $pattern) {
            if (fnmatch($pattern, $routeName)) {
                return in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE']);
            }
        }
        
        return false;
    }
    
    /**
     * Convert HTTP method to action type.
     */
    private function getActionFromMethod(string $method): string
    {
        return match ($method) {
            'POST' => 'create',
            'PUT', 'PATCH' => 'update',
            'DELETE' => 'delete',
            default => 'access',
        };
    }
    
    /**
     * Generate action description.
     */
    private function getActionDescription(Request $request, string $action): string
    {
        $route = $request->route();
        $routeName = $route?->getName() ?? 'unknown';
        
        return match ($action) {
            'create' => "Created new resource via {$routeName}",
            'update' => "Updated resource via {$routeName}",
            'delete' => "Deleted resource via {$routeName}",
            default => "Accessed {$routeName}",
        };
    }
}
