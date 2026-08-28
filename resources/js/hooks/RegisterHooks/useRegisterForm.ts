import { router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    fetchBarangays,
    fetchCitiesMunicipalities,
    fetchProvinces,
    fetchRegions,
    type LocationItem,
} from '@/data/locations';
import { useStepValidation } from './useStepValidation';

export function useRegisterForm() {
    const {
        formData,
        formErrors,
        handleInputChange: baseHandleInputChange,
        validateStep1,
        validateStep2,
        validateStep3,
        validateStep4
    } = useStepValidation();

    // State declarations
    const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
    const [phone, setPhone] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const [currentStep, setCurrentStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [processing, setProcessing] = useState(false);
    // Start empty — no pre-seeded defaults to avoid firing PSGC API calls on mount
    const [selectedRegion, setSelectedRegion] = useState('');
    const [selectedProvince, setSelectedProvince] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedBarangay, setSelectedBarangay] = useState('');
    const [regions, setRegions] = useState<LocationItem[]>([]);
    const [provinces, setProvinces] = useState<LocationItem[]>([]);
    const [cities, setCities] = useState<LocationItem[]>([]);
    const [barangays, setBarangays] = useState<LocationItem[]>([]);
    // Tracks whether Step 2 address data has started loading
    const [hasEnteredStep2, setHasEnteredStep2] = useState(false);
    const [isLoadingLocations, setIsLoadingLocations] = useState(false);

    // LOI File State
    const [loiFile, setLoiFile] = useState<File | null>(null);
    const [loiFileName, setLoiFileName] = useState('');
    const [loiError, setLoiError] = useState('');

    const handleInputChange = useCallback((field: string, value: string) => {
        baseHandleInputChange(field, value);
        setServerErrors(prev => {
            if (prev[field]) {
                const updated = { ...prev };
                delete updated[field];
                return updated;
            }
            return prev;
        });
    }, [baseHandleInputChange]);

    const handleLoiFileChange = (file: File | null) => {
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setLoiError('File size must not exceed 5MB');
                toast.error('File size must not exceed 5MB');
                return;
            }
            const validTypes = [
                'image/jpeg',
                'image/png',
                'image/jpg',
            ];
            if (!validTypes.includes(file.type)) {
                setLoiError('File must be a JPG, JPEG, or PNG');
                toast.error('File must be a JPG, JPEG, or PNG');
                return;
            }
            setLoiFile(file);
            setLoiFileName(file.name);
            setLoiError('');
        } else {
            setLoiFile(null);
            setLoiFileName('');
            setLoiError('');
        }

        setServerErrors(prev => {
            if (prev.loi_file) {
                const updated = { ...prev };
                delete updated.loi_file;
                return updated;
            }
            return prev;
        });
    };

    // Load regions only when the user first reaches Step 2 (Contact & Address).
    // This avoids firing external PSGC API calls on the initial page mount.
    useEffect(() => {
        if (currentStep !== 2 || hasEnteredStep2) return;
        setHasEnteredStep2(true);
        setIsLoadingLocations(true);
        fetchRegions()
            .then(setRegions)
            .catch((err) => console.error('Failed to load regions:', err))
            .finally(() => setIsLoadingLocations(false));
    }, [currentStep, hasEnteredStep2]);

    // Fetch provinces when region changes (only after Step 2 has been entered)
    useEffect(() => {
        if (!selectedRegion) {
            setProvinces([]);
            return;
        }
        fetchProvinces(selectedRegion)
            .then(setProvinces)
            .catch((err) => console.error('Failed to load provinces:', err));
    }, [selectedRegion]);

    // Fetch cities/municipalities when province changes
    useEffect(() => {
        if (!selectedProvince) {
            setCities([]);
            return;
        }
        fetchCitiesMunicipalities(selectedProvince)
            .then(setCities)
            .catch((err) => console.error('Failed to load cities:', err));
    }, [selectedProvince]);

    // Fetch barangays when city changes
    useEffect(() => {
        if (!selectedCity) {
            setBarangays([]);
            return;
        }
        fetchBarangays(selectedCity)
            .then(setBarangays)
            .catch((err) => console.error('Failed to load barangays:', err));
    }, [selectedCity]);

    // Location handlers
    const handleRegionChange = (code: string) => {
        setSelectedRegion(code);
        setSelectedProvince('');
        setSelectedCity('');
        setSelectedBarangay('');
    };
    const handleProvinceChange = (code: string) => {
        setSelectedProvince(code);
        setSelectedCity('');
        setSelectedBarangay('');
    };
    const handleCityChange = (code: string) => {
        setSelectedCity(code);
        setSelectedBarangay('');
    };
    const handleBarangayChange = (code: string) => setSelectedBarangay(code);

    const completeAddress = useCallback(() => {
        const parts: string[] = [];
        const findName = (list: LocationItem[], code: string) =>
            list.find((i) => i.code === code)?.name;
        if (selectedBarangay)
            parts.push(findName(barangays, selectedBarangay)!);
        if (selectedCity) parts.push(findName(cities, selectedCity)!);
        if (selectedProvince)
            parts.push(findName(provinces, selectedProvince)!);
        if (selectedRegion) parts.push(findName(regions, selectedRegion)!);
        return parts.join(', ');
    }, [
        selectedBarangay,
        selectedCity,
        selectedProvince,
        selectedRegion,
        barangays,
        cities,
        provinces,
        regions,
    ]);



    const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);

    // Live countdown timer for registration lockout
    useEffect(() => {
        if (lockoutSeconds <= 0) return;

        const timer = setInterval(() => {
            setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [lockoutSeconds]);

    // Submit handler
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (lockoutSeconds > 0) return;

        if (!validateStep4()) {
            return;
        }

        if (!loiFile) {
            setLoiError('Please upload an approved Letter of Intent image.');
            toast.error('Please upload an approved Letter of Intent image.');
            setCurrentStep(3);
            return;
        }

        const cleanPhone = phone.replace(/-/g, '');

        setProcessing(true);

        const payload = new FormData();
        payload.append('first_name', formData.first_name);
        payload.append('last_name', formData.last_name);
        payload.append('email', formData.email);
        payload.append('birthdate', formData.birthdate);
        payload.append('sex', formData.sex);
        payload.append('occupation', formData.occupation);
        payload.append('username', formData.username);
        payload.append('password', formData.password);
        payload.append('password_confirmation', formData.password_confirmation);
        payload.append('address', completeAddress());
        payload.append('contact_number', cleanPhone);
        if (loiFile) {
            payload.append('loi_file', loiFile);
        }

        router.post('/register', payload, {
            onFinish: () => setProcessing(false),
            onSuccess: () => {
                setServerErrors({});
                setLockoutSeconds(0);
                toast.success('Account created successfully! Your Letter of Intent is pending approval.');
            },
            onError: (errors: any) => {
                setServerErrors(errors);
                console.error('Registration errors:', errors);

                const errorMsg = Object.values(errors).join(' ');
                if (
                    errorMsg.toLowerCase().includes('too many') ||
                    errorMsg.toLowerCase().includes('attempts') ||
                    errorMsg.toLowerCase().includes('wait')
                ) {
                    const match = errorMsg.match(/(\d+)\s*seconds?/i);
                    const secs = match ? parseInt(match[1], 10) : 300;
                    setLockoutSeconds(secs);
                    setCurrentStep(4);
                    toast.error(
                        'Too many registration attempts. Please wait before trying again.',
                        { duration: 6000 }
                    );
                    return;
                }

                toast.error('Registration failed. Please check your information and try again.');

                // Find the first error and navigate to the step where it belongs
                const firstErrorField = Object.keys(errors)[0];
                if (firstErrorField) {
                    if (['first_name', 'last_name', 'birthdate', 'sex', 'occupation'].includes(firstErrorField)) {
                        setCurrentStep(1);
                    } else if (['email', 'contact_number'].includes(firstErrorField)) {
                        setCurrentStep(2);
                    } else if (['loi_file'].includes(firstErrorField)) {
                        setCurrentStep(3);
                    } else if (['username', 'password', 'password_confirmation'].includes(firstErrorField)) {
                        setCurrentStep(4);
                    }
                }
            },
        });
    };



    // Step handlers
    const nextStep = () => {
        if (currentStep === 1 && !validateStep1()) {
            return; // Don't proceed if validation fails
        }
        if (currentStep === 2) {
            // Validate email & contact details
            const cleanPhone = phone.replace(/-/g, '');
            let hasPhoneError = false;
            if (cleanPhone.length < 11) {
                setPhoneError('Must be 11 digits starting with 09');
                hasPhoneError = true;
            } else if (!cleanPhone.startsWith('09')) {
                setPhoneError('Must start with 09');
                hasPhoneError = true;
            } else {
                setPhoneError('');
            }

            if (!validateStep2() || hasPhoneError) {
                return;
            }
        }
        if (currentStep === 3) {
            if (!loiFile) {
                setLoiError('Please upload an approved Letter of Intent image.');
                toast.error('Please upload your Letter of Intent to proceed.');
                return;
            }
            setLoiError('');
        }
        setCurrentStep((s) => Math.min(s + 1, 4));
    };

    const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1));

    // Phone input handler + validation
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 4 && value.length <= 7)
            value = `${value.slice(0, 4)}-${value.slice(4)}`;
        else if (value.length > 7)
            value = `${value.slice(0, 4)}-${value.slice(4, 7)}-${value.slice(7, 11)}`;

        setPhone(value);

        setServerErrors((prev) => {
            if (prev.contact_number) {
                const updated = { ...prev };
                delete updated.contact_number;
                return updated;
            }
            return prev;
        });
    };

    return {
        currentStep,
        nextStep,
        prevStep,
        showPassword,
        setShowPassword,
        showConfirmPassword,
        setShowConfirmPassword,
        phone,
        phoneError,
        handlePhoneChange,
        processing,
        handleSubmit,
        selectedRegion,
        selectedProvince,
        selectedCity,
        selectedBarangay,
        regions,
        provinces,
        cities,
        barangays,
        handleRegionChange,
        handleProvinceChange,
        handleCityChange,
        handleBarangayChange,
        completeAddress,
        formData,
        formErrors,
        handleInputChange,
        loiFile,
        loiFileName,
        loiError,
        handleLoiFileChange,
        isLoadingLocations,
        serverErrors,
        lockoutSeconds,
    };
}

