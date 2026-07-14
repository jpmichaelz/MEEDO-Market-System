import { toast } from 'sonner';
import { route } from 'ziggy-js';

import type { ImportResultData } from '../Dialogs/ImportResultDialog';

interface ImportDataOptions {
    file: File;
    setIsUploading: (uploading: boolean) => void;
    setFile: (file: File | null) => void;
    onOpenChange: (open: boolean) => void;
    onValidated?: (result: ImportResultData) => void;
}

export class ImportDataHandler {
    static validateFile(file: File): boolean {
        if (!file.name.match(/\.(xlsx|csv)$/i)) {
            toast.error('Please upload an Excel or CSV file');
            return false;
        }
        return true;
    }

    static async handleValidate({
        file,
        setIsUploading,
        setFile,
        onOpenChange,
        onValidated,
    }: ImportDataOptions): Promise<void> {
        setIsUploading(true);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(
                route('market-supervisor.walk-in.import'),
                {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        Accept: 'application/json',
                        'X-CSRF-Token':
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '',
                    },
                    credentials: 'same-origin',
                },
            );

            if (response.ok) {
                const data = await response.json();
                setFile(null);
                onOpenChange(false);

                // Pass the parsed result directly to the callback
                if (data.importResult && onValidated) {
                    onValidated(data.importResult);
                }
            } else {
                const errorData = await response.json();
                console.error('Validation error:', errorData);
                toast.error(
                    errorData.errors?.file || 'Failed to validate the file',
                );
            }
        } catch (error) {
            console.error('Import error:', error);
            toast.error('Failed to validate the file');
        } finally {
            setIsUploading(false);
        }
    }
}
