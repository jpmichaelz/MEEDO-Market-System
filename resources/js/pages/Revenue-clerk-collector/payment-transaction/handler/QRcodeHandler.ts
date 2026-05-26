export type VendorQrPayload = {
    vendor_id: number;
    vendor_name: string;
};

export function parseVendorQr(raw: string): VendorQrPayload | null {
    const trimmed = raw.trim();
    if (!trimmed) {
        return null;
    }

    try {
        const data = JSON.parse(trimmed) as Record<string, unknown>;
        const vendorId = Number(data.vendor_id);
        const vendor_name =
            typeof data.vendor_name === 'string' ? data.vendor_name.trim() : '';

        if (!Number.isFinite(vendorId) || vendorId <= 0 || !vendor_name) {
            return null;
        }

        return { vendor_id: vendorId, vendor_name };
    } catch {
        return null;
    }
}
