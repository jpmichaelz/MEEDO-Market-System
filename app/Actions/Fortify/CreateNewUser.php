<?php

namespace App\Actions\Fortify;

// Application layer: reusable validation rule builders, the vendor role enum, and models persisted on registration.
use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Enums\UserRole;
use App\Models\LetterOfIntent;
use App\Models\User;
use App\Models\Vendor;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, mixed>  $input
     */
    public function create(array $input): User
    {
        // Fortify passes $request->all() which omits uploaded files.
        // Retrieve file directly from input or request
        $input['loi_file'] = $input['loi_file'] ?? request()->file('loi_file');

        if (isset($input['contact_number']) && is_string($input['contact_number'])) {
            $input['contact_number'] = preg_replace('/[^\d]/', '', $input['contact_number']);
        }

        Validator::make($input, [
            'username' => ['required', 'string', 'max:255', 'unique:users'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:vendors,email'],
            ...$this->profileRules(),
            'birthdate' => ['required', 'date', 'before_or_equal:'.now()->subYears(18)->toDateString()],
            'sex' => ['required', 'string', 'in:male,female'],
            'occupation' => ['required', 'string', 'max:255'],
            'contact_number' => ['required', 'string', 'regex:/^09\d{9}$/'],
            'password' => $this->passwordRules(),
            'loi_file' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png', 'mimetypes:image/jpeg,image/png', 'max:5120'],
        ], [
            'contact_number.regex' => 'The contact number must be 11 digits starting with 09 (e.g. 09123456789).',
        ])->validate();

        return DB::transaction(function () use ($input) {

            $user = User::create([
                'username' => $input['username'],
                'password' => $input['password'],
                'role' => UserRole::VENDOR, // Use the proper enum
            ]);

            $vendor = Vendor::create([
                'user_id' => $user->user_id,
                'email' => $input['email'],
                'first_name' => $input['first_name'],
                'middle_name' => $input['middle_name'] ?? null,
                'last_name' => $input['last_name'],
                'birthdate' => $input['birthdate'],
                'sex' => $input['sex'],
                'occupation' => $input['occupation'],
                'address' => $input['address'],
                'approval_status' => 'pending',
                'contact_number' => $input['contact_number'],
            ]);

            // Save LOI File & DB record
            if (isset($input['loi_file']) && $input['loi_file'] instanceof UploadedFile) {
                $loiFile = $input['loi_file'];
                $filePath = $loiFile->store('letter-of-intent', 'public');

                LetterOfIntent::create([
                    'vendor_id' => $vendor->vendor_id,
                    'file_path' => $filePath,
                    'file_name' => $loiFile->getClientOriginalName(),
                    'file_size' => $loiFile->getSize(),
                    'approval_status' => 'pending',
                ]);
            }

            // QR CODE VALUE
            $qrValue = json_encode([
                'vendor_id' => $vendor->vendor_id,
                'username' => $user->username,
            ]);

            $fileName = 'vendor_'.$vendor->vendor_id.'.svg';

            // CREATE QR CODE
            $renderer = new ImageRenderer(
                new RendererStyle(300),
                new SvgImageBackEnd
            );

            $writer = new Writer($renderer);
            $qrCodeImg = $writer->writeString($qrValue);

            // Save File — ensure the qrcodes directory exists (not tracked by git)
            $qrcodesDir = storage_path('app/public/qrcodes');
            if (! is_dir($qrcodesDir)) {
                mkdir($qrcodesDir, 0755, true);
            }
            file_put_contents($qrcodesDir.'/'.$fileName, $qrCodeImg);

            // UPDATE VENDOR
            $vendor->update([
                'qr_value' => $qrValue,
                'qr_code' => $fileName,
            ]);

            return $user;
        });
    }
}
