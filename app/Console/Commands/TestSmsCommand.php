<?php

namespace App\Console\Commands;

use App\Services\HttpSmsService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class TestSmsCommand extends Command
{
    protected $signature = 'sms:test {phone? : Recipient phone number (default: configured sender number)}';

    protected $description = 'Send a test SMS via HTTPSMS to diagnose the SMS flow';

    public function handle(HttpSmsService $sms): int
    {
        $apiKey = config('services.httpsms.api_key');
        $fromNumber = config('services.httpsms.phone_number');
        $toNumber = $this->argument('phone') ?? $fromNumber;

        $this->info('=== HTTPSMS SMS Flow Diagnostic ===');
        $this->line('');
        $this->line('  API Key    : '.substr($apiKey, 0, 10).'...'.substr($apiKey, -6));
        $this->line("  From       : {$fromNumber}  (sender/device)");
        $this->line("  To         : {$toNumber}  (recipient)");
        $this->line('');

        if (empty($apiKey)) {
            $this->error('HTTPSMS_API_KEY is not set!');

            return self::FAILURE;
        }

        if (empty($fromNumber)) {
            $this->error('HTTPSMS_PHONE_NUMBER is not set!');

            return self::FAILURE;
        }

        // 1. Raw HTTP request to inspect exact payload and response
        $this->info('Step 1: Sending raw HTTP request to api.httpsms.com ...');

        try {
            $response = Http::withHeaders([
                'x-api-key' => $apiKey,
                'Content-Type' => 'application/json',
                'Accept' => 'application/json',
            ])
                ->timeout(15)
                ->connectTimeout(10)
                ->post('https://api.httpsms.com/v1/messages/send', [
                    'content' => '[MEEDO TEST] SMS diagnostic test sent at '.now()->toDateTimeString(),
                    'from' => $fromNumber,
                    'to' => $toNumber,
                ]);

            $this->line('');
            $this->info("  HTTP Status : {$response->status()}");
            $this->info("  Response    : {$response->body()}");
            $this->line('');

            if ($response->successful()) {
                $this->info('✅  Raw request SUCCEEDED. HTTPSMS accepted the message.');
            } else {
                $this->error('❌  Raw request FAILED.');
                $this->error("  Status : {$response->status()}");
                $this->error("  Body   : {$response->body()}");
            }
        } catch (\Throwable $e) {
            $this->error('❌  Exception during raw HTTP request:');
            $this->error("  {$e->getMessage()}");

            return self::FAILURE;
        }

        // 2. Test via HttpSmsService
        $this->line('');
        $this->info('Step 2: Testing via HttpSmsService::send() ...');
        $result = $sms->send($toNumber, '[MEEDO TEST] Via HttpSmsService at '.now()->toDateTimeString());
        $this->line($result ? '✅  HttpSmsService::send() returned TRUE' : '❌  HttpSmsService::send() returned FALSE');

        $this->line('');
        $this->info('Check storage/logs/laravel.log for detailed log entries.');

        return self::SUCCESS;
    }
}
