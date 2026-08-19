import { Link } from '@inertiajs/react';
import { ArrowRight, Store } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';

export default function GettingStartedBanner() {
    return (
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-indigo-500/20 relative overflow-hidden group">
            <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none group-hover:opacity-15 transition-opacity">
                <Store className="w-56 h-56" />
            </div>
            <div className="max-w-xl space-y-4 relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-xs font-semibold text-blue-300">
                    ✨ Getting Started
                </span>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    Welcome! Start Your Venture Today
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                    You are officially approved as a vendor in Meedo Public Market! The next step is to apply for a stall. Explore our available market stalls and submit your application to reserve your spot.
                </p>
                <Link href="/vendor/rental-application" className="inline-flex">
                    <Button className="bg-white hover:bg-slate-100 text-slate-950 text-xs font-bold px-5 h-10 rounded-xl shadow-md cursor-pointer transition-all hover:scale-[1.02] active:scale-95">
                        Find & Apply for a Stall <ArrowRight className="w-4 h-4 ml-2 text-indigo-600" />
                    </Button>
                </Link>
            </div>
        </div>
    );
}
