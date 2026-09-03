import { usePage } from '@inertiajs/react';
import React from 'react';

import HeadMobileNav from '@/components/mobile-nav/HeadMobileNav';
import RccMobileNav from '@/components/mobile-nav/RccMobileNav';
import SupervisorMobileNav from '@/components/mobile-nav/SupervisorMobileNav';
import VendorMobileNav from '@/components/mobile-nav/VendorMobileNav';
import type { SharedData } from '@/types';

export function AppMobileNav() {
    const page = usePage<SharedData>();
    const auth = page.props?.auth;
    const role = auth?.user?.role;

    if (!role) {
        return null;
    }

    switch (role) {
        case 'vendor':
            return <VendorMobileNav />;
        case 'revenue_clerk_collector':
            return <RccMobileNav />;
        case 'market_supervisor':
            return <SupervisorMobileNav />;
        case 'head':
            return <HeadMobileNav />;
        default:
            return null;
    }
}
