import { router } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';

interface UseHandleSubmitProps {
    phone: string;
    setPhoneError: (error: string) => void;
    setSubmitAttempted: (attempted: boolean) => void;
    formData: Record<string, string>;
    completeAddress: () => string;
}

export function useHandleSubmit({ 
    phone, 
    setPhoneError, 
    setSubmitAttempted, 
    formData, 
    completeAddress 
}: UseHandleSubmitProps) {
    const [processing, setProcessing] = useState(false);

    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault(); // Prevent the <Form> component from also submitting
        setSubmitAttempted(true);
        const cleanPhone = phone.replace(/-/g, ''); 
        
        if (cleanPhone.length < 11) {
            setPhoneError('Must be 11 digits starting with 09');
            return;
        }
        if (!cleanPhone.startsWith('09')) {
            setPhoneError('Must start with 09');
            return;
        }
        
        setPhoneError('');
        
        // Combine all form data and submit
        setProcessing(true);
        router.post('/register', {
            ...formData,
            address: completeAddress(), // Add the complete address
            contact_number: cleanPhone, // Map phone to contact_number for backend
        }, {
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                // Show success toast
                toast.success('Account created successfully! Welcome to MEEDO Market System.');
                
                // Redirect to vendor dashboard
                router.visit('/vendor/dashboard');
            },
            onError: (errors) => {
                // Show error toast if registration fails
                toast.error('Registration failed. Please check your information and try again.');
                console.error('Registration errors:', errors);
            },
        });
    }, [phone, setPhoneError, setSubmitAttempted, formData, completeAddress]);

    return { handleSubmit, processing };
}