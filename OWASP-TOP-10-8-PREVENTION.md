# OWASP Top 10 #8: Software and Data Integrity Failures - Prevention in MEEDO Market System

This document explains how the MEEDO Market System prevents software and data integrity failures, with actual code examples from the project.

---

## What is Software and Data Integrity Failure?

Imagine someone slips a fake document into your office files, or changes numbers in your financial report without you noticing. That's what data integrity failure is—bad actors tampering with your system's data or code to cause harm.

OWASP Top 10 #8 includes risks like:

- Malicious packages being installed
- Data being changed without permission
- Fake requests tricking your system
- Malicious files being uploaded

---

## Example: Secure Letter of Intent (LOI) Image Uploader

"Since vendors need to upload Letter of Intent documents, we built a secure uploader to prevent software and data integrity failures. This uploader checks everything before accepting the file, ensuring only safe, verified files get stored in our system."

### Step 1: Authorize and Validate Input First

Before we even accept the file, we check who's uploading and what they're uploading.

**File:** `app/Http/Requests/VendorRequest/StoreLoiUploadImageRequest.php`

```php
<?php

namespace App\Http\Requests\VendorRequest;

use Illuminate\Foundation\Http\FormRequest;

class StoreLoiUploadImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Only logged-in vendors can upload LOIs
        return auth()->check() && auth()->user()->vendor !== null;
    }

    public function rules(): array
    {
        return [
            // Only PDFs and images, max 5MB
            'file' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'Please select a file to upload.',
            'file.file' => 'The uploaded content must be a file.',
            'file.mimes' => 'The file must be a PDF, JPG, JPEG, or PNG.',
            'file.max' => 'The file size must not exceed 5MB.',
        ];
    }
}
```

**Explanation of this part:**

- The `authorize()` method ensures only logged-in vendors can upload (no random strangers!)
- The `rules()` method defines exactly what files we accept:
    - `required`: You must upload a file
    - `file`: It must be an actual file, not something else
    - `mimes:pdf,jpg,jpeg,png`: Only safe document/image types allowed (no viruses!)
    - `max:5120`: Files can't be too big (max 5MB so our server doesn't get overloaded)
- This is our first line of defense - bad files get rejected immediately

### Step 2: Secure File Upload and Storage

Now let's look at the actual controller that handles the upload. This is where we store the file securely and create a verified database record.

**File:** `app/Http/Controllers/Vendor/LetterOfIntent/LetterOfIntentController.php`

```php
public function upload(StoreLoiUploadImageRequest $request)
{
    try {
        $file = $request->file('file');

        // Double-check user has vendor relationship
        if (! Auth::user()->vendor) {
            return response()->json([
                'success' => false,
                'message' => 'Vendor record not found for this user',
            ], 403);
        }

        $vendorId = Auth::user()->vendor->vendor_id;

        // Use database transaction to ensure data integrity
        return DB::transaction(function () use ($file, $vendorId) {
            // Store file in secure location (storage/app/public/letter-of-intent)
            $filePath = $file->store('letter-of-intent', 'public');

            // Create verified database record
            $letterOfIntent = LetterOfIntent::create([
                'vendor_id' => $vendorId,
                'file_path' => $filePath,
                'file_name' => $file->getClientOriginalName(),
                'file_size' => $file->getSize(),
                'approval_status' => 'pending',
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Letter of Intent uploaded successfully',
                'data' => $letterOfIntent,
            ]);
        });
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Failed to upload file: '.$e->getMessage(),
        ], 500);
    }
}
```

**Explanation of each part with data integrity checks:**

**Part 1: Double-checking authorization**

```php
if (! Auth::user()->vendor) {
    return response()->json([
        'success' => false,
        'message' => 'Vendor record not found for this user',
    ], 403);
}
```

- **Here's where we prevent tampering:** Even if someone bypasses the Form Request authorization (unlikely!), we double-check in the controller
- This ensures only actual vendors can upload files - no fake requests allowed
  11
  **Part 2: Using database transactions**

```php
return DB::transaction(function () use ($file, $vendorId) {
    // ... file storage ...
    // ... database record ...
});
```

- **Here's where we ensure data integrity:** The `DB::transaction()` wrapper means everything inside either completes successfully or gets rolled back
- The transaction ensures the database remains consistent. If creating the database record fails, the database changes are rolled back. Additional cleanup logic can be used to remove any uploaded file if necessary.
- This prevents partial or inconsistent data in our system

**Part 3: Storing files securely**

```php
$filePath = $file->store('letter-of-intent', 'public');
```

- **Here's where we prevent malicious file execution:** Files are stored in Laravel's secure `storage/app/public` directory
- This directory is configured so files can't be run as programs - even if a bad file gets through, it can't execute

**Part 4: Creating a verified database record**

```php
$letterOfIntent = LetterOfIntent::create([
    'vendor_id' => $vendorId,
    'file_path' => $filePath,
    'file_name' => $file->getClientOriginalName(),
    'file_size' => $file->getSize(),
    'approval_status' => 'pending',
]);
```

- **Here's where we keep track of everything:** We record exactly who uploaded what, when, and how big it is
- The `approval_status` is set to 'pending' by default, so a supervisor must review it before it's accepted
- This creates an audit trail and prevents unauthorized changes

---

## How This Prevents Software and Data Integrity Failures (Simple Explanation)

**Without these checks (dangerous):**

```php
// BAD - NEVER DO THIS!
// Accept any file from anyone, store it anywhere, no record
$file = $_FILES['file'];
move_uploaded_file($file['tmp_name'], '/public/' . $file['name']);
// No checks mean attackers can upload viruses, fake documents, or overwrite existing files
```

**With our checks (safe - what we do):**

```php
// GOOD - what our system does
// 1. Only vendors can upload
// 2. Only safe file types allowed
// 3. Files stored in secure location
// 4. Everything recorded in database with transaction protection
// 5. Needs supervisor approval before being accepted
```

---

## Other Safe Practices in the Project

1. **Dependency Lock Files:** We commit `composer.lock` and `package-lock.json` to Git to ensure everyone uses the exact same package versions, preventing malicious package updates.

2. **CI/CD with Security Scanning:** Our GitHub Actions workflow runs `composer audit` and `npm audit` automatically to check for vulnerable dependencies.

3. **Dependabot:** We use Dependabot to get automated, verified dependency updates, so we always use the latest secure versions.

4. **CSRF Protection:** Laravel's built-in CSRF middleware prevents fake requests from tampering with our data.

5. **No Unsafe Deserialization:** We never use `unserialize()` or similar functions, preventing attackers from executing malicious code.

6. **.env Files Excluded:** Our `.env` file is in `.gitignore`, so sensitive credentials never get committed to version control.

---

## Summary

The MEEDO Market System is well-protected against software and data integrity failures because:
✅ We authorize and validate all uploads first
✅ We use database transactions to ensure data consistency
✅ We store files securely where they can't be executed
✅ We keep a verified audit trail of all uploads
✅ We use dependency locks and automated security scanning
✅ We never use unsafe deserialization
✅ We protect sensitive configuration files

Every time someone uploads a Letter of Intent, our system checks everything, stores it securely, and keeps a record—so our data stays safe and trustworthy!
