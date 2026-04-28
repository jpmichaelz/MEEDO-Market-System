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
        { num: 3, title: 'Submit & Review' },
        { num: 4, title: isSubmitted ? 'Completed' : 'Processing' },
    ];

    return (
        <div className="w-full max-w-2xl mx-auto relative px-2">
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
                    const isActive = step.num === currentStep && !isSubmitted;
                    const isCompleted =
                        step.num < currentStep ||
                        (isSubmitted && step.num <= 4); // Include step 4 when submitted

                    return (
                        <div
                            key={step.num}
                            className="flex flex-col items-center relative z-10 flex-1"
                        >
                            <div className="bg-gray-50 px-1 sm:px-4">
                                <div
                                    className={`w-3 h-3 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[8px] sm:text-sm font-semibold transition-all duration-300 shadow-sm mx-auto
                                        ${
                                            isCompleted
                                                ? isSubmitted && step.num === 4
                                                    ? 'bg-green-600 border-none text-white ring-2 ring-green-50' // Green for completed step 4
                                                    : 'bg-blue-600 border-none text-white ring-2 ring-blue-50' // Blue for other completed steps
                                                : isActive
                                                  ? 'bg-white border-[2px] border-blue-600 text-blue-700 ring-2 ring-blue-50'
                                                  : 'bg-white border-2 border-gray-300 text-gray-400'
                                        }`}
                                >
                                    {isCompleted ? (
                                        <svg
                                            className="w-2.5 h-2.5 sm:w-5 sm:h-5 text-white"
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
                                    className={`text-[8px] sm:text-sm transition-colors duration-300
                                        ${isActive ? 'text-blue-700 font-bold' : isCompleted ? (isSubmitted && step.num === 4 ? 'text-green-700 font-medium' : 'text-gray-800 font-medium') : 'text-gray-400 font-medium'}`}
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
