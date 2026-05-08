import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import { usePage } from '@inertiajs/react';
import { useMemo } from 'react';

export interface PageProps extends InertiaPageProps {
    component?: string;
    url?: string;
    [key: string]: unknown;
}

/**
 * Hook to determine if sidebar should be collapsed based on current page
 * Returns true if sidebar should be collapsed (e.g., on Maps page or Vendor Stall Selection)
 */
export function useSidebarState() {
    const page = usePage<PageProps>();
    
    const shouldCollapse = useMemo(() => {
        // Get various page properties
        const componentName = page.props.component;
        const url = page.props.url || '';
        const currentUrl = page.url;
        
        // Check if we're on pages that should collapse the sidebar
        const checks = [
            // Method 1: Component name check
            componentName && (
                // Market Supervisor Components
                componentName.includes('Market-Supervisor/Mapping/StallMaps') ||
                componentName.includes('Market-Supervisor/Mapping') ||
                
                // Vendor Stall Selection Components (NEW)
                componentName.includes('Vendor/RentalApplicationForm/RentalApplicationForm') ||
                componentName.includes('Vendor/RentalApplicationForm/components/Steps/StallSelectionStep') ||
                componentName.includes('Vendor/RentalApplicationForm/components/StallMap') ||
                componentName.includes('Vendor/RentalApplicationForm/components/Steps/SelectedStallDisplay') ||
                
                // Generic Components (catch-all)
                componentName.toLowerCase().includes('mapping') ||
                componentName.toLowerCase().includes('map')
            ),
            
            // Method 2: URL props check - include vendor rental application route
            url && (
                url.includes('/mapping') || 
                url.includes('/map') ||
                url.includes('/vendor/rental-application')
            ),
            
            // Method 3: Page URL check - include vendor rental application route
            currentUrl && (
                currentUrl.includes('/mapping') || 
                currentUrl.includes('/map') || 
                currentUrl.includes('/stall-mapping') ||
                currentUrl.includes('/vendor/rental-application')
            ),
            
            // Method 4: Check if any prop contains mapping-related strings or rental application
            Object.keys(page.props).some(key => {
                const value = page.props[key];
                return typeof value === 'string' && (
                    value.includes('mapping') || 
                    value.includes('StallMaps') ||
                    value.includes('stall-mapping') ||
                    value.includes('rental-application')
                );
            })
        ];
        
        const shouldCollapseSidebar = checks.some(check => check === true);
        
        return shouldCollapseSidebar;
    }, [page.props, page.url]);
    
    return {
        shouldCollapse,
        isMapsPage: shouldCollapse,
        isVendorStallSelection: shouldCollapse && (
            page.url?.includes('/vendor/rental-application') ||
            page.props.component?.includes('Vendor/RentalApplicationForm')
        )
    };
}
