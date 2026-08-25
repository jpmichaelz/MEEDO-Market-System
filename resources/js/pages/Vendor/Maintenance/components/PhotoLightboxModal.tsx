import React from 'react';
import {
    Dialog,
    DialogContent,
} from '@/components/ui/dialog';

interface PhotoLightboxModalProps {
    photoUrl: string | null;
    onClose: () => void;
}

export const PhotoLightboxModal: React.FC<PhotoLightboxModalProps> = ({
    photoUrl,
    onClose,
}) => {
    return (
        <Dialog open={!!photoUrl} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-3xl p-3 bg-background/95 rounded-2xl">
                <div className="relative flex items-center justify-center max-h-[80vh] overflow-hidden rounded-xl bg-black/5">
                    {photoUrl && (
                        <img
                            src={photoUrl}
                            alt="Enlarged incident proof"
                            className="w-full h-auto max-h-[75vh] object-contain rounded-xl"
                        />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
