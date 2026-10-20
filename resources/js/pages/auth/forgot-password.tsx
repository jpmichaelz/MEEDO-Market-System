// Components
import { Form, Head } from '@inertiajs/react';
import { Mail } from 'lucide-react';
import PasswordResetProcessing from '@/components/auth/ResetPassword/PasswordResetProcessing';
import PasswordResetSuccess from '@/components/auth/ResetPassword/PasswordResetSuccess';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    const isSuccess = !!status;

    return (
        <>
            <Head title="Forgot password" />
            <AuthLayout
                title="Forgot password"
                description="Enter your email address to receive a password reset link"
            >
                <Form {...email.form()}>
                    {({ processing, errors }) => (
                        <>
                            <PasswordResetProcessing processing={processing} />
                            <PasswordResetSuccess show={isSuccess} />

                            {!isSuccess && (
                                <div className="space-y-6">
                                    <div className="grid gap-3">
                                        <Label
                                            htmlFor="email"
                                            className="text-base font-semibold"
                                        >
                                            Email Address
                                        </Label>

                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />

                                            <Input
                                                id="email"
                                                type="email"
                                                name="email"
                                                autoComplete="email"
                                                autoFocus
                                                placeholder="Enter your email address"
                                                className="
                                                    h-12
                                                    rounded-xl
                                                    pl-12
                                                    pr-4
                                                    text-lg
                                                    font-medium
                                                    placeholder:text-base
                                                "
                                            />
                                        </div>

                                        <InputError message={errors.email} />
                                    </div>

                                    <Button
                                        type="submit"
                                        className="h-11 w-full rounded-lg text-[15px] font-medium"
                                        disabled={processing}
                                    >
                                        Email Password Reset Link
                                    </Button>

                                    <div className="text-center text-[15px] text-muted-foreground">
                                        <span>Remember your password? </span>
                                        <TextLink
                                            href={login()}
                                            className="font-medium"
                                        >
                                            Log in
                                        </TextLink>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </Form>
            </AuthLayout>
        </>
    );
}
