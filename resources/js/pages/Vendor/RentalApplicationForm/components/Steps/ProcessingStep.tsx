import React from 'react';

import { Spinner } from '@/components/ui/spinner';

const ProcessingStep: React.FC = () => (
    <div className="space-y-6 flex flex-col items-center justify-center py-10 text-center">
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
            <Spinner className="h-8 w-8" />
        </div>
        <div>
            <h2 className="text-2xl font-bold text-gray-900">
                Processing Application
            </h2>
            <p className="text-gray-500 mt-2 max-w-sm">
                We are finalizing your rental application. This may take a few
                moments...
            </p>
        </div>

        <div className="w-full max-w-md bg-blue-50 border border-blue-100 rounded-lg p-4 text-left text-sm mt-4">
            <div className="flex gap-2.5 items-start">
                <div className="text-blue-600 mt-0.5">i</div>
                <div className="text-blue-800">
                    <p className="font-medium">What happens next?</p>
                    <p className="mt-1">
                        1. Secure document verification
                        <br />
                        2. Rental background check
                        <br />
                        3. Final approval from administration
                    </p>
                </div>
            </div>
        </div>
    </div>
);

export default ProcessingStep;
