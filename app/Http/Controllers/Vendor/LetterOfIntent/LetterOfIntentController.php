<?php

namespace App\Http\Controllers\Vendor\LetterOfIntent;

use App\Http\Controllers\Controller;
use App\Models\LetterOfIntent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Http\Requests\VendorRequest\StoreLoiUploadImageRequest;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use App\Notifications\NewVendorAlert;

class LetterOfIntentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
        return Inertia::render('Vendor/Letter-of-Intent/LetterOfIntent');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Delegate to upload method for consistency
        return $this->upload($request);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    public function getStatus(Request $request)
    {
        try {
            // Check if user has vendor relationship
            if (!Auth::user()->vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor record not found for this user'
                ], 403);
            }

            $vendor = Auth::user()->vendor;

            // Get the latest LOI submission for this vendor
            $loi = LetterOfIntent::where('vendor_id', $vendor->vendor_id)
                ->with(['vendor.user', 'reviewer'])
                ->first();

            if ($loi) {
                $loi->image_url = asset('storage/' . $loi->file_path);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'loi' => $loi,
                    'vendor_approval_status' => $vendor->approval_status
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get LOI status: ' . $e->getMessage()
            ], 500);
        }
    }

    public function upload(StoreLoiUploadImageRequest $request)
    {
        try {
            $file = $request->file('file');

            // Check if user has vendor relationship
            if (!Auth::user()->vendor) {
                return response()->json([
                    'success' => false,
                    'message' => 'Vendor record not found for this user'
                ], 403);
            }

            $vendorId = Auth::user()->vendor->vendor_id;

            // Check if vendor already has an LOI submission
            $existingLoi = LetterOfIntent::where('vendor_id', $vendorId)->first();
            if ($existingLoi && $existingLoi->approval_status !== 'rejected') {
                return response()->json([
                    'success' => false,
                    'message' => 'You have already submitted a Letter of Intent. Please wait for approval.'
                ], 422);
            }

            // If there's a rejected LOI, delete it before uploading new one
            if ($existingLoi && $existingLoi->approval_status === 'rejected') {
                // Delete the old file
                if (Storage::disk('public')->exists($existingLoi->file_path)) {
                    Storage::disk('public')->delete($existingLoi->file_path);
                }
                // Delete the old record
                $existingLoi->delete();
            }

            // Store file in storage/app/public/letter-of-intent
            $filePath = $file->store('letter-of-intent', 'public');

            // Create database record
            $letterOfIntent = LetterOfIntent::create([
                'vendor_id' => $vendorId,
                'file_path' => $filePath,
                'file_name' => $file->getClientOriginalName(),
                'file_size' => $file->getSize(),
                'approval_status' => 'pending',
            ]);

            $letterOfIntent->image_url = asset('storage/' . $letterOfIntent->file_path);

            // Notify all Market Supervisors
            $vendorName = Auth::user()->first_name . ' ' . Auth::user()->last_name;
            $supervisors = User::where('role', 'market_supervisor')->get();
            \Illuminate\Support\Facades\Notification::send($supervisors, new NewVendorAlert($vendorName));

            return response()->json([
                'success' => true,
                'message' => 'File uploaded successfully',
                'data' => $letterOfIntent
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to upload file: ' . $e->getMessage()
            ], 500);
        }
    }

    public function download(Request $request)
    {
        $data = [
            'recipient' => $request->recipient,
            'address'   => $request->address,
            'subject'   => $request->subject,
            'body'      => $request->body,
            'date'      => now()->format('F d, Y'),
        ];

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.loi_template', $data);

        // Change ->download() to ->stream() for the "Ctrl+P" preview effect
        return $pdf->stream('Letter_of_Intent.pdf');
    }

    public function preview(Request $request)
    {
        // Capture data from the URL query strings
        $data = [
            'recipient' => $request->query('recipient'),
            'address'   => $request->query('address'),
            'subject'   => $request->query('subject'),
            'body'      => $request->query('body'),
            'date'      => now()->format('F d, Y'),
        ];

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.loi_template', $data);

        // This displays the PDF in the browser
        return $pdf->stream('Letter_of_Intent.pdf');
    }
}
