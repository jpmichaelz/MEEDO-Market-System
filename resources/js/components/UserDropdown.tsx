// components/UserDropdown.tsx
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { dashboard, logout } from '@/routes';
import { dashboard as headDashboard } from '@/routes/head';
import { dashboard as msDashboard } from '@/routes/market-supervisor';
import { dashboard as rccDashboard } from '@/routes/rcc';
import { dashboard as vendorDashboard } from '@/routes/vendor';
import { Link } from '@inertiajs/react';
import { LogOut, Settings, UserCircle2 } from 'lucide-react';

interface AuthUser {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

interface UserDropdownProps {
    scrolled: boolean;
    user: AuthUser;
}

export default function UserDropdown({ scrolled, user }: UserDropdownProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2">
                    <UserCircle2
                        className={`stroke-[1.5] transition-all duration-300 ${scrolled ? 'h-7 w-7' : 'h-8 w-8'}`}
                    />
                    <span
                        className={`hidden font-medium transition-all duration-300 lg:inline ${
                            scrolled ? 'text-xs' : 'text-sm'
                        }`}
                    >
                        {user.first_name}
                    </span>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="center"
                side="bottom"
                sideOffset={8}
                className="w-48"
            >
                <DropdownMenuItem asChild>
                    <Link
                        href={(() => {
                            switch (user.role) {
                                case 'vendor':
                                    return vendorDashboard().url;
                                case 'head':
                                    return headDashboard().url;
                                case 'market_supervisor':
                                    return msDashboard().url;
                                case 'revenue_clerk_collector':
                                    return rccDashboard().url;
                                default:
                                    return dashboard().url;
                            }
                        })()}
                        className="flex items-center gap-2"
                    >
                        <Settings className="h-4 w-4" /> Profile
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link
                        href={logout()}
                        method="post"
                        className="flex items-center gap-2"
                    >
                        <LogOut className="h-4 w-4" /> Logout
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
