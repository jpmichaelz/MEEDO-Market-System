export default function SystemLogo() {
    return (
        <div className="flex flex-col items-start gap-2">
            <h1 className="flex items-center bg-gradient-to-r from-blue-700 via-blue-600 to-yellow-500 bg-clip-text text-xl font-extrabold text-transparent md:text-2xl">
                <span className="tracking-tight">MEED</span>
                <img
                    src="/Images/MEEDOLogo.png"
                    alt="O"
                    className="ml-1 h-8 w-8 md:h-8 md:w-8"
                />
            </h1>
        </div>
    );
}
