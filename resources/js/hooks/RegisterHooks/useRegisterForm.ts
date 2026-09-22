import { router } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
    BALINGASAG_BARANGAYS,
    DEFAULT_REGIONS,
    fetchBarangays,
    fetchCitiesMunicipalities,
    fetchProvinces,
    fetchRegions,
    MISAMIS_ORIENTAL_CITIES,
    REGION_10_PROVINCES,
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
    // Pre-seed location state with Balingasag, Misamis Oriental (Region X) defaults for 0ms initial load
    const [selectedRegion, setSelectedRegion] = useState('100000000');
    const [selectedProvince, setSelectedProvince] = useState('104300000');
    const [selectedCity, setSelectedCity] = useState('104302000');
    const [selectedBarangay, setSelectedBarangay] = useState('');
    const [regions, setRegions] = useState<LocationItem[]>(DEFAULT_REGIONS);
    const [provinces, setProvinces] = useState<LocationItem[]>(REGION_10_PROVINCES);
    const [cities, setCities] = useState<LocationItem[]>(MISAMIS_ORIENTAL_CITIES);
    const [barangays, setBarangays] = useState<LocationItem[]>(BALINGASAG_BARANGAYS);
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

    // Location change handlers - directly fetch with automatic in-memory deduplication & cache
    const handleRegionChange = async (code: string) => {
        setSelectedRegion(code);
        setSelectedProvince('');
        setSelectedCity('');
        setSelectedBarangay('');
        setProvinces([]);
        setCities([]);
        setBarangays([]);

        if (!code) return;
        setIsLoadingLocations(true);
        try {
            const res = await fetchProvinces(code);
            setProvinces(res);
            if (res.length > 0) {
                const misOr = res.find((p) =>
                    p.name.toLowerCase().includes('misamis oriental'),
                );
                if (misOr) {
                    setSelectedProvince(misOr.code);
                    const cityList = await fetchCitiesMunicipalities(misOr.code);
                    setCities(cityList);
                    const balingasag = cityList.find((c) =>
                        c.name.toLowerCase().includes('balingasag'),
                    );
                    if (balingasag) {
                        setSelectedCity(balingasag.code);
                        const brgyList = await fetchBarangays(balingasag.code);
                        setBarangays(brgyList);
                    }
                }
            }
        } catch (err) {
            console.error('Failed to load provinces:', err);
        } finally {
            setIsLoadingLocations(false);
        }
    };

    const handleProvinceChange = async (code: string) => {
        setSelectedProvince(code);
        setSelectedCity('');
        setSelectedBarangay('');
        setCities([]);
        setBarangays([]);

        if (!code) return;
        setIsLoadingLocations(true);
        try {
            const res = await fetchCitiesMunicipalities(code);
            setCities(res);
            const balingasag = res.find((c) =>
                c.name.toLowerCase().includes('balingasag'),
            );
            if (balingasag) {
                setSelectedCity(balingasag.code);
                const brgyList = await fetchBarangays(balingasag.code);
                setBarangays(brgyList);
            } else if (res.length > 0) {
                setSelectedCity(res[0].code);
                const brgyList = await fetchBarangays(res[0].code);
                setBarangays(brgyList);
            }
        } catch (err) {
            console.error('Failed to load cities:', err);
        } finally {
            setIsLoadingLocations(false);
        }
    };

    const handleCityChange = async (code: string) => {
        setSelectedCity(code);
        setSelectedBarangay('');
        setBarangays([]);

        if (!code) return;
        setIsLoadingLocations(true);
        try {
            const res = await fetchBarangays(code);
            setBarangays(res);
        } catch (err) {
            console.error('Failed to load barangays:', err);
        } finally {
            setIsLoadingLocations(false);
        }
    };

    const handleBarangayChange = (code: string) => setSelectedBarangay(code);

    const completeAddress = useCallback(() => {
        const parts: string[] = [];
        const findName = (list: LocationItem[], code: string) =>
            list.find((i) => i.code === code)?.name;
        if (selectedBarangay)
            parts.push(findName(barangays, selectedBarangay) || '');
        if (selectedCity)
            parts.push(
                findName(cities, selectedCity) ||
                (selectedCity === '104302000' || selectedCity.toLowerCase().includes('balingasag')
                    ? 'Balingasag'
                    : '')
            );
        if (selectedProvince)
            parts.push(
                findName(provinces, selectedProvince) ||
                (selectedProvince === '104300000' || selectedProvince.toLowerCase().includes('misamis oriental')
                    ? 'Misamis Oriental'
                    : '')
            );
        if (selectedRegion)
            parts.push(
                findName(regions, selectedRegion) ||
                (selectedRegion === '100000000'
                    ? 'Northern Mindanao (Region X)'
                    : '')
            );
        return parts.filter(Boolean).join(', ');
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
        if (lockoutSeconds > 0) {
            toast.error(
                `Too many registration attempts. Please wait ${Math.floor(lockoutSeconds / 60)}m ${lockoutSeconds % 60}s before trying again.`,
                { duration: 5000 }
            );
            return;
        }

        // 1. Verify Step 1: Personal Information
        const s1 = validateStep1();
        if (!s1.isValid) {
            toast.error(s1.firstError || 'Please complete all required personal information in Step 1.');
            setCurrentStep(1);
            return;
        }

        // 2. Verify Step 2: Contact & Location
        const cleanPhone = phone.replace(/-/g, '');
        let phoneValidationMsg: string | null = null;
        if (cleanPhone.length < 11) {
            phoneValidationMsg = 'Mobile number must be 11 digits starting with 09';
        } else if (!cleanPhone.startsWith('09')) {
            phoneValidationMsg = 'Mobile number must start with 09';
        }

        if (phoneValidationMsg) {
            setPhoneError(phoneValidationMsg);
            toast.error(phoneValidationMsg);
            setCurrentStep(2);
            return;
        } else {
            setPhoneError('');
        }

        const s2 = validateStep2();
        if (!s2.isValid) {
            toast.error(s2.firstError || 'Please provide a valid email address in Step 2.');
            setCurrentStep(2);
            return;
        }

        if (!selectedRegion || !selectedProvince || !selectedCity || !selectedBarangay) {
            toast.error('Please select your complete address (Region, Province, City, and Barangay) in Step 2.');
            setCurrentStep(2);
            return;
        }

        // 3. Verify Step 3: Letter of Intent (LOI)
        if (!loiFile) {
            setLoiError('Please upload an approved Letter of Intent image.');
            toast.error('Please upload an approved Letter of Intent image in Step 3.');
            setCurrentStep(3);
            return;
        }

        // 4. Verify Step 4: Account Setup
        const s4 = validateStep4();
        if (!s4.isValid) {
            toast.error(s4.firstError || 'Please fill in a valid username and matching passwords.');
            return;
        }

        setProcessing(true);

        const payload = new FormData();
        payload.append('first_name', formData.first_name);
        if (formData.middle_name) {
            payload.append('middle_name', formData.middle_name);
        }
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
            forceFormData: true,
            preserveState: true,
            preserveScroll: true,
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

                const firstVal = Object.values(errors)[0];
                const displayMsg = typeof firstVal === 'string'
                    ? firstVal
                    : Array.isArray(firstVal)
                      ? firstVal[0]
                      : 'Registration failed. Please check your information and try again.';
                toast.error(displayMsg);

                // Find the first error and navigate directly to the step where it belongs
                const firstErrorField = Object.keys(errors)[0];
                if (firstErrorField) {
                    if (['first_name', 'middle_name', 'last_name', 'birthdate', 'sex', 'occupation'].includes(firstErrorField)) {
                        setCurrentStep(1);
                    } else if (['email', 'contact_number', 'address'].includes(firstErrorField)) {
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
        if (currentStep === 1) {
            const s1 = validateStep1();
            if (!s1.isValid) {
                toast.error(s1.firstError || 'Please fill in all required personal information.');
                return;
            }
        }
        if (currentStep === 2) {
            const cleanPhone = phone.replace(/-/g, '');
            let phoneValidationMsg: string | null = null;
            if (cleanPhone.length < 11) {
                phoneValidationMsg = 'Mobile number must be 11 digits starting with 09';
            } else if (!cleanPhone.startsWith('09')) {
                phoneValidationMsg = 'Mobile number must start with 09';
            }

            if (phoneValidationMsg) {
                setPhoneError(phoneValidationMsg);
                toast.error(phoneValidationMsg);
                return;
            } else {
                setPhoneError('');
            }

            const s2 = validateStep2();
            if (!s2.isValid) {
                toast.error(s2.firstError || 'Please enter a valid email address.');
                return;
            }

            if (!selectedRegion || !selectedProvince || !selectedCity || !selectedBarangay) {
                toast.error('Please complete your location (Region, Province, City, and Barangay).');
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

