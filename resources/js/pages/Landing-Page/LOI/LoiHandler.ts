import type { LoiFormData } from '@/types/loi-types';

export const formatName = (name: string) => {
    if (!name) return '';
    return name
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

export const isMarketEstablishment = (location: string) => {
    if (!location) return false;
    const normalized = location.toLowerCase().replace(/_/g, ' ').trim();
    return normalized.includes('public market') || normalized.includes('balingasag public market') || normalized === 'market';
};

export const generateLoiBody = (data: LoiFormData) => {
    if (!data.recipient || !data.address || !data.stallLocation) return '';

    const formattedLocation = formatName(data.stallLocation);
    const isPublicMarket = isMarketEstablishment(data.stallLocation);
    const sectionInfo =
        isPublicMarket && data.section ? ` sa ${data.section} Section` : '';

    return `Ako si ${data.recipient}, nagpuyo sa ${data.address}, pormal nga nagatugyan sa kining sulat sa intensyon (Letter of Intent) alang sa pag-abang og stall sa ${formattedLocation}${sectionInfo}.\n\nKini nga aplikasyon nagsilbing pormal nga pamatuod sa akong intensyon nga mag-negosyo ug magtukod og panginabuhian sulod sa atong pampublikong merkado. Ako nagapasalig nga madasigong magatuman sa tanang balaod, regulasyon, ug mga ordenansa nga gipatuman sa LGU ug sa buhatan sa MEEDO.\n\nLaum ko ang inyong positibo nga pagtagad ug pag-aproba sa kining akong aplikasyon. Dako kaayo nga pasalamat.`;
};

export const handlePrintAction = async (
    data: LoiFormData,
    loiGeneratedBody: string,
    setIsPrinting: (value: boolean) => void,
    format: 'pdf' | 'docx' = 'pdf',
) => {
    if (!data.recipient || !data.address || !data.stallLocation) {
        return;
    }

    setIsPrinting(true);

    try {
        const isPublicMarket = isMarketEstablishment(data.stallLocation);

        const params = new URLSearchParams({
            recipient: data.recipient,
            address: data.address,
            subject: 'Application to Lease Market Stall',
            body: loiGeneratedBody,
            section: isPublicMarket ? data.section : '',
            format: format,
        });

        const downloadUrl = `/loi-wizard/download?${params.toString()}`;
        const cleanName =
            data.recipient.replace(/[^a-zA-Z0-9]/g, '_') || 'Applicant';
        const filename =
            format === 'pdf'
                ? `Letter_of_Intent_${cleanName}.pdf`
                : `Letter_of_Intent_${cleanName}.doc`;

        // Direct download trigger: prevents popup blocking on mobile browsers
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', filename);
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();

        setTimeout(() => {
            if (document.body.contains(link)) {
                document.body.removeChild(link);
            }
            setIsPrinting(false);
        }, 1500);
    } catch (error) {
        console.error('Failed to download document:', error);
        setIsPrinting(false);
    }
};

export const isFormInvalid = (data: LoiFormData, isPrinting: boolean) => {
    const isPublicMarket = isMarketEstablishment(data.stallLocation);

    return (
        !data.recipient ||
        !data.address ||
        !data.stallLocation ||
        (isPublicMarket && !data.section) ||
        isPrinting
    );
};
