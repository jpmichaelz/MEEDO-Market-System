import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    CheckCircle,
    ClipboardList,
    Clock,
    DollarSign,
    FileText,
    Home,
    MapPinned,
    Store,
    TrendingUp,
    Users,
    UsersRound,
    XCircle,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl">
                {/* Quick Actions */}
                <div className="rounded-xl border-0 bg-card p-6 shadow-sm">
                    <h3 className="mb-4 text-lg font-semibold text-gray-900">
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <button className="flex flex-col items-center gap-2 rounded-lg p-4 text-center transition-all duration-200 hover:bg-accent hover:text-accent-foreground hover:shadow-md hover:scale-105">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <MapPinned className="h-6 w-6" />
                            </div>
                            <span className="text-sm font-medium">
                                View Market Map
                            </span>
                        </button>
                        <button className="flex flex-col items-center gap-2 rounded-lg p-4 text-center transition-all duration-200 hover:bg-accent hover:text-accent-foreground hover:shadow-md hover:scale-105">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <UsersRound className="h-6 w-6" />
                            </div>
                            <span className="text-sm font-medium">
                                View Vendors
                            </span>
                        </button>
                        <button className="flex flex-col items-center gap-2 rounded-lg p-4 text-center transition-all duration-200 hover:bg-accent hover:text-accent-foreground hover:shadow-md hover:scale-105">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <FileText className="h-6 w-6" />
                            </div>
                            <span className="text-sm font-medium">
                                Generate Report
                            </span>
                        </button>
                        <button className="flex flex-col items-center gap-2 rounded-lg p-4 text-center transition-all duration-200 hover:bg-accent hover:text-accent-foreground hover:shadow-md hover:scale-105">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <ClipboardList className="h-6 w-6" />
                            </div>
                            <span className="text-sm font-medium">
                                View Payment Records
                            </span>
                        </button>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-0 bg-card shadow-sm transition-all duration-200 hover:shadow-md">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Total Stalls
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        156
                                    </p>
                                    <p className="mt-1 text-xs text-green-600">
                                        +12% from last month
                                    </p>
                                </div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <Store className="h-6 w-6" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-0 bg-card shadow-sm transition-all duration-200 hover:shadow-md">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        New Applications
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        23
                                    </p>
                                    <p className="mt-1 text-xs text-green-600">
                                        +8% from last week
                                    </p>
                                </div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <Users className="h-6 w-6" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-0 bg-card shadow-sm transition-all duration-200 hover:shadow-md">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Total Tenants
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        89
                                    </p>
                                    <p className="mt-1 text-xs text-green-600">
                                        +5% from last month
                                    </p>
                                </div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <Home className="h-6 w-6" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-0 bg-card shadow-sm transition-all duration-200 hover:shadow-md">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">
                                        Total Revenue
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        $45,678
                                    </p>
                                    <p className="mt-1 text-xs text-green-600">
                                        +18% from last month
                                    </p>
                                </div>
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <DollarSign className="h-6 w-6" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Applications Overview */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <Card className="border-0 bg-card shadow-sm transition-all duration-200 hover:shadow-md lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Applications Overview
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Applications Last 7 Days
                                </h3>
                            </div>
                            {/* Simple line chart representation */}
                            <div className="flex h-64 items-end justify-between rounded-lg bg-gray-50 p-4">
                                {[40, 65, 45, 80, 55, 70, 90].map(
                                    (height, index) => (
                                        <div
                                            key={index}
                                            className="flex flex-1 flex-col items-center"
                                        >
                                            <div
                                                className="w-full max-w-8 rounded-t bg-blue-500"
                                                style={{ height: `${height}%` }}
                                            ></div>
                                            <span className="mt-2 text-xs text-gray-500">
                                                {
                                                    [
                                                        'Mon',
                                                        'Tue',
                                                        'Wed',
                                                        'Thu',
                                                        'Fri',
                                                        'Sat',
                                                        'Sun',
                                                    ][index]
                                                }
                                            </span>
                                        </div>
                                    ),
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-4">
                        <Card className="border-0 bg-card shadow-sm transition-all duration-200 hover:shadow-md">
                            <CardHeader>
                                <CardTitle className="text-lg">
                                    Application Status
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-yellow-500" />
                                        <span className="text-sm font-medium">
                                            Pending
                                        </span>
                                    </div>
                                    <Badge variant="secondary">12</Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        <span className="text-sm font-medium">
                                            Approved
                                        </span>
                                    </div>
                                    <Badge variant="secondary">8</Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <XCircle className="h-4 w-4 text-red-500" />
                                        <span className="text-sm font-medium">
                                            Rejected
                                        </span>
                                    </div>
                                    <Badge variant="secondary">3</Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Latest Applications and Payment Overview */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Card className="border-0 bg-card shadow-sm transition-all duration-200 hover:shadow-md">
                        <CardHeader>
                            <CardTitle>Latest Applications</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="py-2 text-left text-sm font-medium text-gray-600">
                                                Applicant
                                            </th>
                                            <th className="py-2 text-left text-sm font-medium text-gray-600">
                                                Stall
                                            </th>
                                            <th className="py-2 text-left text-sm font-medium text-gray-600">
                                                Date
                                            </th>
                                            <th className="py-2 text-left text-sm font-medium text-gray-600">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[
                                            {
                                                applicant: 'John Doe',
                                                stall: 'Food Court A',
                                                date: '2024-01-15',
                                                status: 'Pending',
                                            },
                                            {
                                                applicant: 'Jane Smith',
                                                stall: 'Electronics Zone',
                                                date: '2024-01-14',
                                                status: 'Approved',
                                            },
                                            {
                                                applicant: 'Mike Johnson',
                                                stall: 'Fashion Corner',
                                                date: '2024-01-13',
                                                status: 'Rejected',
                                            },
                                            {
                                                applicant: 'Sarah Williams',
                                                stall: 'Sports Arena',
                                                date: '2024-01-12',
                                                status: 'Pending',
                                            },
                                        ].map((app, index) => (
                                            <tr
                                                key={index}
                                                className="border-b"
                                            >
                                                <td className="py-3 text-sm">
                                                    {app.applicant}
                                                </td>
                                                <td className="py-3 text-sm">
                                                    {app.stall}
                                                </td>
                                                <td className="py-3 text-sm">
                                                    {app.date}
                                                </td>
                                                <td className="py-3">
                                                    <Badge
                                                        variant={
                                                            app.status ===
                                                            'Approved'
                                                                ? 'default'
                                                                : app.status ===
                                                                    'Rejected'
                                                                  ? 'destructive'
                                                                  : 'secondary'
                                                        }
                                                    >
                                                        {app.status}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-0 bg-card shadow-sm transition-all duration-200 hover:shadow-md">
                        <CardHeader>
                            <CardTitle>Payment Overview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="py-2 text-left text-sm font-medium text-gray-600">
                                                Tenant
                                            </th>
                                            <th className="py-2 text-left text-sm font-medium text-gray-600">
                                                Stall
                                            </th>
                                            <th className="py-2 text-left text-sm font-medium text-gray-600">
                                                Amount
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {[
                                            {
                                                tenant: 'John Doe',
                                                stall: 'Food Court A',
                                                amount: '$500',
                                            },
                                            {
                                                tenant: 'Jane Smith',
                                                stall: 'Electronics Zone',
                                                amount: '$750',
                                            },
                                            {
                                                tenant: 'Mike Johnson',
                                                stall: 'Fashion Corner',
                                                amount: '$600',
                                            },
                                            {
                                                tenant: 'Sarah Williams',
                                                stall: 'Sports Arena',
                                                amount: '$800',
                                            },
                                        ].map((payment, index) => (
                                            <tr
                                                key={index}
                                                className="border-b"
                                            >
                                                <td className="py-3 text-sm">
                                                    {payment.tenant}
                                                </td>
                                                <td className="py-3 text-sm">
                                                    {payment.stall}
                                                </td>
                                                <td className="py-3 text-sm font-medium">
                                                    {payment.amount}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
