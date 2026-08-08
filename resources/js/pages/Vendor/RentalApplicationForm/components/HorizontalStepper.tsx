interface HorizontalStepperProps {
    currentStep: number;
    isSubmitted?: boolean;
}

export default function HorizontalStepper({
    currentStep,
    isSubmitted = false,
}: HorizontalStepperProps) {
    const steps = [
        { num: 1, title: 'Application Form' },
        { num: 2, title: 'Stall Selection' },
        { num: 3, title: 'Review & Submit' },
        { num: 4, title: isSubmitted ? 'Completed' : 'Processing' },
    ];

    return (
        <div className="w-full max-w-2xl mx-auto relative px-1 sm:px-2 py-2">
            <div className="flex justify-between items-start relative z-10 w-full">
                {/* Connecting lines background */}
                <div className="absolute left-[12%] right-[12%] top-[0.875rem] sm:top-[1.25rem] h-[2px] bg-slate-200 dark:bg-slate-700 -z-10" />

                {/* Active connecting line */}
                <div
                    className="absolute left-[12%] top-[0.875rem] sm:top-[1.25rem] h-[2px] bg-emerald-600 dark:bg-emerald-500 -z-10 transition-all duration-500 ease-in-out"
                    style={{
                        width: `${((currentStep - 1) / (steps.length - 1)) * 76}%`,
                    }}
                />

                {steps.map((step) => {
                    const isActive = step.num === currentStep && !isSubmitted;
                    const isCompleted =
                        step.num < currentStep ||
                        (isSubmitted && step.num <= 4);

                    return (
                        <div
                            key={step.num}
                            className="flex flex-col items-center relative z-10 flex-1"
                        >
                            <div className="bg-slate-50 dark:bg-slate-900 px-1 sm:px-3">
                                <div
                                    className={`w-7 h-7 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all duration-300 shadow-2xs mx-auto
                                        ${
                                            isCompleted
                                                ? 'bg-emerald-600 border-none text-white ring-2 ring-emerald-100 dark:ring-emerald-950'
                                                : isActive
                                                  ? 'bg-white dark:bg-slate-900 border-2 border-blue-600 text-blue-600 dark:text-blue-400 ring-2 ring-blue-100 dark:ring-blue-950/60'
                                                  : 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                                        }`}
                                >
                                    {isCompleted ? (
                                        <svg
                                            className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-white"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={3}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                    ) : (
                                        step.num
                                    )}
                                </div>
                            </div>
                            <div className="mt-1 text-center w-full">
                                <p
                                    className={`text-[9px] sm:text-xs transition-colors duration-300 leading-tight
                                        ${isActive ? 'text-blue-700 dark:text-blue-400 font-bold' : isCompleted ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-slate-500 dark:text-slate-400 font-medium'}`}
                                >
                                    {step.title}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
