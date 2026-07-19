type VendorQrCardOptions = {
    qrCodeUrl: string;
    vendorName: string;
    stallNumber?: string | null;
};

function roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Failed to load QR code image'));
        img.src = src;
    });
}

function wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return ['Vendor'];
    }

    const lines: string[] = [];
    let current = words[0];

    for (let i = 1; i < words.length; i++) {
        const next = `${current} ${words[i]}`;
        if (ctx.measureText(next).width <= maxWidth) {
            current = next;
        } else {
            lines.push(current);
            current = words[i];
        }
    }

    lines.push(current);
    return lines.slice(0, 2);
}

/**
 * Builds a branded vendor QR card (PNG) and triggers a browser download.
 * Layout: header → QR → vendor name → stall number → footer.
 */
export async function downloadVendorQrCard({
    qrCodeUrl,
    vendorName,
    stallNumber,
}: VendorQrCardOptions): Promise<void> {
    const width = 720;
    const height = 960;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('Canvas is not supported in this browser');
    }

    // Background
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, width, height);

    // Card surface
    const pad = 36;
    roundRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Header band
    roundRect(ctx, pad, pad, width - pad * 2, 140, 28);
    ctx.fillStyle = '#2563eb';
    ctx.fill();
    // Square off bottom corners of header
    ctx.fillRect(pad, pad + 100, width - pad * 2, 40);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MEEDO MARKET', width / 2, pad + 58);

    ctx.font = '500 16px system-ui, sans-serif';
    ctx.fillStyle = '#bfdbfe';
    ctx.fillText('Vendor Verification Card', width / 2, pad + 92);

    // QR frame
    const qrSize = 340;
    const qrX = (width - qrSize) / 2;
    const qrY = 220;

    roundRect(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();

    const qrImage = await loadImage(qrCodeUrl);
    ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);

    // Vendor name
    const name = vendorName.trim() || 'Vendor';
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const nameLines = wrapText(ctx, name, width - pad * 2 - 48);
    const nameStartY = qrY + qrSize + 70;
    nameLines.forEach((line, index) => {
        ctx.fillText(line, width / 2, nameStartY + index * 42);
    });

    // Stall number badge
    const stallLabel = stallNumber
        ? `Stall ${stallNumber}`
        : 'Stall not assigned';
    const badgeY = nameStartY + nameLines.length * 42 + 28;
    ctx.font = '600 20px system-ui, sans-serif';
    const badgeTextWidth = ctx.measureText(stallLabel).width;
    const badgePadX = 28;
    const badgeW = badgeTextWidth + badgePadX * 2;
    const badgeH = 44;
    const badgeX = (width - badgeW) / 2;

    roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 22);
    ctx.fillStyle = stallNumber ? '#eff6ff' : '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = stallNumber ? '#93c5fd' : '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = stallNumber ? '#1d4ed8' : '#64748b';
    ctx.fillText(stallLabel, width / 2, badgeY + 29);

    // Footer
    ctx.fillStyle = '#64748b';
    ctx.font = '500 15px system-ui, sans-serif';
    ctx.fillText(
        'Present this QR at market entrance or inspections',
        width / 2,
        height - pad - 48,
    );

    const safeName =
        name
            .replace(/[^\w\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
            .toLowerCase() || 'vendor';

    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `${safeName}-qr-card.png`;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
