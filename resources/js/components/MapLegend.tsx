import { STALL_STATUS } from '@/utils/stallStatus';

export interface MapLegendProps {
    /** Additional CSS classes for the container */
    className?: string;
    /** Whether to include the reserved status */
    includeReserved?: boolean;
    /** Whether to include the selected stall status */
    includeSelected?: boolean;
    /** Whether to render the container with full width */
    fullWidth?: boolean;
    /** Custom spacing for items */
    itemSpacing?: 'tight' | 'normal';
    /** Custom padding for items */
    itemPadding?: 'tight' | 'normal';
    /** Size of the status indicator dot */
    indicatorSize?: 'small' | 'normal';
    /** Image rendering method */
    imageRenderMethod?: 'img' | 'background';
    /** Maximum height of the legend items container */
    maxHeight?: string | number;
    /** Whether to make the legend items scrollable */
    scrollable?: boolean;
    /** Width of the legend container */
    width?: string | number;
    /** Size of the SVG images */
    imageSize?: string | number;
    /** Font size for labels */
    fontSize?: string | number;
    /** Padding for the inner content area */
    contentPadding?: string | number;
}

export default function MapLegend({
    className = '',
    includeReserved = false,
    includeSelected = false,
    fullWidth = false,
    itemSpacing = 'normal',
    itemPadding = 'normal',
    indicatorSize = 'normal',
    imageRenderMethod = 'img',
    maxHeight = '300px',
    scrollable = false,
    width,
    imageSize,
    fontSize,
    contentPadding,
}: MapLegendProps) {
    const legendItems = [
        {
            status: 'available',
            label: 'Available',
            image: STALL_STATUS.available,
            color: 'bg-green-500',
        },
        {
            status: 'occupied',
            label: 'Occupied',
            image: STALL_STATUS.occupied,
            color: 'bg-red-500',
        },
        ...(includeReserved
            ? [
                  {
                      status: 'reserved',
                      label: 'Reserved',
                      image: STALL_STATUS.reserved,
                      color: 'bg-amber-500',
                  },
              ]
            : []),
        ...(includeSelected
            ? [
                  {
                      status: 'selected',
                      label: 'Selected',
                      image: STALL_STATUS.stall_selected,
                      color: 'bg-blue-500',
                  },
              ]
            : []),
        {
            status: 'missed_payments',
            label: 'Missed Payments',
            image: STALL_STATUS.missed_payments,
            color: 'bg-amber-500',
        },
        {
            status: 'maintenance',
            label: 'Maintenance',
            image: STALL_STATUS.under_maintenance,
            color: 'bg-gray-500',
        },
    ];

    const spacingClasses = {
        tight: {
            container: 'space-y-1.5',
            items: 'space-y-1.5',
        },
        normal: {
            container: 'space-y-2',
            items: 'space-y-2',
        },
    };

    const paddingClasses = {
        tight: 'p-1.5',
        normal: 'p-2',
    };

    const indicatorClasses = {
        small: 'w-1.5 h-1.5',
        normal: 'w-2 h-2',
    };

    const bgMap: Record<string, string> = {
        available:
            'bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 cursor-pointer',
        reserved:
            'bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 cursor-pointer',
        selected:
            'bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 cursor-pointer',
        occupied: includeReserved
            ? 'bg-red-100 dark:bg-red-900/20 hover:bg-red-200 dark:hover:bg-red-900/30 cursor-pointer'
            : 'bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 cursor-pointer',
        missed_payments:
            'bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 cursor-pointer',
        maintenance: includeReserved
            ? 'bg-gray-50 dark:bg-gray-900/20 hover:bg-gray-100 dark:hover:bg-gray-900/30 cursor-pointer'
            : 'bg-gray-100 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-700/50 cursor-pointer',
    };

    return (
        <div
            className={`${spacingClasses[itemSpacing].container} ${fullWidth ? 'w-full' : ''} ${className}`}
            style={
                width
                    ? {
                          width:
                              typeof width === 'number' ? `${width}px` : width,
                      }
                    : {}
            }
        >
            {/* Header */}
            <div className="flex items-center gap-2 mb-1">
                <div
                    className={`${indicatorClasses[indicatorSize]} bg-blue-500 rounded-full animate-pulse`}
                />
                <h3 className="text-xs font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Legend
                </h3>
            </div>

            {/* Items */}
            <div
                className={`${spacingClasses[itemSpacing].items} ${scrollable ? 'overflow-y-auto' : ''}`}
                style={{
                    ...(scrollable
                        ? {
                              maxHeight:
                                  typeof maxHeight === 'number'
                                      ? `${maxHeight}px`
                                      : maxHeight,
                          }
                        : {}),
                    ...(contentPadding
                        ? {
                              padding:
                                  typeof contentPadding === 'number'
                                      ? `${contentPadding}px`
                                      : contentPadding,
                          }
                        : {}),
                }}
            >
                {legendItems.map(({ status, label, image, color }) => (
                    <div
                        key={status}
                        className={`flex items-center gap-2 ${paddingClasses[itemPadding]} rounded-md transition hover:scale-[1.01] ${bgMap[status]}`}
                    >
                        {/* Image */}
                        {imageRenderMethod === 'img' ? (
                            <img
                                src={image}
                                alt={label}
                                className="object-contain transition-transform duration-200 group-hover:scale-110"
                                style={
                                    imageSize
                                        ? {
                                              width:
                                                  typeof imageSize === 'number'
                                                      ? `${imageSize}px`
                                                      : imageSize,
                                              height:
                                                  typeof imageSize === 'number'
                                                      ? `${imageSize}px`
                                                      : imageSize,
                                          }
                                        : { width: '48px', height: '48px' }
                                }
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                }}
                            />
                        ) : (
                            <div className="relative">
                                <div
                                    className="object-contain transition-transform duration-200 group-hover:scale-110 bg-cover bg-center bg-no-repeat"
                                    style={{
                                        backgroundImage: `url(${image})`,
                                        ...(imageSize
                                            ? {
                                                  width:
                                                      typeof imageSize ===
                                                      'number'
                                                          ? `${imageSize}px`
                                                          : imageSize,
                                                  height:
                                                      typeof imageSize ===
                                                      'number'
                                                          ? `${imageSize}px`
                                                          : imageSize,
                                              }
                                            : {
                                                  width: '48px',
                                                  height: '48px',
                                              }),
                                    }}
                                    title={label}
                                />
                            </div>
                        )}

                        {/* Color + Label */}
                        <div className="flex items-center gap-1.5">
                            <span
                                className={`w-1.5 h-1.5 rounded-full ${color}`}
                            />
                            <span
                                className="font-medium text-gray-700 dark:text-gray-200"
                                style={
                                    fontSize
                                        ? {
                                              fontSize:
                                                  typeof fontSize === 'number'
                                                      ? `${fontSize}px`
                                                      : fontSize,
                                          }
                                        : { fontSize: '12px' }
                                }
                            >
                                {label}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
