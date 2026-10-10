/**
 * Global stall status utilities shared across vendor and market supervisor modules
 */

import {
    STALL_SVG_COLORS as STATUS_COLORS,
    type StallColors,
    type StallSvgColors,
} from '@/consts/color';

export { STATUS_COLORS };
export type { StallColors, StallSvgColors };

export const STALL_STATUS = {
    under_maintenance: '/FloorPlanMaps/StallImages/Under_Maintenance_Stall.svg',
    occupied: '/FloorPlanMaps/StallImages/Occupied_Stall.svg',
    missed_payments: '/FloorPlanMaps/StallImages/Missed_Payments_Stall.svg',
    available: '/FloorPlanMaps/StallImages/Vacant_Stall.svg',
    stall_selected: '/FloorPlanMaps/StallImages/selected_stall.svg',
    reserved: '/FloorPlanMaps/StallImages/reserved_stall.svg',
} as const;

export const ESTABLISHMENT_MAPS = {
    public_gymnasium: '/FloorPlanMaps/Public_Gymnasium_Floor_Plan2.svg',
    lambago_cafe_barangay_6: '/FloorPlanMaps/Lambago_Cafe_BG6.svg',
    public_market: '/FloorPlanMaps/Public_Market_Floor_Plan_wSection.svg',
    bus_terminal: '/FloorPlanMaps/BusTerminal.svg',
    lambago_cafe_barangay_3: '/FloorPlanMaps/Lambago_Cafe_BG3.svg',
    memory_square: '/FloorPlanMaps/Memory_Square_floorPlan.svg',
} as const;

/**
 * Natural SVG dimensions (width x height in px) for each establishment.
 * Used to calculate the correct initial zoom so the map starts at a
 * Google Maps–like overview instead of being squished by object-contain.
 */
export const ESTABLISHMENT_SVG_DIMENSIONS: Record<string, { width: number; height: number }> = {
    public_gymnasium: { width: 2062, height: 944 },
    lambago_cafe_barangay_6: { width: 1358, height: 480 },
    lambago_cafe_barangay_3: { width: 1048, height: 295 },
    public_market: { width: 1368, height: 691 },
    bus_terminal: { width: 1380, height: 1380 },
    memory_square: { width: 904, height: 646 },
};

/**
 * Get SVG path for stall based on status and occupation
 */
export const getStallStatusSvg = (
    status: string,
    isOccupied: boolean,
): string => {
    if (status === 'missed_payments') {
        return STALL_STATUS.missed_payments;
    }

    if (isOccupied) {
        return STALL_STATUS.occupied;
    }

    switch (status) {
        case 'maintenance':
            return STALL_STATUS.under_maintenance;
        case 'occupied':
            return STALL_STATUS.occupied;
        case 'reserved':
            return STALL_STATUS.reserved;
        case 'missed_payments':
            return STALL_STATUS.missed_payments;
        case 'available':
        default:
            return STALL_STATUS.available;
    }
};

const getSafeRectBounds = (rect: SVGRectElement) => {
    let width = parseFloat(rect.getAttribute('width') || '0');
    let height = parseFloat(rect.getAttribute('height') || '0');
    let x = parseFloat(rect.getAttribute('x') || '0');
    let y = parseFloat(rect.getAttribute('y') || '0');

    // Only query layout engine (reflow) if attributes are missing
    if (!width || !height) {
        try {
            const bbox = rect.getBBox();
            x = bbox.x;
            y = bbox.y;
            width = bbox.width;
            height = bbox.height;
        } catch {
            // Fallback if not currently in render tree
        }
    }

    return { x, y, width, height };
};

/**
 * Apply stall styling to SVG element
 */
export const applyStallStyling = (
    el: Element,
    svgPath: string,
    stallNumber?: string,
    title?: string | null,
) => {
    const rect = el as SVGRectElement;

    // Check if the same image is already applied to avoid unnecessary DOM manipulation
    const existingImages = rect.parentElement?.querySelectorAll(
        'image.stall-status-image',
    );
    const existingImage = existingImages && existingImages.length > 0 ? existingImages[0] : null;
    const currentHref =
        existingImage?.getAttribute('href') ||
        existingImage?.getAttributeNS('http://www.w3.org/1999/xlink', 'href');

    if (existingImage && currentHref === svgPath) {
        // Even if image is same, still update stall number / title if needed
        updateStallNumber(rect, stallNumber, title);
        return;
    }

    // Clean up all existing stall status images
    if (existingImages) {
        existingImages.forEach((img) => img.remove());
    }

    // Get the rect's dimensions and position safely
    const bounds = getSafeRectBounds(rect);

    // Create image element
    const image = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'image',
    );
    image.setAttribute('href', svgPath);
    image.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', svgPath);
    image.setAttribute('x', bounds.x.toString());
    image.setAttribute('y', bounds.y.toString());
    image.setAttribute('width', bounds.width.toString());
    image.setAttribute('height', bounds.height.toString());
    image.setAttribute('class', 'stall-status-image');
    image.style.pointerEvents = 'none';

    // Insert the image after the rect
    rect.parentNode?.insertBefore(image, rect.nextSibling);

    // Update stall number overlay
    updateStallNumber(rect, stallNumber, title);

    // Hide the original rect fill and apply distinctive stroke / drop-shadow
    const isSelected = svgPath.includes('selected_stall.svg');
    rect.style.fill = 'transparent';
    if (isSelected) {
        rect.style.stroke = '#2563eb';
        rect.style.strokeWidth = '2.5px';
        rect.style.filter = 'drop-shadow(0 0 6px rgba(37, 99, 235, 0.65))';
    } else {
        rect.style.filter = '';
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
            rect.style.stroke = 'transparent';
            rect.style.strokeWidth = '12px';
            rect.style.paintOrder = 'stroke fill';
        } else {
            rect.style.stroke = '#374151';
            rect.style.strokeWidth = '1';
        }
    }
};

