import type { Page } from '@inertiajs/core';
import { router } from '@inertiajs/react';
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

function getImportResult(page: Page): ImportResultData | undefined {
    const propsFlash = page.props?.flash as
        | { importResult?: ImportResultData }
        | undefined;
    const pageFlash = page.flash as
        | { importResult?: ImportResultData }
        | undefined;

    return propsFlash?.importResult ?? pageFlash?.importResult;
}

function getFlashMessage(page: Page): string | undefined {
    const propsFlash = page.props?.flash as { success?: string } | undefined;
    const pageFlash = page.flash as { success?: string } | undefined;

    return propsFlash?.success ?? pageFlash?.success;
}

export class ImportDataHandler {
    static validateFile(file: File): boolean {
        if (!file.name.match(/\.(xlsx|csv)$/i)) {
            toast.error('Please upload an Excel or CSV file');
            return false;
        }
        return true;
    }

    static handleValidate({
        file,
        setIsUploading,
        setFile,
        onOpenChange,
        onValidated,
    }: ImportDataOptions): void {
        setIsUploading(true);

        const formData = new FormData();
        formData.append('file', file);

        const handleValidationResult = (page: Page) => {
            const importResult = getImportResult(page);

            if (!importResult) {
                toast.error(
                    'Validation completed but no results were returned.',
                );
                return;
            }

            toast.success(
                getFlashMessage(page) ??
                    `Validation completed: ${importResult.successful_count} valid, ${importResult.failed_count} invalid.`,
            );
            setFile(null);
            onOpenChange(false);
            onValidated?.(importResult);
        };

        router.post(route('market-supervisor.walk-in.import'), formData, {
            forceFormData: true,
            onSuccess: handleValidationResult,
            onError: (errors: Record<string, string>) =>
                toast.error(errors.file || 'Failed to validate the file'),
            onFinish: () => setIsUploading(false),
        });
    }
}
