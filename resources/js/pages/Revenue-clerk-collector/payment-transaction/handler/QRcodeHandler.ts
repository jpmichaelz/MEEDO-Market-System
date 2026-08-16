export type VendorQrPayload = {
    vendor_id: number;
    vendor_name: string;
};

export function parseVendorQr(raw: string): VendorQrPayload | null {
    const trimmed = raw.trim();
    if (!trimmed) {
        return null;
    }

    // 1. Try parsing JSON format (e.g. {"vendor_id": 1, "username": "johndoe"})
    try {
        const data = JSON.parse(trimmed) as Record<string, unknown>;
        const rawId = data.vendor_id ?? data.vendorId ?? data.id ?? data.vendor_id_number;
        const rawName = data.vendor_name ?? data.vendorName ?? data.name ?? data.full_name ?? data.username;

        const vendorId = Number(rawId);
        const vendor_name = typeof rawName === 'string' ? rawName.trim() : `Vendor #${vendorId}`;

        if (Number.isFinite(vendorId) && vendorId > 0) {
            return { vendor_id: vendorId, vendor_name: vendor_name || `Vendor #${vendorId}` };
        }
    } catch {
        // Not JSON format
    }

    // 2. Try parsing URL query parameters format
    try {
        const url = new URL(trimmed);
        const params = url.searchParams;

        const rawId = params.get('vendor_id') || params.get('vendorId') || params.get('id');
        const rawName = params.get('vendor_name') || params.get('vendorName') || params.get('name');

        const vendorId = Number(rawId);
        const vendor_name = rawName ? rawName.trim() : `Vendor #${vendorId}`;

        if (Number.isFinite(vendorId) && vendorId > 0) {
            return { vendor_id: vendorId, vendor_name: vendor_name || `Vendor #${vendorId}` };
        }
    } catch {
        // Not a URL string
    }

    // 3. Try plain string format (e.g. "12:John Doe" or "12-John Doe" or plain "12")
    const match = trimmed.match(/^(\d+)(?:[:|-](.+))?$/);
    if (match) {
        const vendorId = Number(match[1]);
        const vendor_name = match[2] ? match[2].trim() : `Vendor #${vendorId}`;
        if (Number.isFinite(vendorId) && vendorId > 0) {
            return { vendor_id: vendorId, vendor_name };
        }
    }

    return null;
}

