import { toast } from 'sonner';
import { route } from 'ziggy-js';

import axios from '@/lib/axios';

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
            const response = await axios.post(
                route('market-supervisor.walk-in.import'),
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                },
            );

            const data = response.data;
            setFile(null);
            onOpenChange(false);

            // Pass the parsed result directly to the callback
            if (data.importResult && onValidated) {
                onValidated(data.importResult);
            }
        } catch (error: any) {
            console.error('Import error:', error);
            const errorMessage =
                error.response?.data?.errors?.file ||
                error.response?.data?.message ||
                'Failed to validate the file';
            toast.error(errorMessage);
        } finally {
            setIsUploading(false);
        }
    }
}
