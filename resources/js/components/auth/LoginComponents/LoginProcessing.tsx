import { Spinner } from '@/components/ui/spinner';

interface LoginProcessingProps {
    processing: boolean;
}

export default function LoginProcessing({ processing }: LoginProcessingProps) {
    if (!processing) return null;

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[1px] rounded-2xl">
            <div className="flex flex-col items-center gap-4">
                <Spinner className="h-16 w-16 text-blue-500" />
                <div className="text-center space-y-1">
                    <p className="text-white font-semibold text-xl sm:text-2xl">
                        Signing in...
                    </p>
                    <p className="text-white/90 text-sm sm:text-md">
                        Please wait while we authenticate
                    </p>
                </div>
            </div>
        </div>
    );
}
