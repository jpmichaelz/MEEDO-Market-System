import { useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    FileText,
    Image as ImageIcon,
    Loader2,
    Mail,
    Phone,
    ShieldCheck,
    UploadCloud,
    User,
    UserPlus,
    X,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import { LocationDropdown } from '@/components/LocationDropdown';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    BALINGASAG_BARANGAYS,
    DEFAULT_REGIONS,
    fetchBarangays,
    fetchCitiesMunicipalities,
    fetchProvinces,
    type LocationItem,
    MISAMIS_ORIENTAL_CITIES,
    REGION_10_PROVINCES,
} from '@/data/locations';

interface RegisterWalkInVendorModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function RegisterWalkInVendorModal({
    open,
    onOpenChange,
    onSuccess,
}: RegisterWalkInVendorModalProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    // Phone state & error
    const [phone, setPhone] = useState('');
    const [phoneError, setPhoneError] = useState('');

    // Pre-seed location state with Balingasag, Misamis Oriental (Region X) defaults for 0ms initial load
    const [selectedRegion, setSelectedRegion] = useState('100000000');
    const [selectedProvince, setSelectedProvince] = useState('104300000');
    const [selectedCity, setSelectedCity] = useState('104302000');
    const [selectedBarangay, setSelectedBarangay] = useState('');
    const [regions, setRegions] = useState<LocationItem[]>(DEFAULT_REGIONS);
    const [provinces, setProvinces] =
        useState<LocationItem[]>(REGION_10_PROVINCES);
    const [cities, setCities] = useState<LocationItem[]>(
        MISAMIS_ORIENTAL_CITIES,
    );
    const [barangays, setBarangays] =
        useState<LocationItem[]>(BALINGASAG_BARANGAYS);
    const [isLoadingLocations, setIsLoadingLocations] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<{
            first_name: string;
            middle_name: string;
            last_name: string;
            email: string;
            contact_number: string;
            address: string;
            loi_file: File | null;
            paper_loi_verified: boolean;
        }>({
            first_name: '',
            middle_name: '',
            last_name: '',
            email: '',
            contact_number: '',
            address: '',
            loi_file: null,
            paper_loi_verified: false,
        });

    // Cascading address calculation
    const computeCompleteAddress = useCallback(() => {
        const parts: string[] = [];
        const findName = (list: LocationItem[], code: string) =>
            list.find((i) => i.code === code)?.name;

        if (selectedBarangay)
            parts.push(findName(barangays, selectedBarangay) || '');
        if (selectedCity)
            parts.push(
                findName(cities, selectedCity) ||
                    (selectedCity === '104302000' ||
                    selectedCity.toLowerCase().includes('balingasag')
                        ? 'Balingasag'
                        : ''),
            );
        if (selectedProvince)
            parts.push(
                findName(provinces, selectedProvince) ||
                    (selectedProvince === '104300000' ||
                    selectedProvince.toLowerCase().includes('misamis oriental')
                        ? 'Misamis Oriental'
                        : ''),
            );
        if (selectedRegion)
            parts.push(
                findName(regions, selectedRegion) ||
                    (selectedRegion === '100000000'
                        ? 'Northern Mindanao (Region X)'
                        : ''),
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

    // Keep data.address updated as location components change
    useEffect(() => {
        const fullAddr = computeCompleteAddress();
        setData('address', fullAddr);
    }, [computeCompleteAddress, setData]);

    // Location change handlers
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
                    const cityList = await fetchCitiesMunicipalities(
                        misOr.code,
                    );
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

    // Phone input handler + auto-formatting (09XX-XXX-XXXX)
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, '').slice(0, 11);
        if (value.length > 4 && value.length <= 7) {
            value = `${value.slice(0, 4)}-${value.slice(4)}`;
        } else if (value.length > 7) {
            value = `${value.slice(0, 4)}-${value.slice(4, 7)}-${value.slice(7, 11)}`;
        }

        setPhone(value);
        setData('contact_number', value);
        if (phoneError) {
            setPhoneError('');
        }
        if (errors.contact_number) {
            clearErrors('contact_number');
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const validateAndSetFile = (file: File): boolean => {
        const validExtensions = ['pdf', 'jpg', 'jpeg', 'png'];
        const ext = file.name.split('.').pop()?.toLowerCase();

        if (!ext || !validExtensions.includes(ext)) {
            toast.error(
                'Invalid file format. Please upload a PDF, JPG, or PNG document.',
            );
            return false;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error('File size exceeds the 5MB limit.');
            return false;
        }

        setData('loi_file', file);
        setSelectedFile(file);
        return true;
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        if (file) {
            validateAndSetFile(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile) {
            validateAndSetFile(droppedFile);
        }
    };

    const handleRemoveFile = () => {
        setData('loi_file', null);
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const resetLocationDefaults = () => {
        setSelectedRegion('100000000');
        setSelectedProvince('104300000');
        setSelectedCity('104302000');
        setSelectedBarangay('');
        setRegions(DEFAULT_REGIONS);
        setProvinces(REGION_10_PROVINCES);
        setCities(MISAMIS_ORIENTAL_CITIES);
        setBarangays(BALINGASAG_BARANGAYS);
        setPhone('');
        setPhoneError('');
    };

    const handleClose = (isOpen: boolean) => {
        if (!isOpen && !processing) {
            reset();
            clearErrors();
            resetLocationDefaults();
            setSelectedFile(null);
            setIsDragging(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            onOpenChange(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Phone validation (matches public registration)
        const cleanPhone = phone.replace(/-/g, '');
        let phoneValidationMsg: string | null = null;
        if (cleanPhone.length < 11) {
            phoneValidationMsg =
                'Mobile number must be 11 digits starting with 09';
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

        // Location check
        if (!selectedBarangay) {
            toast.error('Please select a Barangay for the complete address.');
            return;
        }

        post(route('market-supervisor.walk-in.register'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Walk-in vendor registered successfully!');
                handleClose(false);
                onSuccess?.();
            },
            onError: (err) => {
                console.error('Walk-in registration errors:', err);
                const firstErrorMessage = Object.values(err)[0];
                toast.error(
                    typeof firstErrorMessage === 'string'
                        ? firstErrorMessage
                        : 'Please correct the highlighted form errors.',
                );
            },
        });
    };

    const isImageFile = (fileName: string) => {
        return /\.(jpg|jpeg|png)$/i.test(fileName);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent
                showCloseButton={false}
                className="max-w-xl p-0 overflow-hidden border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] shadow-2xl rounded-2xl"
            >
                <div className="relative">
                    <form onSubmit={handleSubmit} className="relative">
                        {/* ── Modal Header ── */}
                        <div className="relative px-6 py-3 border-b border-blue-200/80 dark:border-blue-900/60 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 text-white shadow-sm overflow-hidden">
                            {/* Decorative subtle ambient pattern */}
                            <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10 blur-xl" />
                            <div className="pointer-events-none absolute -left-6 -bottom-6 h-24 w-24 rounded-full bg-indigo-400/20 blur-lg" />

                            <DialogHeader className="relative space-y-0 text-left">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3.5">
                                        <div className="shrink-0 flex items-center justify-center rounded-xl bg-white/15 p-2 ring-1 ring-white/25 backdrop-blur-md shadow-sm">
                                            <UserPlus className="h-6 w-6 text-white stroke-[2.3]" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <DialogTitle className="text-base sm:text-lg font-bold text-white tracking-tight">
                                                Register Walk-in Vendor
                                            </DialogTitle>
                                            <DialogDescription className="text-xs font-normal text-blue-100">
                                                Onboard an on-site vendor with
                                                system credentials & LOI
                                            </DialogDescription>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge
                                            variant="outline"
                                            className="hidden sm:inline-flex border-white/30 bg-white/15 backdrop-blur-md px-2.5 py-1 text-[10.5px] font-semibold text-white tracking-wide shadow-xs"
                                        >
                                            Walk-In / On-Site
                                        </Badge>
                                        <button
                                            type="button"
                                            onClick={() => handleClose(false)}
                                            aria-label="Close modal"
                                            className="h-8 w-8 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer shadow-2xs shrink-0"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </DialogHeader>

                            {/* Micro-Banner */}
                            <div className="relative mt-3.5 flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/10 backdrop-blur-md px-3.5 py-2 text-xs text-blue-50 shadow-inner">
                                <ShieldCheck className="h-4 w-4 shrink-0 text-blue-200" />
                                <p className="text-[11.5px] leading-relaxed">
                                    Credentials auto-generate upon saving.
                                    Physical LOI submission is subject to
                                    validation.
                                </p>
                            </div>
                        </div>

                        {/* Form Body */}
                        <div className="max-h-[60vh] space-y-4 overflow-y-auto px-6 py-4">
                            {/* Personal Details Section */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-1 dark:border-slate-800">
                                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Personal Information
                                    </h4>
                                    <span className="text-[9.5px] text-slate-400 font-medium">
                                        Required *
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="first_name"
                                            className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            First Name{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </Label>
                                        <div className="relative">
                                            <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                id="first_name"
                                                placeholder="Juan"
                                                value={data.first_name}
                                                onChange={(e) =>
                                                    setData(
                                                        'first_name',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-8 rounded-lg border-slate-200 hover:border-slate-300 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:hover:border-slate-700 dark:bg-slate-900/60 dark:focus-visible:border-blue-500"
                                                disabled={processing}
                                                required
                                            />
                                        </div>
                                        {errors.first_name && (
                                            <p className="text-[10px] font-medium text-red-500">
                                                {errors.first_name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between">
                                            <Label
                                                htmlFor="middle_name"
                                                className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Middle Name
                                            </Label>
                                            <span className="text-[9.5px] text-slate-400">
                                                Optional
                                            </span>
                                        </div>
                                        <div className="relative">
                                            <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                id="middle_name"
                                                placeholder="Reyes"
                                                value={data.middle_name}
                                                onChange={(e) =>
                                                    setData(
                                                        'middle_name',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-8 rounded-lg border-slate-200 hover:border-slate-300 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:hover:border-slate-700 dark:bg-slate-900/60 dark:focus-visible:border-blue-500"
                                                disabled={processing}
                                            />
                                        </div>
                                        {errors.middle_name && (
                                            <p className="text-[10px] font-medium text-red-500">
                                                {errors.middle_name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="last_name"
                                            className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            Last Name{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </Label>
                                        <div className="relative">
                                            <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                id="last_name"
                                                placeholder="Dela Cruz"
                                                value={data.last_name}
                                                onChange={(e) =>
                                                    setData(
                                                        'last_name',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-8 rounded-lg border-slate-200 hover:border-slate-300 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:hover:border-slate-700 dark:bg-slate-900/60 dark:focus-visible:border-blue-500"
                                                disabled={processing}
                                                required
                                            />
                                        </div>
                                        {errors.last_name && (
                                            <p className="text-[10px] font-medium text-red-500">
                                                {errors.last_name}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Contact Details Section */}
                            <div className="space-y-2">
                                <div className="border-b border-slate-100 pb-1 dark:border-slate-800">
                                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Contact Information
                                    </h4>
                                </div>

                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="email"
                                            className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            Email Address{' '}
                                            <span className="font-normal text-slate-400">
                                                (Optional)
                                            </span>
                                        </Label>
                                        <div className="relative">
                                            <Mail className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder="vendor@example.com (or leave empty)"
                                                value={data.email}
                                                onChange={(e) =>
                                                    setData(
                                                        'email',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-8 rounded-lg border-slate-200 hover:border-slate-300 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:hover:border-slate-700 dark:bg-slate-900/60 dark:focus-visible:border-blue-500"
                                                disabled={processing}
                                            />
                                        </div>
                                        <p className="text-[9.5px] text-slate-400">
                                            Leave empty if vendor has no email. A local login ID will be auto-generated.
                                        </p>
                                        {errors.email && (
                                            <p className="text-[10px] font-medium text-red-500">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="contact_number"
                                            className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            Phone Number (PH){' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </Label>
                                        <div className="relative">
                                            <Phone className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                id="contact_number"
                                                type="tel"
                                                placeholder="0912-345-6789"
                                                value={phone}
                                                onChange={handlePhoneChange}
                                                maxLength={13}
                                                className={`h-8 rounded-lg border-slate-200 hover:border-slate-300 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:hover:border-slate-700 dark:bg-slate-900/60 dark:focus-visible:border-blue-500 ${
                                                    phoneError ||
                                                    errors.contact_number
                                                        ? 'border-red-500 focus-visible:border-red-500'
                                                        : ''
                                                }`}
                                                disabled={processing}
                                                required
                                            />
                                        </div>
                                        {(phoneError ||
                                            errors.contact_number) && (
                                            <p className="text-[10px] font-medium text-red-500">
                                                {phoneError ||
                                                    errors.contact_number}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Location Section - Cascading Dropdowns */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-1 dark:border-slate-800">
                                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Address / Location
                                    </h4>
                                    <span className="text-[9.5px] text-slate-400 font-medium">
                                        Dropdown Selection *
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    <LocationDropdown
                                        label="Region"
                                        value={selectedRegion}
                                        onChange={handleRegionChange}
                                        options={regions}
                                        placeholder="Select Region"
                                        isLoading={isLoadingLocations}
                                        className="text-xs"
                                    />

                                    <LocationDropdown
                                        label="Province"
                                        value={selectedProvince}
                                        onChange={handleProvinceChange}
                                        options={provinces}
                                        placeholder="Select Province"
                                        disabled={!selectedRegion}
                                        className="text-xs"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    <LocationDropdown
                                        label="City/Municipality"
                                        value={selectedCity}
                                        onChange={handleCityChange}
                                        options={cities}
                                        placeholder="Select City/Municipality"
                                        disabled={!selectedProvince}
                                        className="text-xs"
                                    />

                                    <LocationDropdown
                                        label="Barangay"
                                        value={selectedBarangay}
                                        onChange={handleBarangayChange}
                                        options={barangays}
                                        placeholder="Select Barangay"
                                        disabled={!selectedCity}
                                        className="text-xs"
                                    />
                                </div>

                                {errors.address && (
                                    <p className="text-[10px] font-medium text-red-500">
                                        {errors.address}
                                    </p>
                                )}
                            </div>

                            {/* Streamlined Compact LOI Dropzone */}
                            <div className="space-y-1.5 pt-0.5">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-1 dark:border-slate-800">
                                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Paper Letter of Intent (LOI)
                                    </h4>
                                    <span className="text-[9.5px] text-slate-400">
                                        Optional
                                    </span>
                                </div>

                                <label className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-50/50 hover:bg-emerald-100/60 hover:border-emerald-500/50 p-2.5 cursor-pointer transition-all dark:border-emerald-500/20 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 dark:hover:border-emerald-500/40">
                                    <input
                                        type="checkbox"
                                        checked={data.paper_loi_verified}
                                        onChange={(e) =>
                                            setData('paper_loi_verified', e.target.checked)
                                        }
                                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                                    />
                                    <div className="text-left">
                                        <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                                            Signed Paper LOI Verified in Office
                                        </span>
                                        <p className="text-[10px] text-emerald-700/80 dark:text-emerald-400/80">
                                            Vendor has submitted a physical signed Letter of Intent. Check to approve immediately without digital file upload.
                                        </p>
                                    </div>
                                </label>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    className="hidden"
                                    onChange={handleFileChange}
                                    disabled={processing || data.paper_loi_verified}
                                />

                                {!selectedFile ? (
                                    <div
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        className={`group cursor-pointer rounded-lg border border-dashed px-3 py-2 text-left transition-all duration-200 flex items-center justify-between gap-2.5 ${
                                            isDragging
                                                ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/30'
                                                : 'border-slate-200 bg-slate-50/50 hover:border-blue-500 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-blue-500/80 dark:hover:bg-blue-950/20'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-blue-100/70 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors dark:bg-blue-950/60 dark:text-blue-400 dark:group-hover:bg-blue-600 dark:group-hover:text-white">
                                                <UploadCloud className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                                                    Click to browse or drop
                                                    paper LOI
                                                </p>
                                                <p className="text-[9.5px] text-slate-400">
                                                    PDF, JPG, PNG • Max 5MB
                                                </p>
                                            </div>
                                        </div>
                                        <span className="hidden sm:inline-block shrink-0 rounded bg-slate-200/70 px-2 py-0.5 text-[9.5px] font-semibold text-slate-600 group-hover:bg-blue-600 group-hover:text-white dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-blue-500 transition-colors">
                                            Browse
                                        </span>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between rounded-lg border border-blue-200/80 bg-blue-50/40 px-3 py-1.5 shadow-2xs dark:border-blue-900/40 dark:bg-blue-950/30">
                                        <div className="flex items-center gap-2.5 overflow-hidden">
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
                                                {isImageFile(
                                                    selectedFile.name,
                                                ) ? (
                                                    <ImageIcon className="h-3.5 w-3.5" />
                                                ) : (
                                                    <FileText className="h-3.5 w-3.5" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                                                    {selectedFile.name}
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[9.5px] text-slate-500 font-mono">
                                                        {formatFileSize(
                                                             selectedFile.size,
                                                        )}
                                                    </span>
                                                    <span className="inline-flex items-center gap-0.5 text-[9.5px] font-medium text-emerald-600 dark:text-emerald-400">
                                                        <CheckCircle2 className="h-2.5 w-2.5" />{' '}
                                                        Attached
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={handleRemoveFile}
                                            disabled={processing}
                                            className="h-6 w-6 rounded text-slate-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors"
                                            title="Remove attached file"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                )}

                                {errors.loi_file && (
                                    <p className="text-[10px] font-medium text-red-500">
                                        {errors.loi_file}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* ── Modal Footer ── */}
                        <div className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/90 dark:bg-slate-900/60 px-6 py-3.5">
                            <DialogFooter className="flex flex-row items-center gap-3 sm:space-x-0 w-full">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => handleClose(false)}
                                    disabled={processing}
                                    className="flex-1 h-9.5 rounded-xl border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white transition-colors"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 h-9.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold text-xs sm:text-sm shadow-sm hover:shadow-md hover:shadow-blue-500/25 transition-all"
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            <span>Registering Vendor...</span>
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus className="mr-2 h-4 w-4" />
                                            <span>Register Walk-in Vendor</span>
                                        </>
                                    )}
                                </Button>
                            </DialogFooter>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default RegisterWalkInVendorModal;
