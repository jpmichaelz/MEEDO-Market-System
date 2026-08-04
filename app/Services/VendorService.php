<?php

namespace App\Services;

use App\Models\User;
use App\Models\Vendor;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class VendorService
{
    /**
     * Create a new vendor with associated user.
     */
    public function createVendor(array $userData, array $vendorData): Vendor
    {
        DB::beginTransaction();
        try {
            // Create user account
            $user = User::create([
                'username' => $userData['username'],
                'password' => Hash::make($userData['password']),
                'role' => 'vendor',
                'email_verified_at' => now(),
            ]);

            // Create vendor profile
            $vendor = Vendor::create([
                'user_id' => $user->user_id,
                'email' => $vendorData['email'],
                'first_name' => $vendorData['first_name'],
                'last_name' => $vendorData['last_name'],
                'address' => $vendorData['address'] ?? null,
                'birthdate' => $vendorData['birthdate'] ?? null,
                'sex' => $vendorData['sex'] ?? null,
                'residence' => $vendorData['residence'] ?? null,
                'civil_status' => $vendorData['civil_status'] ?? null,
                'occupation' => $vendorData['occupation'] ?? null,
                'annual_gross_income' => $vendorData['annual_gross_income'] ?? null,
                'contact_number' => $vendorData['contact_number'],
                'supervisor_id' => $vendorData['supervisor_id'] ?? null,
                'account_status' => 'active',
                'approval_status' => 'pending',
            ]);

            DB::commit();

            return $vendor;
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to create vendor', [
                'error' => $e->getMessage(),
                'user_data' => $userData,
                'vendor_data' => $vendorData,
            ]);
            throw new \RuntimeException('Failed to create vendor: '.$e->getMessage());
        }
    }

    /**
     * Update vendor information.
     */
    public function updateVendor(Vendor $vendor, array $data): Vendor
    {
        try {
            $vendor->update($data);

            return $vendor->fresh();
        } catch (\Exception $e) {
            Log::error('Failed to update vendor', [
                'vendor_id' => $vendor->vendor_id,
                'error' => $e->getMessage(),
                'data' => $data,
            ]);
            throw new \RuntimeException('Failed to update vendor: '.$e->getMessage());
        }
    }

    /**
     * Approve vendor application.
     */
    public function approveVendor(Vendor $vendor, int $reviewedBy): Vendor
    {
        DB::beginTransaction();
        try {
            $vendor->update([
                'approval_status' => 'approved',
                'account_status' => 'active',
            ]);

            DB::commit();

            // Send SMS notification to the vendor after successful approval
            $this->sendApprovalSms($vendor);

            return $vendor->fresh();
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to approve vendor', [
                'vendor_id' => $vendor->vendor_id,
                'error' => $e->getMessage(),
            ]);
            throw new \RuntimeException('Failed to approve vendor: '.$e->getMessage());
        }
    }

    /**
     * Send an SMS to the vendor notifying them of account approval.
     * Failure is logged silently and never affects the approval flow.
     */
    private function sendApprovalSms(Vendor $vendor): void
    {
        if (empty($vendor->contact_number)) {
            Log::info('VendorService: Skipping SMS — vendor has no contact number.', [
                'vendor_id' => $vendor->vendor_id,
            ]);

            return;
        }

        $firstName = $vendor->first_name ?? 'Vendor';
        $message = "Hello {$firstName}! 🎉 Your vendor account at MEEDO Market System has been approved by the Market Supervisor. "
            ."You may now log in to your dashboard and start managing your stall. "
            ."Welcome aboard!";

        app(HttpSmsService::class)->send($vendor->contact_number, $message);
    }

    /**
     * Reject vendor application.
     */
    public function rejectVendor(Vendor $vendor, string $rejectionReason, int $reviewedBy): Vendor
    {
        DB::beginTransaction();
        try {
            $vendor->update([
                'approval_status' => 'rejected',
                'account_status' => 'inactive',
                'rejection_reason' => $rejectionReason,
            ]);

            MarketSupervisorLogObserver::rejectedVendor($vendor, $reviewedBy);

            DB::commit();

            return $vendor->fresh();
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to reject vendor', [
                'vendor_id' => $vendor->vendor_id,
                'error' => $e->getMessage(),
            ]);
            throw new \RuntimeException('Failed to reject vendor: '.$e->getMessage());
        }
    }

    /**
     * Delete vendor and associated user.
     */
    public function deleteVendor(Vendor $vendor): bool
    {
        DB::beginTransaction();
        try {
            $userId = $vendor->user_id;
            $vendor->delete();

            // Also delete the associated user
            if ($userId) {
                User::find($userId)?->delete();
            }

            DB::commit();

            return true;
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to delete vendor', [
                'vendor_id' => $vendor->vendor_id,
                'error' => $e->getMessage(),
            ]);
            throw new \RuntimeException('Failed to delete vendor: '.$e->getMessage());
        }
    }

    /**
     * Get vendors managed by a supervisor.
     */
    public function getVendorsBySupervisor(int $supervisorId): Collection
    {
        return Vendor::where('supervisor_id', $supervisorId)
            ->with(['user', 'letterOfIntent'])
            ->get();
    }

    /**
     * Get vendor statistics.
     */
    public function getVendorStatistics(): array
    {
        return [
            'total_vendors' => Vendor::count(),
            'pending_vendors' => Vendor::where('approval_status', 'pending')->count(),
            'approved_vendors' => Vendor::where('approval_status', 'approved')->count(),
            'rejected_vendors' => Vendor::where('approval_status', 'rejected')->count(),
            'active_vendors' => Vendor::where('account_status', 'active')->count(),
        ];
    }
}
