import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import React from 'react';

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
            <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-3xl p-2 sm:p-3 bg-slate-950/95 border-slate-850 rounded-2xl sm:rounded-3xl shadow-2xl">
                <DialogTitle className="sr-only">
                    Incident Photo Lightbox
                </DialogTitle>
                <DialogDescription className="sr-only">
                    Enlarged view of the maintenance incident photo
                </DialogDescription>
                <div className="relative flex items-center justify-center max-h-[82vh] overflow-hidden rounded-xl bg-black">
                    {photoUrl && (
                        <img
                            src={photoUrl}
                            alt="Enlarged incident proof"
                            className="w-full h-auto max-h-[78vh] object-contain rounded-xl"
                        />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
