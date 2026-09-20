import { toBlob, toJpeg, toPng } from 'html-to-image';

export type ReceiptImageFormat = 'png' | 'jpeg';

export interface DownloadReceiptOptions {
    filename?: string;
    format?: ReceiptImageFormat;
    quality?: number;
}

/**
 * Convert a base64 Data URL to a native binary Blob
 */
function dataUrlToBlob(dataUrl: string): Blob {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
}

/**
 * Modern High-Fidelity Official Receipt Image Downloader (Mobile & Desktop Compatible)
 *
 * Solves mobile phone browser limitations:
 * 1. iOS Safari blocks <a download> with data URLs — uses Web Share API or Blob URLs.
 * 2. Mobile memory constraints — uses optimized pixel ratio and skipFonts to prevent canvas crashes.
 * 3. Supports native "Save Image" / "Save to Photos" on mobile via navigator.share.
 */
export async function downloadReceiptAsImage(
    receiptElement: HTMLElement,
    filenameOrOptions?: string | DownloadReceiptOptions,
    explicitFormat?: ReceiptImageFormat,
): Promise<void> {
    let filename = 'Official_Receipt.png';
    let format: ReceiptImageFormat = explicitFormat || 'png';
    let quality = 0.95;

    if (typeof filenameOrOptions === 'string') {
        filename = filenameOrOptions;
        if (/\.jpe?g$/i.test(filename)) {
            format = 'jpeg';
        } else if (/\.png$/i.test(filename)) {
            format = 'png';
        }
    } else if (filenameOrOptions && typeof filenameOrOptions === 'object') {
        filename = filenameOrOptions.filename || filename;
        format = filenameOrOptions.format || format;
        quality = filenameOrOptions.quality ?? quality;
    }

    const extension = format === 'jpeg' ? '.jpg' : '.png';
    const cleanFilename = filename.replace(/\.(png|jpe?g|svg)$/i, '') + extension;
    const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';

    const isMobile =
        typeof navigator !== 'undefined' &&
        /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    const isIOS =
        typeof navigator !== 'undefined' &&
        (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
            (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

    // Options tuned to avoid mobile canvas memory crashes and remote font CORS stalls
    const options = {
        backgroundColor: '#ffffff',
        pixelRatio: isMobile ? 2 : 2.5,
        cacheBust: false,
        skipFonts: true, // Prevents mobile font fetching CORS/timeout promise rejections
        quality: quality,
    };

    let blob: Blob | null = null;

    try {
        blob = await toBlob(receiptElement, options);
    } catch (blobErr) {
        console.warn('toBlob failed, attempting dataUrl fallback:', blobErr);
    }

    if (!blob) {
        const dataUrl =
            format === 'jpeg'
                ? await toJpeg(receiptElement, options)
                : await toPng(receiptElement, options);
        blob = dataUrlToBlob(dataUrl);
    }

    // 1. Mobile Web Share API: Native Share Sheet ("Save Image" to Photos / Save to Files)
    if (isMobile && typeof navigator !== 'undefined' && 'share' in navigator) {
        try {
            const file = new File([blob], cleanFilename, { type: mimeType });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: cleanFilename,
                });
                return;
            }
        } catch (shareErr) {
            // If user simply closed/cancelled the share sheet, exit cleanly
            if ((shareErr as Error)?.name === 'AbortError') {
                return;
            }
            console.warn('Navigator share failed, falling back to download link:', shareErr);
        }
    }

    // 2. Blob Object URL Download
    const blobUrl = URL.createObjectURL(blob);

    if (isIOS) {
        // iOS Safari ignores the download attribute on anchor tags for generated files.
        // Opening the blob URL allows iOS users to tap and hold to "Save to Photos" or use native share.
        const newWindow = window.open(blobUrl, '_blank');
        if (!newWindow) {
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = cleanFilename;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } else {
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = cleanFilename;
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(blobUrl);
        }, 1000);
    }
}
