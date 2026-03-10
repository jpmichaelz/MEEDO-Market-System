interface HorizontalStepperProps {
    currentStep: number;
}

export default function HorizontalStepper({
    currentStep,
}: HorizontalStepperProps) {
    const steps = [
        { num: 1, title: 'Application Form' },
        { num: 2, title: 'Stall Selection' },
        { num: 3, title: 'Submit' },
        { num: 4, title: 'Review' },
    ];

    return (
        <div className="w-full max-w-4xl mx-auto relative px-4">
            <div className="flex justify-between items-start relative z-10 w-full">
                {/* Connecting lines background */}
                <div className="absolute left-[10%] right-[10%] top-[1.125rem] h-[2px] bg-gray-200 -z-10" />

                {/* Active connecting line */}
                <div
                    className="absolute left-[10%] top-[1.125rem] h-[2px] bg-blue-600 -z-10 transition-all duration-500 ease-in-out"
                    style={{
                        width: `${((currentStep - 1) / (steps.length - 1)) * 80}%`,
                    }}
                />

                {steps.map((step) => {
                    const isActive = step.num === currentStep;
                    const isCompleted = step.num < currentStep;

                    return (
                        <div
                            key={step.num}
                            className="flex flex-col items-center relative z-10 flex-1"
                        >
                            <div className="bg-gray-50 px-2 sm:px-4">
                                <div
                                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold transition-all duration-300 shadow-sm mx-auto
                                        ${
                                            isCompleted
                                                ? 'bg-blue-600 border-none text-white ring-4 ring-blue-50'
                                                : isActive
                                                  ? 'bg-white border-[3px] border-blue-600 text-blue-700 ring-4 ring-blue-50'
                                                  : 'bg-white border-2 border-gray-300 text-gray-400'
                                        }`}
                                >
                                    {isCompleted ? (
                                        <svg
                                            className="w-4 h-4 sm:w-5 sm:h-5 text-white"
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
                            <div className="mt-2 text-center w-full">
                                <p
                                    className={`text-[10px] sm:text-sm transition-colors duration-300
                                        ${isActive ? 'text-blue-700 font-bold' : isCompleted ? 'text-gray-800 font-medium' : 'text-gray-400 font-medium'}`}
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
