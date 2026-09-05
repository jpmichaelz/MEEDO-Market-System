import { toJpeg, toPng } from 'html-to-image';

export type ReceiptImageFormat = 'png' | 'jpeg';

export interface DownloadReceiptOptions {
    filename?: string;
    format?: ReceiptImageFormat;
    quality?: number;
}

/**
 * Modern High-Fidelity Official Receipt Image Downloader
 *
 * Uses html-to-image for full compatibility with modern Tailwind CSS v4
 * (including oklch() color spaces), exporting crisp, authentic PNG or JPG images.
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

    const options = {
        backgroundColor: '#ffffff',
        pixelRatio: 2.5, // 2.5x high-resolution / Retina quality for crisp fonts and borders
        cacheBust: true,
        quality: quality,
    };

    const dataUrl =
        format === 'jpeg'
            ? await toJpeg(receiptElement, options)
            : await toPng(receiptElement, options);

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = cleanFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
