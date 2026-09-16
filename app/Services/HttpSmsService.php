<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class HttpSmsService
{
    private const API_URL = 'https://api.httpsms.com/v1/messages/send';

    private string $apiKey;

    private ?string $fromNumber;

    public function __construct()
    {
        $this->apiKey = config('services.httpsms.api_key', '');
        $this->fromNumber = config('services.httpsms.phone_number');
    }

    /**
     * Send an SMS message via httpSMS API.
     *
     * @param  string  $to  Recipient phone number (local or international format)
     * @param  string  $message  The SMS body
     * @return bool true on success, false on failure
     */
    public function send(string $to, string $message): bool
    {
        if (empty($this->apiKey)) {
            Log::warning('HttpSmsService: HTTPSMS_API_KEY is not configured. SMS not sent.');

            return false;
        }

        if (empty($this->fromNumber)) {
            Log::warning('HttpSmsService: HTTPSMS_PHONE_NUMBER is not configured. SMS not sent.');

            return false;
        }

        $normalizedTo = $this->normalizePhilippineNumber($to);

        Log::debug('HttpSmsService: Attempting to send SMS.', [
            'to' => $normalizedTo,
            'from' => $this->fromNumber,
            'message_length' => strlen($message),
        ]);

        try {
            $response = Http::withHeaders([
                'x-api-key' => $this->apiKey,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json',
            ])
                ->timeout(10)
                ->connectTimeout(5)
                ->post(self::API_URL, [
                    'content' => $message,
                    'from' => $this->fromNumber,
                    'to' => $normalizedTo,
                ]);

            if ($response->successful()) {
                Log::info('HttpSmsService: SMS sent successfully.', [
                    'to' => $normalizedTo,
                    'status' => $response->status(),
                    'response_id' => $response->json('data.id'),
                    'sms_status' => $response->json('data.status'),
                ]);

                return true;
            }

            Log::error('HttpSmsService: Failed to send SMS.', [
                'to' => $normalizedTo,
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return false;
        } catch (\Throwable $e) {
            Log::error('HttpSmsService: Exception while sending SMS.', [
                'to' => $normalizedTo,
                'error' => $e->getMessage(),
                'exception_class' => get_class($e),
            ]);

            return false;
        }
    }

    /**
     * Normalize a Philippine phone number to international format.
     *
     * Handles:
     *   09XXXXXXXXX        → +639XXXXXXXXX
     *   9XXXXXXXXX         → +639XXXXXXXXX
     *   +639XXXXXXXXX      → +639XXXXXXXXX (unchanged)
     *   639XXXXXXXXX       → +639XXXXXXXXX
     */
    private function normalizePhilippineNumber(string $number): string
    {
        // Strip spaces, dashes, parentheses
        $cleaned = preg_replace('/[\s\-\(\)]/', '', $number);

        // Already in full international format
        if (str_starts_with($cleaned, '+63')) {
            return $cleaned;
        }

        // 639XXXXXXXXX → +639XXXXXXXXX
        if (str_starts_with($cleaned, '63') && strlen($cleaned) === 12) {
            return '+'.$cleaned;
        }

        // 09XXXXXXXXX → +639XXXXXXXXX
        if (str_starts_with($cleaned, '09') && strlen($cleaned) === 11) {
            return '+63'.substr($cleaned, 1);
        }

        // 9XXXXXXXXX → +639XXXXXXXXX
        if (str_starts_with($cleaned, '9') && strlen($cleaned) === 10) {
            return '+63'.$cleaned;
        }

        // Return as-is if we can't normalize (let the API return the error)
        return $cleaned;
    }
}
