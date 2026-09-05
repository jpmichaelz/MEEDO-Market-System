import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import type { User } from '@/types';

export function UserInfo({
    user,
    showEmail = false,
    alwaysShowText = false,
}: {
    user: User;
    showEmail?: boolean;
    alwaysShowText?: boolean;
}) {
    const getInitials = useInitials();

    if (!user) return null;

    const displayName =
        user.first_name || user.last_name
            ? `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim()
            : user.username || 'Guest';

    const initials = getInitials(displayName);

    return (
        <div className="flex items-center gap-2">
            {/* Modern Avatar */}
            <div className="relative shrink-0">
                <Avatar className="h-8 w-8 rounded-full ring-2 ring-blue-100 dark:ring-blue-900/50 transition-all duration-300 group-hover:ring-blue-400 dark:group-hover:ring-blue-600">
                    <AvatarImage src={user.avatar} alt={displayName} />
                    <AvatarFallback
                        className="
                            bg-gradient-to-br
                            from-blue-500
                            to-blue-600
                            dark:from-blue-600
                            dark:to-blue-700
                            text-white
                            font-semibold
                        "
                    >
                        {initials}
                    </AvatarFallback>
                </Avatar>

                {/* Optional Online Dot */}
                <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-green-500 ring-2 ring-white dark:ring-slate-900" />
            </div>

            {/* Name + Email */}
            <div
                className={`${
                    alwaysShowText ? 'flex' : 'hidden md:flex'
                } flex-col leading-tight min-w-0`}
            >
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200 truncate max-w-[140px]">
                    {displayName}
                </span>

                {showEmail && (
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 transition-colors duration-200 truncate max-w-[140px]">
                        {user.email}
                    </span>
                )}
            </div>
        </div>
    );
}
