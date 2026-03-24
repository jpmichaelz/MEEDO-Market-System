const getRoleBadgeVariant = (
    role: string,
): 'default' | 'secondary' | 'outline' | 'destructive' => {
    switch (role) {
        case 'vendor':
            return 'default';
        case 'market_supervisor':
            return 'secondary';
        case 'accountant_officer':
            return 'outline';
        default:
            return 'outline';
    }
};

// New function for modern role badge colors
const getRoleBadgeColors = (role: string) => {
    switch (role) {
        case 'vendor':
            return 'bg-blue-100 text-blue-700 border-blue-200';
        case 'market_supervisor':
            return 'bg-emerald-100 text-emerald-700 border-emerald-200';
        case 'accountant_officer':
            return 'bg-purple-100 text-purple-700 border-purple-200';
        case 'admin':
            return 'bg-red-100 text-red-700 border-red-200';
        default:
            return 'bg-gray-100 text-gray-700 border-gray-200';
    }
};

const getRoleDisplay = (role: string) => {
    switch (role) {
        case 'vendor':
            return 'Vendor';
        case 'market_supervisor':
            return 'Market Supervisor';
        case 'accountant_officer':
            return 'Revenue Collector';
        default:
            return role;
    }
};

const formatFilipinoTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-PH', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export {
    formatFilipinoTime,
    getRoleBadgeColors,
    getRoleBadgeVariant,
    getRoleDisplay,
};
