/**
 * Global stall status utilities shared across vendor and market supervisor modules
 */

export interface StallColors {
    fill: string;
    stroke: string;
    opacity: string;
}

export const STALL_STATUS = {
    under_maintenance: '/FloorPlanMaps/StallImages/Under_Maintenance_Stall.svg',
    occupied: '/FloorPlanMaps/StallImages/Occupied_Stall.svg',
    missed_payments: '/FloorPlanMaps/StallImages/Missed_Payments_Stall.svg',
    available: '/FloorPlanMaps/StallImages/Vacant_Stall.svg',
    stall_selected: '/FloorPlanMaps/StallImages/selected_stall.svg',
    reserved: '/FloorPlanMaps/StallImages/reserved_stall.svg',
} as const;

export const ESTABLISHMENT_MAPS = {
    public_gymnasium: '/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg',
    lambago_cafe_barangay_6: '/FloorPlanMaps/Lambago_Cafe_BG6.svg',
} as const;

export const STATUS_COLORS: Record<string, StallColors> = {
    occupied: { fill: '#dc2626', stroke: '#991b1b', opacity: '0.7' },
    reserved: { fill: '#f59e0b', stroke: '#d97706', opacity: '0.8' },
    maintenance: { fill: '#6b7280', stroke: '#374151', opacity: '0.5' },
    available: { fill: '#22c55e', stroke: '#16a34a', opacity: '1' },
    selected: { fill: '#3b82f6', stroke: '#1d4ed8', opacity: '1' },
};

/**
 * Get SVG path for stall based on status and occupation
 */
export const getStallStatusSvg = (
    status: string,
    isOccupied: boolean,
): string => {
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

/**
 * Apply stall styling to SVG element
 */
export const applyStallStyling = (
    el: Element,
    svgPath: string,
    stallNumber?: string,
) => {
    const rect = el as SVGRectElement;

    // Check if the same image is already applied to avoid unnecessary DOM manipulation
    const existingImage = rect.parentElement?.querySelector(
        'image.stall-status-image',
    );
    if (existingImage && existingImage.getAttribute('href') === svgPath) {
        // Even if image is same, still update stall number if needed
        updateStallNumber(rect, stallNumber);
        return;
    }

    // Remove existing image if different
    if (existingImage) {
        existingImage.remove();
    }

    // Get the rect's dimensions and position
    const rectBBox = rect.getBBox();

    // Create image element
    const image = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'image',
    );
    image.setAttribute('href', svgPath);
    image.setAttribute('x', rectBBox.x.toString());
    image.setAttribute('y', rectBBox.y.toString());
    image.setAttribute('width', rectBBox.width.toString());
    image.setAttribute('height', rectBBox.height.toString());
    image.setAttribute('class', 'stall-status-image');
    image.style.pointerEvents = 'none';

    // Insert the image after the rect
    rect.parentNode?.insertBefore(image, rect.nextSibling);

    // Update stall number overlay
    updateStallNumber(rect, stallNumber);

    // Hide the original rect fill
    rect.style.fill = 'transparent';
    rect.style.stroke = '#374151';
    rect.style.strokeWidth = '1';
};

/**
 * Update stall number text overlay on SVG element
 */
const updateStallNumber = (rect: SVGRectElement, stallNumber?: string) => {
    const parentElement = rect.parentElement;
    if (!parentElement) return;

    // Remove existing stall number elements
    const existingElements = parentElement.querySelectorAll(
        'text.stall-number, rect.stall-number-bg',
    );
    existingElements.forEach((el) => el.remove());

    // If no stall number provided, we're done
    if (!stallNumber) return;

    const rectBBox = rect.getBBox();

    // Create text element first to measure its size
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');

    // Calculate center position
    const centerX = rectBBox.x + rectBBox.width / 2;
    const centerY = rectBBox.y + rectBBox.height / 2;

    // Configure text
    text.setAttribute('x', centerX.toString());
    text.setAttribute('y', centerY.toString());
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'middle');
    text.setAttribute('class', 'stall-number');
    text.style.fontFamily = 'Arial, sans-serif';
    text.style.fontSize = '14px';
    text.style.fontWeight = 'bold';
    text.style.fill = '#ffffff';
    text.style.pointerEvents = 'none';
    // Add strong text shadow for readability
    text.style.textShadow =
        '0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000, 0 0 3px #000000';
    text.textContent = stallNumber;

    // Create background rectangle that fits around the text
    const bgRect = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'rect',
    );
    bgRect.setAttribute('class', 'stall-number-bg');
    bgRect.style.pointerEvents = 'none';
    bgRect.style.fill = 'rgba(0, 0, 0, 0.5)'; // Dark semi-transparent background
    bgRect.style.rx = '4'; // Rounded corners
    bgRect.style.ry = '4';

    // Position background slightly bigger than the text
    const bgWidth = 80;
    const bgHeight = 24;
    bgRect.setAttribute('x', (centerX - bgWidth / 2).toString());
    bgRect.setAttribute('y', (centerY - bgHeight / 2).toString());
    bgRect.setAttribute('width', bgWidth.toString());
    bgRect.setAttribute('height', bgHeight.toString());

    // Insert elements (bg first, then text)
    parentElement.appendChild(bgRect);
    parentElement.appendChild(text);
};
