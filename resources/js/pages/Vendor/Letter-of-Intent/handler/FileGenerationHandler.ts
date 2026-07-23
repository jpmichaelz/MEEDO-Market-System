import type { FormData } from '../type';

export const formatName = (name: string) => {
    if (!name) return '';
    return name
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

export const generateLoiBody = (data: FormData) => {
    if (!data.recipient || !data.address || !data.stallLocation) return '';

    const formattedLocation = formatName(data.stallLocation);

    return `Ako si ${data.recipient}, nagpuyo sa ${data.address}, nagpangayo og pormal nga pagtugot gikan sa inyong buhatan alang sa pag-abang og stall sa Balingasag Public Market. Gusto nako ipahibalo nga interesado ko sa pag-negosyo sulod sa ${formattedLocation}, sa ${data.section} section sa palengke. Ako nagpasalig nga magtuman sa tanan nga regulasyon ug polisiya sa palengke. Dako akong pagpasalamat sa inyong panahon ug konsiderasyon.`;
};

export const handlePrintAction = async (
    data: FormData,
    loiGeneratedBody: string,
    setIsPrinting: (value: boolean) => void,
) => {
    if (!data.recipient || !data.address || !data.stallLocation) {
        return;
    }

    setIsPrinting(true);

    try {
        const params = new URLSearchParams({
            recipient: data.recipient,
            address: data.address,
            subject: 'Application to Lease Market Stall',
            body: loiGeneratedBody,
            section: data.section,
        });

        // Simply open the PDF in a new tab - let browser handle print dialog
        window.open(
            `/vendor/letter-of-intent/download?${params.toString()}`,
            '_blank',
        );

        // Reset printing state after a short delay
        setTimeout(() => setIsPrinting(false), 2000);
    } catch (error) {
        console.error('Failed to open PDF:', error);
        setIsPrinting(false);
    }
};

export const isFormInvalid = (data: FormData, isPrinting: boolean) => {
    const isPublicMarket =
        data.stallLocation === 'Balingasag Public Market' ||
        data.stallLocation === 'public_market';

    return (
        !data.recipient ||
        !data.address ||
        !data.stallLocation ||
        (isPublicMarket && !data.section) ||
        isPrinting
    );
};
