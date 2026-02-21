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

export { formatFilipinoTime, getRoleBadgeVariant, getRoleDisplay };
