import { router } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
    convertToLocationItem,
    fetchBarangays,
    fetchCities,
    fetchMunicipalities,
    fetchProvinces,
    fetchRegions,
    type LocationItem,
} from '@/data/locations';
import { useStepValidation } from './useStepValidation';

export function useRegisterForm() {
    const { formData, formErrors, handleInputChange, validateStep1 } =
        useStepValidation();

    // State declarations
    const [phone, setPhone] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const [currentStep, setCurrentStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [selectedRegion, setSelectedRegion] = useState('1000000000');
    const [selectedProvince, setSelectedProvince] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedBarangay, setSelectedBarangay] = useState('');
    const [regions, setRegions] = useState<LocationItem[]>([]);
    const [allProvinces, setAllProvinces] = useState<LocationItem[]>([]);
    const [allCities, setAllCities] = useState<LocationItem[]>([]);
    const [allMunicipalities, setAllMunicipalities] = useState<LocationItem[]>(
        [],
    );
    const [allBarangays, setAllBarangays] = useState<LocationItem[]>([]);

    // Load location data once
    useEffect(() => {
        const loadLocations = async () => {
            try {
                const [r, p, c, m, b] = await Promise.all([
                    fetchRegions(),
                    fetchProvinces(),
                    fetchCities(),
                    fetchMunicipalities(),
                    fetchBarangays(),
                ]);

                setRegions(r.map(convertToLocationItem));
                setAllProvinces(p.map(convertToLocationItem));
                setAllCities(c.map(convertToLocationItem));
                setAllMunicipalities(m.map(convertToLocationItem));
                setAllBarangays(b.map(convertToLocationItem));
            } catch (err) {
                console.error('Failed to load locations:', err);
            }
        };
        loadLocations();
    }, []);

    // Derived state
    const provinces = useMemo(() => allProvinces, [allProvinces]);
    const cities = useMemo(
        () => (!selectedProvince ? [] : [...allCities, ...allMunicipalities]),
        [selectedProvince, allCities, allMunicipalities],
    );
    const barangays = useMemo(
        () => (!selectedCity ? [] : allBarangays),
        [selectedCity, allBarangays],
    );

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

    // Submit handler
    const handleSubmit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();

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
            setProcessing(true);

            router.post(
                '/register',
                {
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    email: formData.email,
                    username: formData.username,
                    password: formData.password,
                    password_confirmation: formData.password_confirmation,
                    address: completeAddress(),
                    contact_number: cleanPhone,
                },
                {
                    onFinish: () => setProcessing(false),
                    onSuccess: () => {
                        toast.success(
                            'Account created successfully! Welcome to MEEDO Market System.',
                        );
                    },
                    onError: (errors) => {
                        toast.error(
                            'Registration failed. Please check your information and try again.',
                        );
                        console.error('Registration errors:', errors);
                    },
                },
            );
        },
        [completeAddress, formData, phone],
    );

    // Step handlers
    const nextStep = () => {
        if (currentStep === 1 && !validateStep1()) {
            return; // Don't proceed if validation fails
        }
        setCurrentStep((s) => Math.min(s + 1, 2));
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
    };
}
