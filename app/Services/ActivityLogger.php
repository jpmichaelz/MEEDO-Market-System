<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Support\Facades\Request;

class ActivityLogger
{
    /**
     * Log an activity to the activity_logs table.
     *
     * @param string $action The action performed (create, update, delete, login, logout)
     * @param string|null $subjectType The model/class name affected
     * @param int|null $subjectId The ID of the affected record
     * @param string|null $description Optional description of the action
     * @param User|null $user The user who performed the action (defaults to current user)
     * @return ActivityLog
     */
    public static function log(
        string $action,
        ?string $subjectType = null,
        ?int $subjectId = null,
        ?string $description = null,
        ?User $user = null
    ): ActivityLog {
        // Use current authenticated user if no user specified
        $user = $user ?? auth()->user();
        
        // Get user agent from current request
        $userAgent = Request::userAgent();
        
        return ActivityLog::create([
            'user_id' => $user?->user_id,
            'action' => $action,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'description' => $description,
            'user_agent' => $userAgent,
        ]);
    }
    
    /**
     * Log a login action.
     *
     * @param User $user
     * @return ActivityLog
     */
    public static function login(User $user): ActivityLog
    {
        return self::log(
            action: 'login',
            description: "User {$user->username} logged in",
            user: $user
        );
    }
    
    /**
     * Log a logout action.
     *
     * @param User $user
     * @return ActivityLog
     */
    public static function logout(User $user): ActivityLog
    {
        return self::log(
            action: 'logout',
            description: "User {$user->username} logged out",
            user: $user
        );
    }
    
    /**
     * Log a create action for a model.
     *
     * @param string $modelClass The model class name
     * @param int $modelId The model ID
     * @param string|null $description Optional description
     * @param User|null $user The user who performed the action
     * @return ActivityLog
     */
    public static function created(
        string $modelClass,
        int $modelId,
        ?string $description = null,
        ?User $user = null
    ): ActivityLog {
        $modelName = class_basename($modelClass);
        $description = $description ?? "Created new {$modelName}";
        
        return self::log(
            action: 'create',
            subjectType: $modelClass,
            subjectId: $modelId,
            description: $description,
            user: $user
        );
    }
    
    /**
     * Log an update action for a model.
     *
     * @param string $modelClass The model class name
     * @param int $modelId The model ID
     * @param string|null $description Optional description
     * @param User|null $user The user who performed the action
     * @return ActivityLog
     */
    public static function updated(
        string $modelClass,
        int $modelId,
        ?string $description = null,
        ?User $user = null
    ): ActivityLog {
        $modelName = class_basename($modelClass);
        $description = $description ?? "Updated {$modelName}";
        
        return self::log(
            action: 'update',
            subjectType: $modelClass,
            subjectId: $modelId,
            description: $description,
            user: $user
        );
    }
    
    /**
     * Log a delete action for a model.
     *
     * @param string $modelClass The model class name
     * @param int $modelId The model ID
     * @param string|null $description Optional description
     * @param User|null $user The user who performed the action
     * @return ActivityLog
     */
    public static function deleted(
        string $modelClass,
        int $modelId,
        ?string $description = null,
        ?User $user = null
    ): ActivityLog {
        $modelName = class_basename($modelClass);
        $description = $description ?? "Deleted {$modelName}";
        
        return self::log(
            action: 'delete',
            subjectType: $modelClass,
            subjectId: $modelId,
            description: $description,
            user: $user
        );
    }
    
    /**
     * Log a custom action with full control over parameters.
     *
     * @param array $params Array of parameters including action, description, etc.
     * @return ActivityLog
     */
    public static function custom(array $params): ActivityLog
    {
        return self::log(
            action: $params['action'] ?? 'custom',
            subjectType: $params['subject_type'] ?? null,
            subjectId: $params['subject_id'] ?? null,
            description: $params['description'] ?? null,
            user: $params['user'] ?? null
        );
    }
}
