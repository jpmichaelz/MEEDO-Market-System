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
     * @param  string  $action  The action performed (create, update, delete, login, logout)
     * @param  string|null  $subjectType  The model/class name affected
     * @param  int|null  $subjectId  The ID of the affected record
     * @param  string|null  $description  Optional description of the action
     * @param  User|null  $user  The user who performed the action (defaults to current user)
     */
    public static function log(
        string $action,
        ?string $subjectType = null,
        ?int $subjectId = null,
        ?string $description = null,
        ?User $user = null,
        ?array $properties = null
    ): ActivityLog {
        // Use current authenticated user if no user specified
        $user = $user ?? auth()->user();

        // Get user agent and IP from current request
        $userAgent = Request::userAgent();
        $ipAddress = Request::ip();

        return ActivityLog::create([
            'user_id' => $user?->user_id,
            'action' => $action,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'description' => $description,
            'user_agent' => $userAgent,
            'ip_address' => $ipAddress,
            'properties' => $properties,
        ]);
    }

    /**
     * Log a login action.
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
     * @param  string  $modelClass  The model class name
     * @param  int  $modelId  The model ID
     * @param  string|null  $description  Optional description
     * @param  User|null  $user  The user who performed the action
     */
    public static function created(
        string $modelClass,
        int $modelId,
        ?string $description = null,
        ?User $user = null,
        ?array $properties = null
    ): ActivityLog {
        $modelName = class_basename($modelClass);
        $description = $description ?? "Created new {$modelName}";

        return self::log(
            action: 'create',
            subjectType: $modelClass,
            subjectId: $modelId,
            description: $description,
            user: $user,
            properties: $properties
        );
    }

    /**
     * Log an update action for a model.
     *
     * @param  string  $modelClass  The model class name
     * @param  int  $modelId  The model ID
     * @param  string|null  $description  Optional description
     * @param  User|null  $user  The user who performed the action
     * @param  array|null  $properties  Optional before/after attributes
     */
    public static function updated(
        string $modelClass,
        int $modelId,
        ?string $description = null,
        ?User $user = null,
        ?array $properties = null
    ): ActivityLog {
        $modelName = class_basename($modelClass);
        $description = $description ?? "Updated {$modelName}";

        return self::log(
            action: 'update',
            subjectType: $modelClass,
            subjectId: $modelId,
            description: $description,
            user: $user,
            properties: $properties
        );
    }

    /**
     * Log a delete action for a model.
     *
     * @param  string  $modelClass  The model class name
     * @param  int  $modelId  The model ID
     * @param  string|null  $description  Optional description
     * @param  User|null  $user  The user who performed the action
     * @param  array|null  $properties  Optional attributes of deleted model
     */
    public static function deleted(
        string $modelClass,
        int $modelId,
        ?string $description = null,
        ?User $user = null,
        ?array $properties = null
    ): ActivityLog {
        $modelName = class_basename($modelClass);
        $description = $description ?? "Deleted {$modelName}";

        return self::log(
            action: 'delete',
            subjectType: $modelClass,
            subjectId: $modelId,
            description: $description,
            user: $user,
            properties: $properties
        );
    }

    /**
     * Log a custom action with full control over parameters.
     *
     * @param  array  $params  Array of parameters including action, description, etc.
     */
    public static function custom(array $params): ActivityLog
    {
        return self::log(
            action: $params['action'] ?? 'custom',
            subjectType: $params['subject_type'] ?? null,
            subjectId: $params['subject_id'] ?? null,
            description: $params['description'] ?? null,
            user: $params['user'] ?? null,
            properties: $params['properties'] ?? null
        );
    }
}
