import axios from 'axios';
import { toast } from 'sonner';
import rentalApplication from '@/routes/vendor/rental-application';
import type { Stall, SubmissionData } from '../types';

export class ApiHandler {
    private static getHeaders() {
        return {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        };
    }

    static async submitApplication(data: SubmissionData): Promise<boolean> {
        try {
            const response = await axios.post(
                rentalApplication.store().url,
                data,
                {
                    headers: this.getHeaders(),
                    withCredentials: true,
                },
            );

            if (response.status === 200 || response.status === 201) {
                toast.success('Application Submitted Successfully!', {
                    description:
                        'Your rental application has been submitted and is now under review.',
                    duration: 5000,
                });

                // Auto-redirect to rental application list after a short delay
                setTimeout(() => {
                    window.location.href = '/vendor/rental-application';
                }, 1500);

                return true;
            }
            return false;
        } catch (error: unknown) {
            let errorMessage = 'Please check the highlighted fields.';

            if (axios.isAxiosError(error)) {
                if (error.response?.status === 401) {
                    errorMessage =
                        'Your session has expired. Please refresh the page and try again.';
                } else if (error.response?.status === 419) {
                    errorMessage =
                        'Your security token expired. Please refresh the page and try submitting again.';
                } else if (error.response?.status === 422) {
                    const validationErrors = error.response.data?.errors;
                    if (validationErrors && typeof validationErrors === 'object') {
                        const messages = Object.values(validationErrors).flat();
                        if (messages.length > 0) {
                            errorMessage = messages.join(' ');
                        }
                    } else if (error.response.data?.message) {
                        errorMessage = error.response.data.message;
                    }
                } else if (error.response?.data?.message) {
                    errorMessage = error.response.data.message;
                }
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }

            toast.error('Unable to submit application', {
                description: errorMessage,
                duration: 6000,
            });
            return false;
        }
    }

    static async refreshSession(): Promise<boolean> {
        try {
            const response = await axios.get('/user', {
                headers: this.getHeaders(),
                withCredentials: true,
            });
            return response.status === 200;
        } catch {
            return false;
        }
    }

    static async fetchStalls(): Promise<Stall[]> {
        try {
            const response = await axios.get('/api/stalls/available', {
                headers: this.getHeaders(),
                withCredentials: true,
            });
            return response.data || [];
        } catch (error) {
            console.error('Failed to fetch stalls:', error);
            return [];
        }
    }

    static async fetchApplications(): Promise<unknown[]> {
        try {
            const response = await axios.get('/api/rental-applications', {
                headers: this.getHeaders(),
                withCredentials: true,
            });
            return response.data || [];
        } catch (error) {
            console.error('Failed to fetch applications:', error);
            return [];
        }
    }
}
