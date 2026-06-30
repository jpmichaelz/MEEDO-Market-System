<?php

namespace App\Observers;

use App\Models\StallRental;
use App\Observers\Logs\RevenueClerkCollectorLogObserver;
use App\Services\ActivityLogger;
use Illuminate\Database\Eloquent\Model;

class ActivityLogObserver
{
    public function created(Model $model): void
    {
        $description = $model instanceof StallRental
            ? RevenueClerkCollectorLogObserver::describeStallRentalCreate($model)
            : $this->createdDescription($model);

        ActivityLogger::created(
            modelClass: $model::class,
            modelId: $model->getKey(),
            description: $description
        );
    }

    public function updated(Model $model): void
    {
        if (! $model->wasChanged()) {
            return;
        }

        if ($model instanceof StallRental) {
            $description = RevenueClerkCollectorLogObserver::describeStallRentalUpdate($model);

            if ($description === null) {
                return;
            }

            ActivityLogger::updated(
                modelClass: $model::class,
                modelId: $model->getKey(),
                description: $description
            );

            return;
        }

        ActivityLogger::updated(
            modelClass: $model::class,
            modelId: $model->getKey(),
            description: $this->updatedDescription($model)
        );
    }

    public function deleted(Model $model): void
    {
        $description = $model instanceof StallRental
            ? RevenueClerkCollectorLogObserver::describeStallRentalDelete($model)
            : $this->deletedDescription($model);

        ActivityLogger::deleted(
            modelClass: $model::class,
            modelId: $model->getKey(),
            description: $description
        );
    }

    private function createdDescription(Model $model): string
    {
        $modelName = class_basename($model);
        $identifier = $this->modelIdentifier($model);

        return $identifier
            ? "Created new {$modelName}: {$identifier}"
            : "Created new {$modelName}";
    }

    private function updatedDescription(Model $model): string
    {
        $modelName = class_basename($model);
        $identifier = $this->modelIdentifier($model);
        $changedFields = implode(', ', array_diff(array_keys($model->getDirty()), ['updated_at']));

        $description = $identifier
            ? "Updated {$modelName}: {$identifier}"
            : "Updated {$modelName}";

        if ($changedFields !== '') {
            $description .= " (changed: {$changedFields})";
        }

        return $description;
    }

    private function deletedDescription(Model $model): string
    {
        $modelName = class_basename($model);
        $identifier = $this->modelIdentifier($model);

        return $identifier
            ? "Deleted {$modelName}: {$identifier}"
            : "Deleted {$modelName}";
    }

    private function modelIdentifier(Model $model): ?string
    {
        foreach (['name', 'title', 'username', 'email', 'stall_number', 'application_number', 'reference_number'] as $field) {
            if (isset($model->$field) && $model->$field !== '' && $model->$field !== null) {
                return (string) $model->$field;
            }
        }

        return $model->getKey() ? "#{$model->getKey()}" : null;
    }
}
