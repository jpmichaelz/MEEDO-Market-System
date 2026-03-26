<?php

namespace App\Observers;

use App\Services\ActivityLogger;
use Illuminate\Database\Eloquent\Model;

class ActivityLogObserver
{
    /**
     * Handle the Model "created" event.
     */
    public function created(Model $model): void
    {
        ActivityLogger::created(
            modelClass: get_class($model),
            modelId: $model->getKey(),
            description: $this->getCreatedDescription($model)
        );
    }

    /**
     * Handle the Model "updated" event.
     */
    public function updated(Model $model): void
    {
        // Only log if there are actual changes
        if ($model->wasChanged()) {
            ActivityLogger::updated(
                modelClass: get_class($model),
                modelId: $model->getKey(),
                description: $this->getUpdatedDescription($model)
            );
        }
    }

    /**
     * Handle the Model "deleted" event.
     */
    public function deleted(Model $model): void
    {
        ActivityLogger::deleted(
            modelClass: get_class($model),
            modelId: $model->getKey(),
            description: $this->getDeletedDescription($model)
        );
    }

    /**
     * Generate description for created models.
     */
    private function getCreatedDescription(Model $model): string
    {
        $modelName = class_basename($model);
        
        // Try to get a meaningful identifier
        $identifier = $this->getModelIdentifier($model);
        
        return $identifier 
            ? "Created new {$modelName}: {$identifier}"
            : "Created new {$modelName}";
    }

    /**
     * Generate description for updated models.
     */
    private function getUpdatedDescription(Model $model): string
    {
        $modelName = class_basename($model);
        $identifier = $this->getModelIdentifier($model);
        $changedFields = implode(', ', array_keys($model->getDirty()));
        
        $description = $identifier 
            ? "Updated {$modelName}: {$identifier}"
            : "Updated {$modelName}";
            
        if ($changedFields) {
            $description .= " (changed: {$changedFields})";
        }
        
        return $description;
    }

    /**
     * Generate description for deleted models.
     */
    private function getDeletedDescription(Model $model): string
    {
        $modelName = class_basename($model);
        $identifier = $this->getModelIdentifier($model);
        
        return $identifier 
            ? "Deleted {$modelName}: {$identifier}"
            : "Deleted {$modelName}";
    }

    /**
     * Get a meaningful identifier for the model.
     */
    private function getModelIdentifier(Model $model): ?string
    {
        // Try common identifier fields in order of preference
        $identifierFields = [
            'name', 'title', 'username', 'email', 
            'stall_number', 'application_number', 'reference_number'
        ];

        foreach ($identifierFields as $field) {
            if (isset($model->$field) && !empty($model->$field)) {
                return (string) $model->$field;
            }
        }

        // Fallback to ID if no meaningful identifier found
        return "#{$model->getKey()}";
    }
}
