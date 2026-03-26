import { Head } from '@inertiajs/react';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import RentalApplicationButton from './RentalApplicationForm/RentalApplicationButton';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/vendor/dashboard' },
];

// Mock data - replace with actual data from your backend
const mockStalls = [
    { id: '1', name: 'Stall A-1', status: 'available' as const },
    { id: '2', name: 'Stall A-2', status: 'occupied' as const },
    { id: '3', name: 'Stall B-1', status: 'available' as const },
    { id: '4', name: 'Stall B-2', status: 'available' as const },
];

const mockVendorData = {
    name: 'John Doe',
    address: '123 Main St, City',
    birthdate: '1990-01-01',
    sex: 'male',
    residence: 'Manila',
    civilStatus: 'single',
    occupation: 'Business Owner',
    annualGrossIncome: '500000',
    contact: '09123456789',
    selectedStall: '',
};

export default function DashboardWithModal() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Vendor Dashboard" />
            <div className="min-h-screen bg-gray-50 py-4 sm:py-8 lg:py-10">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="max-w-7xl mx-auto">
                        {/* Header */}
                        <div className="mb-8">
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                Vendor Dashboard
                            </h1>
                            <p className="text-gray-500 mt-1">
                                Manage your rental applications and stall
                                information
                            </p>
                        </div>

                        {/* Quick Actions */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        New Application
                                    </CardTitle>
                                    <CardDescription>
                                        Apply for a new stall rental
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <RentalApplicationButton
                                        vendorData={mockVendorData}
                                        stalls={mockStalls}
                                        buttonText="Apply for Stall"
                                        variant="default"
                                        className="w-full"
                                    />
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Available Stalls
                                    </CardTitle>
                                    <CardDescription>
                                        {
                                            mockStalls.filter(
                                                (stall) =>
                                                    stall.status ===
                                                    'available',
                                            ).length
                                        }{' '}
                                        stalls available
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-sm text-gray-600">
                                        <p>• Stall A-1 - Available</p>
                                        <p>• Stall B-1 - Available</p>
                                        <p>• Stall B-2 - Available</p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Recent Activity
                                    </CardTitle>
                                    <CardDescription>
                                        Your recent rental applications
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-500">
                                        No recent applications
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content Area */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>
                                            Rental Application History
                                        </CardTitle>
                                        <CardDescription>
                                            View and manage your rental
                                            applications
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-center py-12">
                                            <p className="text-gray-500 mb-4">
                                                No rental applications yet
                                            </p>
                                            <RentalApplicationButton
                                                vendorData={mockVendorData}
                                                stalls={mockStalls}
                                                buttonText="Create Your First Application"
                                                variant="outline"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <div>
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Quick Links</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm">
                                                Profile Settings
                                            </span>
                                            <span className="text-xs text-gray-500">
                                                →
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm">
                                                Payment History
                                            </span>
                                            <span className="text-xs text-gray-500">
                                                →
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm">
                                                Documents
                                            </span>
                                            <span className="text-xs text-gray-500">
                                                →
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