/**
 * Update stall number / title text overlay on SVG element
 * Displays only the clean stall number or custom title in a compact, non-intrusive badge.
 */
const updateStallNumber = (
    rect: SVGRectElement,
    stallNumber?: string,
    title?: string | null,
) => {
    const parentElement = rect.parentElement;
    if (!parentElement) return;

    // If no stall number or title provided, clean up if needed
    if (!stallNumber && !title) {
        const existingElements = parentElement.querySelectorAll(
            'text.stall-number, rect.stall-number-bg',
        );
        existingElements.forEach((el) => el.remove());
        return;
    }

    let displayNum = '';
    if (title && title.trim().length > 0) {
        displayNum = title.trim();
    } else if (stallNumber) {
        // Extract ONLY the number from the stall number (e.g., "MARKET-16" -> "16", "MEAT-001" -> "1")
        const match = stallNumber.match(/\d+/g);
        displayNum = stallNumber;
        if (match && match.length > 0) {
            const lastDigits = match[match.length - 1];
            const parsed = parseInt(lastDigits, 10);
            displayNum = isNaN(parsed) ? lastDigits : parsed.toString();
        }
    }

    if (!displayNum) {
        const existingElements = parentElement.querySelectorAll(
            'text.stall-number, rect.stall-number-bg',
        );
        existingElements.forEach((el) => el.remove());
        return;
    }

    // Fast-path: Check if existing badge text already matches to avoid DOM churn
    const existingText = parentElement.querySelector('text.stall-number');
    const existingBg = parentElement.querySelector('rect.stall-number-bg');
    if (existingText && existingText.textContent === displayNum && existingBg) {
        return;
    }

    // Remove existing stall number elements
    const existingElements = parentElement.querySelectorAll(
        'text.stall-number, rect.stall-number-bg',
    );
    existingElements.forEach((el) => el.remove());

    const bounds = getSafeRectBounds(rect);

    // Calculate center position
    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;

    // Compute compact font size based on bounding box and title length
    const minDim = Math.min(bounds.width, bounds.height);
    const textLen = displayNum.length;
    const lengthFactor = textLen > 5 ? Math.max(0.6, 5 / textLen) : 1;
    const baseFontSize = Math.max(8, Math.min(12, Math.floor(minDim * 0.45 * lengthFactor)));
    const fontSize = Math.max(7, baseFontSize);

    // Create text element
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', centerX.toString());
    text.setAttribute('y', (centerY + 0.5).toString());
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'central');
    text.setAttribute('class', 'stall-number');
    text.style.fontFamily = 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    text.style.fontSize = `${fontSize}px`;
    text.style.fontWeight = '700';
    text.style.fill = '#ffffff';
    text.style.pointerEvents = 'none';
    text.textContent = displayNum;

    // Create a compact rounded background badge that fits neatly within the stall
    const badgeHeight = Math.max(13, fontSize + 5);
    const charWidth = fontSize * 0.65;
    const badgeWidth = Math.max(badgeHeight, Math.min(bounds.width * 0.95, displayNum.length * charWidth + 8));

    const bgRect = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'rect',
    );
    bgRect.setAttribute('class', 'stall-number-bg');
    bgRect.style.pointerEvents = 'none';
    bgRect.style.fill = 'rgba(15, 23, 42, 0.88)'; // Slate-900 high contrast dark backdrop
    bgRect.style.stroke = 'rgba(255, 255, 255, 0.4)';
    bgRect.style.strokeWidth = '0.75';
    bgRect.setAttribute('rx', (badgeHeight / 2).toString());
    bgRect.setAttribute('ry', (badgeHeight / 2).toString());

    bgRect.setAttribute('x', (centerX - badgeWidth / 2).toString());
    bgRect.setAttribute('y', (centerY - badgeHeight / 2).toString());
    bgRect.setAttribute('width', badgeWidth.toString());
    bgRect.setAttribute('height', badgeHeight.toString());

    // Insert elements (bg first, then text)
    parentElement.appendChild(bgRect);
    parentElement.appendChild(text);
};
