export type VendorQrPayload = {
    vendor_id: string | number;
    vendor_name: string;
    raw_identifier?: string;
    target_stall_number?: string;
    target_rental_id?: number;
};

export function parseVendorQr(raw: string): VendorQrPayload | null {
    if (!raw || typeof raw !== 'string') {
        return null;
    }

    const trimmed = raw.trim();
    if (!trimmed) {
        return null;
    }

    // 1. Try parsing JSON format (e.g. {"vendor_id": 1, "stall_number": "A-01", "rental_id": 5})
    try {
        const parsed = JSON.parse(trimmed);
        const data = (
            typeof parsed === 'object' && parsed !== null
                ? parsed.data || parsed.vendor || parsed
                : {}
        ) as Record<string, unknown>;

        const rawId =
            data.vendor_id ??
            data.vendorId ??
            data.user_id ??
            data.userId ??
            data.id ??
            data.vendor_id_number ??
            data.rental_id ??
            data.stall_id;

        const targetStall =
            data.stall_number ??
            data.stallNumber ??
            data.stall_no ??
            data.stall;

        const targetRental =
            data.rental_id ??
            data.rentalId ??
            data.stall_rental_id;

        const rawName =
            data.vendor_name ??
            data.vendorName ??
            data.name ??
            data.full_name ??
            data.username ??
            data.email;

        // If numeric ID is present
        if (rawId !== undefined && rawId !== null && rawId !== '') {
            const numId = Number(rawId);
            const vendor_name =
                typeof rawName === 'string' && rawName.trim()
                    ? rawName.trim()
                    : Number.isFinite(numId)
                      ? `Vendor #${numId}`
                      : String(rawId);
            return {
                vendor_id: Number.isFinite(numId) ? numId : String(rawId),
                vendor_name,
                raw_identifier: String(rawId),
                target_stall_number: targetStall ? String(targetStall).trim() : undefined,
                target_rental_id: targetRental ? Number(targetRental) : undefined,
            };
        }

        // If no ID field but username exists
        if (typeof data.username === 'string' && data.username.trim()) {
            const username = data.username.trim();
            return {
                vendor_id: username,
                vendor_name:
                    typeof rawName === 'string' && rawName.trim()
                        ? rawName.trim()
                        : username,
                raw_identifier: username,
                target_stall_number: targetStall ? String(targetStall).trim() : undefined,
                target_rental_id: targetRental ? Number(targetRental) : undefined,
            };
        }
    } catch {
        // Not JSON format
    }

    // 2. Try parsing URL format (e.g. http://localhost/rcc/vendors/1/payments or query params)
    try {
        const url = new URL(trimmed);
        const params = url.searchParams;

        const rawId =
            params.get('vendor_id') ||
            params.get('vendorId') ||
            params.get('vendor') ||
            params.get('user_id') ||
            params.get('userId') ||
            params.get('id');

        const targetStall =
            params.get('stall_number') ||
            params.get('stallNumber') ||
            params.get('stall');

        const targetRental =
            params.get('rental_id') ||
            params.get('rentalId');

        const rawName =
            params.get('vendor_name') ||
            params.get('vendorName') ||
            params.get('name') ||
            params.get('username');

        if (rawId) {
            const numId = Number(rawId);
            const vendor_name = rawName
                ? rawName.trim()
                : Number.isFinite(numId)
                  ? `Vendor #${numId}`
                  : rawId;
            return {
                vendor_id: Number.isFinite(numId) ? numId : rawId,
                vendor_name,
                raw_identifier: rawId,
                target_stall_number: targetStall ? String(targetStall).trim() : undefined,
                target_rental_id: targetRental ? Number(targetRental) : undefined,
            };
        }

        // Check URL pathname for /vendors/1, /users/1, /manage-vendors/1, or /storage/qrcodes/vendor_1.svg
        const pathMatch = url.pathname.match(
            /\/(?:vendors|users|manage-vendors|qrcodes\/vendor)[/_](\d+)/i,
        );
        if (pathMatch && pathMatch[1]) {
            const vendorId = Number(pathMatch[1]);
            return {
                vendor_id: vendorId,
                vendor_name: `Vendor #${vendorId}`,
                raw_identifier: String(vendorId),
            };
        }
    } catch {
        // Not a valid URL string
    }

    // 3. Try prefixed vendor / SVG filename format (e.g. "vendor_1.svg", "vendor_1", "vendor-1", "VND-000001", "VND-1", "VENDOR-1")
    const prefixMatch = trimmed.match(
        /^(?:vendor[_-]?|vnd[_-]?|rnt[_-]?)0*(\d+)(?:\.svg)?$/i,
    );
    if (prefixMatch && prefixMatch[1]) {
        const vendorId = Number(prefixMatch[1]);
        if (Number.isFinite(vendorId) && vendorId > 0) {
            return {
                vendor_id: vendorId,
                vendor_name: `Vendor #${vendorId}`,
                raw_identifier: String(vendorId),
            };
        }
    }

    // 4. Try plain number with optional name format (e.g. "12:John Doe" or "12 - John Doe" or plain "12")
    const plainNumMatch = trimmed.match(/^(\d+)(?:[:|-]\s*(.+))?$/);
    if (plainNumMatch) {
        const vendorId = Number(plainNumMatch[1]);
        const vendor_name = plainNumMatch[2]
            ? plainNumMatch[2].trim()
            : `Vendor #${vendorId}`;
        if (Number.isFinite(vendorId) && vendorId > 0) {
            return {
                vendor_id: vendorId,
                vendor_name,
                raw_identifier: String(vendorId),
            };
        }
    }

    // 5. Try plain alphanumeric username or stall code (e.g. "biano", "bliss", "Lambago-1", "STALL-250")
    if (/^[a-zA-Z0-9_-]{2,50}$/.test(trimmed)) {
        return {
            vendor_id: trimmed,
            vendor_name: trimmed,
            raw_identifier: trimmed,
        };
    }

    return null;
}
