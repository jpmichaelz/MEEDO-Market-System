<?php

namespace App\Services;

use App\Actions\ApproveRentalApplicationAndCreateTenancy;
use App\Actions\RecordRentalPayment;
use App\Actions\RecordSecurityDeposit;
use App\Enums\UserRole;
use App\Exceptions\OfflineConflictException;
use App\Models\LetterOfIntent;
use App\Models\OfflineSyncLog;
use App\Models\RentalApplication;
use App\Models\RentalPayment;
use App\Models\MaintenanceTicket;
use App\Models\StallRental;
use App\Models\User;
use App\Observers\Logs\MarketSupervisorLogObserver;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class OfflineSyncService
{
    /**
     * Map of offline action types to authorized roles.
     */
    public const ACTION_ROLES = [
        'rcc_payment' => ['revenue_clerk_collector', 'rcc', 'head', 'admin'],
        'rcc_security_deposit' => ['revenue_clerk_collector', 'rcc', 'head', 'admin'],
        'supervisor_loi_approval' => ['market_supervisor', 'supervisor', 'head', 'admin'],
        'supervisor_application_approval' => ['market_supervisor', 'supervisor', 'head', 'admin'],
        'supervisor_ticket_status' => ['market_supervisor', 'supervisor', 'head', 'admin'],
        'supervisor_termination_approval' => ['market_supervisor', 'supervisor', 'head', 'admin'],
    ];

    public function __construct(
        protected RecordRentalPayment $recordRentalPaymentAction,
        protected ApproveRentalApplicationAndCreateTenancy $approveRentalApplicationAction,
        protected RecordSecurityDeposit $recordSecurityDepositAction
    ) {}

    /**
     * Process a single queued offline action.
     *
     * @param array{
     *     client_uuid: string,
     *     action_type: string,
     *     payload: array,
     *     client_timestamp?: string,
     *     user_id?: int,
     *     entity_key?: string
     * } $item
     */
    public function processItem(array $item, User $user): array
    {
        $clientUuid = $item['client_uuid'] ?? null;
        $actionType = $item['action_type'] ?? null;
        $payload = $item['payload'] ?? [];
        $clientTimestamp = $item['client_timestamp'] ?? now();

        if (! $clientUuid || ! $actionType) {
            return [
                'client_uuid' => $clientUuid ?? 'unknown',
                'status' => 'failed',
                'error' => 'Missing client_uuid or action_type',
            ];
        }

        // Role authorization check per action
        $roleValue = $user->role instanceof UserRole ? $user->role->value : (string) $user->role;
        $allowedRoles = self::ACTION_ROLES[$actionType] ?? [];
        if (! in_array($roleValue, $allowedRoles, true)) {
            return [
                'client_uuid' => $clientUuid,
                'status' => 'failed',
                'error' => "Unauthorized: Role '{$roleValue}' cannot perform action '{$actionType}'",
            ];
        }

        // User session safety check
        if (isset($item['user_id']) && (int) $item['user_id'] !== (int) $user->user_id) {
            return [
                'client_uuid' => $clientUuid,
                'status' => 'failed',
                'error' => "User ID mismatch: item belongs to user {$item['user_id']}, but current session is user {$user->user_id}",
            ];
        }

        // Idempotency Check: if this exact client UUID was already processed successfully
        $existingLog = OfflineSyncLog::where('client_uuid', $clientUuid)->first();
        if ($existingLog && $existingLog->status === 'processed') {
            return [
                'client_uuid' => $clientUuid,
                'status' => 'already_synced',
                'data' => $existingLog->response_data,
                'synced_at' => $existingLog->created_at->toISOString(),
            ];
        }

        try {
            $responseData = DB::transaction(function () use ($actionType, $payload, $user, $clientUuid, $clientTimestamp) {
                return match ($actionType) {
                    'rcc_payment' => $this->handleRccPayment($payload, $user, $clientUuid, $clientTimestamp),
                    'rcc_security_deposit' => $this->handleRccSecurityDeposit($payload, $user, $clientUuid, $clientTimestamp),
                    'supervisor_loi_approval' => $this->handleSupervisorLoiApproval($payload, $user),
                    'supervisor_application_approval' => $this->handleSupervisorApplicationApproval($payload, $user),
                    'supervisor_ticket_status' => $this->handleSupervisorTicketStatus($payload, $user),
                    'supervisor_termination_approval' => $this->handleSupervisorTerminationApproval($payload, $user),
                    default => throw new \InvalidArgumentException("Unsupported offline action type: {$actionType}"),
                };
            });

            OfflineSyncLog::updateOrCreate(
                ['client_uuid' => $clientUuid],
                [
                    'user_id' => $user->user_id,
                    'action_type' => $actionType,
                    'status' => 'processed',
                    'payload' => $payload,
                    'response_data' => $responseData,
                    'error_message' => null,
                    'client_timestamp' => $clientTimestamp,
                ]
            );

            return [
                'client_uuid' => $clientUuid,
                'status' => 'synced',
                'data' => $responseData,
            ];
        } catch (OfflineConflictException $e) {
            Log::info("Offline sync conflict [{$clientUuid}]: ".$e->getMessage(), [
                'action_type' => $actionType,
                'user_id' => $user->user_id,
            ]);

            OfflineSyncLog::updateOrCreate(
                ['client_uuid' => $clientUuid],
                [
                    'user_id' => $user->user_id,
                    'action_type' => $actionType,
                    'status' => 'conflict',
                    'payload' => $payload,
                    'error_message' => $e->getMessage(),
                    'client_timestamp' => $clientTimestamp,
                ]
            );

            return [
                'client_uuid' => $clientUuid,
                'status' => 'conflict',
                'error' => $e->getMessage(),
            ];
        } catch (\Throwable $e) {
            Log::warning("Offline sync item failed [{$clientUuid}]: ".$e->getMessage(), [
                'action_type' => $actionType,
                'user_id' => $user->user_id,
                'payload' => $payload,
                'trace' => $e->getTraceAsString(),
            ]);

            OfflineSyncLog::updateOrCreate(
                ['client_uuid' => $clientUuid],
                [
                    'user_id' => $user->user_id,
                    'action_type' => $actionType,
                    'status' => 'failed',
                    'payload' => $payload,
                    'error_message' => $e->getMessage(),
                    'client_timestamp' => $clientTimestamp,
                ]
            );

            return [
                'client_uuid' => $clientUuid,
                'status' => 'failed',
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Process batch of offline items in chronological order.
     */
    public function processBatch(array $items, User $user): array
    {
        $results = [];
        $syncedCount = 0;
        $failedCount = 0;
        $conflictCount = 0;

        foreach ($items as $item) {
            $result = $this->processItem($item, $user);
            $results[] = $result;

            if (in_array($result['status'], ['synced', 'already_synced'])) {
                $syncedCount++;
            } elseif ($result['status'] === 'conflict') {
                $conflictCount++;
                $failedCount++;
            } else {
                $failedCount++;
            }
        }

        return [
            'success' => $failedCount === 0,
            'total' => count($items),
            'synced_count' => $syncedCount,
            'failed_count' => $failedCount,
            'conflict_count' => $conflictCount,
            'results' => $results,
        ];
    }

    /**
     * Handler for RCC rental payment recording.
     */
    protected function handleRccPayment(array $payload, User $user, string $clientUuid, $clientTimestamp): array
    {
        $rentalId = $payload['rental_id'] ?? null;
        if (! $rentalId) {
            throw new \InvalidArgumentException('Missing rental_id in payment payload.');
        }

        $rental = StallRental::with('vendor', 'stall')->findOrFail($rentalId);
        $amount = (float) ($payload['amount'] ?? 0);
        if ($amount <= 0) {
            throw new \InvalidArgumentException('Payment amount must be greater than zero.');
        }

        if ($rental->rental_status !== 'active') {
            throw new OfflineConflictException("Monthly rental payments can only be recorded for active tenancies. Current status: {$rental->rental_status}");
        }

        if (! empty($payload['or_number']) && RentalPayment::where('or_number', trim($payload['or_number']))->where('status', '!=', 'voided')->exists()) {
            throw new OfflineConflictException("Official Receipt Number '{$payload['or_number']}' has already been issued.");
        }

        try {
            $payment = $this->recordRentalPaymentAction->execute(
                stallRental: $rental,
                amount: $amount,
                recordedBy: $user,
                targetBill: null,
                notes: $payload['notes'] ?? 'Recorded via Offline Mode',
                paymentTrackingNumber: $payload['payment_tracking_number'] ?? null,
                paymentMethod: $payload['payment_method'] ?? 'cash',
                paymentDate: isset($payload['payment_date']) ? $payload['payment_date'] : $clientTimestamp,
                idempotencyKey: $clientUuid,
                orNumber: $payload['or_number'] ?? null
            );
        } catch (\Throwable $e) {
            if (str_contains($e->getMessage(), 'already been issued') || str_contains($e->getMessage(), 'active tenancies')) {
                throw new OfflineConflictException($e->getMessage(), (int) $e->getCode(), $e);
            }
            throw $e;
        }

        return [
            'payment_id' => $payment->payment_id,
            'or_number' => $payment->or_number,
            'amount' => (float) $payment->amount,
            'rental_id' => $rental->rental_id,
            'stall_number' => $rental->stall?->stall_number,
            'vendor_name' => $rental->vendor?->full_name,
        ];
    }

    /**
     * Handler for RCC security deposit recording.
     */
    protected function handleRccSecurityDeposit(array $payload, User $user, string $clientUuid, $clientTimestamp): array
    {
        $rentalId = $payload['rental_id'] ?? null;
        if (! $rentalId) {
            throw new \InvalidArgumentException('Missing rental_id in security deposit payload.');
        }

        $rental = StallRental::with('vendor', 'stall')->findOrFail($rentalId);
        if ($rental->rental_status !== 'pending') {
            throw new OfflineConflictException("Security deposit can only be recorded for pending stall rentals. Current status: {$rental->rental_status}");
        }
        if ($rental->hasSecurityDepositPaid()) {
            throw new OfflineConflictException('Security deposit has already been recorded for this stall rental.');
        }

        if (! empty($payload['or_number']) && RentalPayment::where('or_number', trim($payload['or_number']))->where('status', '!=', 'voided')->exists()) {
            throw new OfflineConflictException("Official Receipt Number '{$payload['or_number']}' has already been issued.");
        }

        try {
            $payment = $this->recordSecurityDepositAction->execute(
                stallRental: $rental,
                recordedBy: $user,
                occupancyStartDate: $payload['occupancy_start_date'] ?? null,
                paymentDate: $payload['payment_date'] ?? $clientTimestamp,
                notes: $payload['notes'] ?? 'Security deposit recorded via Offline Mode',
                paymentMethod: $payload['payment_method'] ?? 'cash',
                orNumber: $payload['or_number'] ?? null
            );
        } catch (\Throwable $e) {
            if (str_contains($e->getMessage(), 'Security deposit') || str_contains($e->getMessage(), 'already been issued')) {
                throw new OfflineConflictException($e->getMessage(), (int) $e->getCode(), $e);
            }
            throw $e;
        }

        return [
            'payment_id' => $payment->payment_id,
            'or_number' => $payment->or_number,
            'amount' => (float) $payment->amount,
            'rental_id' => $rental->rental_id,
            'stall_number' => $rental->stall?->stall_number,
            'vendor_name' => $rental->vendor?->full_name,
        ];
    }

    /**
     * Handler for Supervisor LOI Approval / Rejection.
     */
    protected function handleSupervisorLoiApproval(array $payload, User $user): array
    {
        $loiId = $payload['loi_id'] ?? null;
        $approvalStatus = $payload['approval_status'] ?? 'approved'; // approved | rejected

        $loi = LetterOfIntent::with('vendor')->findOrFail($loiId);
        if ($loi->approval_status !== 'pending') {
            throw new OfflineConflictException("Letter of Intent #{$loi->loi_id} is already {$loi->approval_status}.");
        }

        $loi->update([
            'approval_status' => $approvalStatus,
            'approved_by' => $user->user_id,
            'approved_at' => now(),
            'rejection_reason' => $approvalStatus === 'rejected' ? ($payload['rejection_reason'] ?? null) : null,
        ]);

        if ($approvalStatus === 'approved') {
            MarketSupervisorLogObserver::approvedLetterOfIntent($loi, $user);
        }

        return [
            'loi_id' => $loi->loi_id,
            'vendor_id' => $loi->vendor_id,
            'approval_status' => $approvalStatus,
        ];
    }

    /**
     * Handler for Supervisor Rental Application Approval / Rejection.
     */
    protected function handleSupervisorApplicationApproval(array $payload, User $user): array
    {
        $applicationId = $payload['application_id'] ?? null;
        $status = $payload['status'] ?? 'approved'; // approved | rejected

        $application = RentalApplication::with('stall', 'vendor', 'stallRental')->findOrFail($applicationId);
        if ($application->application_status !== 'pending') {
            throw new OfflineConflictException("Rental application #{$application->application_id} is already {$application->application_status}.");
        }

        if ($status === 'approved') {
            $startDate = $payload['occupancy_start_date'] ?? now()->toDateString();
            $notes = $payload['notes'] ?? 'Approved via Offline Mode';
            try {
                $res = $this->approveRentalApplicationAction->execute($application, $user, $startDate, $notes);
            } catch (\Throwable $e) {
                if (str_contains($e->getMessage(), 'currently') || str_contains($e->getMessage(), 'already has an active')) {
                    throw new OfflineConflictException($e->getMessage(), (int) $e->getCode(), $e);
                }
                throw $e;
            }

            return [
                'application_id' => $application->application_id,
                'status' => 'approved',
                'rental_id' => $res['stallRental']->rental_id,
            ];
        } else {
            $application->update([
                'application_status' => 'rejected',
                'rejection_reason' => $payload['rejection_reason'] ?? 'Rejected by Market Supervisor',
                'reviewed_by' => $user->user_id,
                'reviewed_at' => now(),
            ]);

            return [
                'application_id' => $application->application_id,
                'status' => 'rejected',
            ];
        }
    }

    /**
     * Handler for Supervisor Maintenance Ticket Status Update / Triage.
     */
    protected function handleSupervisorTicketStatus(array $payload, User $user): array
    {
        $ticketId = $payload['ticket_id'] ?? null;
        $ticket = MaintenanceTicket::findOrFail($ticketId);

        $allowedStatuses = ['pending', 'in_progress', 'resolved', 'cancelled'];
        if (isset($payload['status']) && ! in_array($payload['status'], $allowedStatuses, true)) {
            throw new OfflineConflictException("Invalid ticket status: {$payload['status']}.");
        }

        if ($ticket->status === 'resolved' && isset($payload['status']) && $payload['status'] !== 'resolved') {
            throw new OfflineConflictException("Maintenance ticket #{$ticket->ticket_id} is already resolved.");
        }

        $updates = [];
        if (isset($payload['status'])) {
            $updates['status'] = $payload['status'];
            if ($payload['status'] === 'resolved') {
                $updates['resolved_at'] = now();
            }
        }
        if (isset($payload['assigned_staff_id'])) {
            $updates['assigned_staff_id'] = $payload['assigned_staff_id'];
        }
        if (isset($payload['supervisor_notes'])) {
            $updates['supervisor_notes'] = $payload['supervisor_notes'];
        }

        $ticket->update($updates);

        return [
            'ticket_id' => $ticket->ticket_id,
            'ticket_number' => $ticket->ticket_number,
            'status' => $ticket->status,
        ];
    }

    /**
     * Handler for Supervisor Stall Termination Request.
     */
    protected function handleSupervisorTerminationApproval(array $payload, User $user): array
    {
        $rentalId = $payload['rental_id'] ?? null;
        $action = $payload['action'] ?? 'approve'; // approve | reject

        $rental = StallRental::with('stall')->findOrFail($rentalId);
        if ($rental->rental_status !== 'active' && ! $rental->termination_requested) {
            throw new OfflineConflictException("Stall rental #{$rental->rental_id} has no pending termination request or is already {$rental->rental_status}.");
        }

        if ($action === 'approve') {
            $rental->update([
                'rental_status' => 'terminated',
                'termination_date' => now()->toDateString(),
                'termination_reason' => $payload['termination_reason'] ?? 'Voluntary Turnover',
            ]);

            if ($rental->stall) {
                $rental->stall->update(['status' => 'available']);
            }
        } else {
            $rental->update([
                'termination_requested' => false,
                'termination_notes' => $payload['rejection_reason'] ?? 'Termination rejected by supervisor',
            ]);
        }

        return [
            'rental_id' => $rental->rental_id,
            'rental_status' => $rental->rental_status,
        ];
    }
}
