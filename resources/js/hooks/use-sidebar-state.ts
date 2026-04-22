import { usePage } from '@inertiajs/react';
import { useMemo } from 'react';

interface PageProps {
    component?: string;
    url?: string;
}

/**
 * Hook to determine if sidebar should be collapsed based on current page
 * Returns true if sidebar should be collapsed (e.g., on Maps page)
 */
export function useSidebarState() {
    const page = usePage<PageProps>();
    
    const shouldCollapse = useMemo(() => {
        // Get various page properties
        const componentName = page.props.component;
        const url = page.props.url || '';
        const currentUrl = page.url;
        
        // Debug logging - remove this after debugging
        console.log('useSidebarState debug:', {
            componentName,
            url,
            currentUrl,
            allProps: page.props,
            pageUrl: page.url
        });
        
        // Check if we're on the Maps page using multiple methods
        const checks = [
            // Method 1: Component name check
            componentName && (
                componentName.includes('Market-Supervisor/Mapping/StallMaps') ||
                componentName.includes('Market-Supervisor/Mapping') ||
                componentName.toLowerCase().includes('mapping') ||
                componentName.toLowerCase().includes('map')
            ),
            
            // Method 2: URL props check
            url && (url.includes('/mapping') || url.includes('/map')),
            
            // Method 3: Page URL check (usePage().url)
            currentUrl && (currentUrl.includes('/mapping') || currentUrl.includes('/map') || currentUrl.includes('/stall-mapping')),
            
            // Method 4: Check if any prop contains mapping-related strings
            Object.keys(page.props).some(key => {
                const value = page.props[key];
                return typeof value === 'string' && (
                    value.includes('mapping') || 
                    value.includes('StallMaps') ||
                    value.includes('stall-mapping')
                );
            })
        ];
        
        const isMapsPage = checks.some(check => check === true);
        console.log('All checks:', checks, 'Final result:', isMapsPage);
        
        return isMapsPage;
    }, [page.props, page.url]);
    
    return {
        shouldCollapse,
        isMapsPage: shouldCollapse
    };
}
