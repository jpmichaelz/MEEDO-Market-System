export type VendorQrPayload = {
    vendor_id: number;
    vendor_name: string;
};

export function parseVendorQr(raw: string): VendorQrPayload | null {
    const trimmed = raw.trim();
    if (!trimmed) {
        return null;
    }

    // 1. Try parsing JSON format
    try {
        const data = JSON.parse(trimmed) as Record<string, unknown>;
        const rawId = data.vendor_id ?? data.vendorId ?? data.id ?? data.vendor_id_number;
        const rawName = data.vendor_name ?? data.vendorName ?? data.name ?? data.full_name;

        const vendorId = Number(rawId);
        const vendor_name = typeof rawName === 'string' ? rawName.trim() : '';

        if (Number.isFinite(vendorId) && vendorId > 0 && vendor_name) {
            return { vendor_id: vendorId, vendor_name };
        }
    } catch {
        // Not JSON format
    }

    // 2. Try parsing URL query parameters format (e.g. https://.../vendor?id=12&name=John+Doe or ?vendor_id=12)
    try {
        const url = new URL(trimmed);
        const params = url.searchParams;

        const rawId = params.get('vendor_id') || params.get('vendorId') || params.get('id');
        const rawName = params.get('vendor_name') || params.get('vendorName') || params.get('name');

        const vendorId = Number(rawId);
        const vendor_name = rawName ? rawName.trim() : '';

        if (Number.isFinite(vendorId) && vendorId > 0 && vendor_name) {
            return { vendor_id: vendorId, vendor_name };
        }
    } catch {
        // Not a URL string
    }

    // 3. Try plain string format (e.g. "12:John Doe" or "12-John Doe")
    const match = trimmed.match(/^(\d+)[:|-](.+)$/);
    if (match) {
        const vendorId = Number(match[1]);
        const vendor_name = match[2].trim();
        if (Number.isFinite(vendorId) && vendorId > 0 && vendor_name) {
            return { vendor_id: vendorId, vendor_name };
        }
    }

    return null;
}

