import type { Application } from '../types';

export const exportToCSV = (applications: Application[]) => {
    const csvContent = [
        'Application Number,Stall Number,Location,Application Date,Status,Monthly Rent,Submitted By',
        ...applications.map(app => 
            `${app.applicationNumber},${app.stallNumber},${app.stallLocation},${app.applicationDate},${app.status},${app.monthlyRent},${app.submittedBy}`
        )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rental-applications.csv';
    a.click();
    window.URL.revokeObjectURL(url);
};
