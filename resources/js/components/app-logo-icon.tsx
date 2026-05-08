import SystemLogo from '@/pages/Landing-Page/SystemLogo';

interface AppLogoIconProps {
    className?: string;
}

export default function AppLogoIcon({ className }: AppLogoIconProps) {
    return (
        <div className={className}>
            <SystemLogo />
        </div>
    );
}
