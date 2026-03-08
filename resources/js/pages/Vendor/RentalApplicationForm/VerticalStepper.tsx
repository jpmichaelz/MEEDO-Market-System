interface VerticalStepperProps {
    currentStep: number;
}

export default function VerticalStepper({ currentStep }: VerticalStepperProps) {
    const steps = [
        { num: 1, title: 'Application Form' },
        { num: 2, title: 'Stall Selection' },
        { num: 3, title: 'Submit' },
        { num: 4, title: 'Review' },
    ];

    return (
        <div className="hidden sm:block w-48 lg:w-52 flex-shrink-0">
            <div className="sticky top-6 space-y-5 relative">
                {/* Vertical connecting line */}
                <div className="absolute left-5 top-4 bottom-4 w-0.5 bg-gray-200" />

                {steps.map((step) => {
                    const isActive = step.num === currentStep;
                    const isCompleted = step.num < currentStep;

                    return (
                        <div
                            key={step.num}
                            className="flex items-start gap-3 relative"
                        >
                            <div
                                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 z-10 border-2 transition-all
                  ${
                      isCompleted
                          ? 'bg-green-600 border-green-600 text-white'
                          : isActive
                            ? 'bg-white border-blue-600 text-blue-600 ring-2 ring-blue-100 shadow'
                            : 'bg-gray-50 border-gray-300 text-gray-500'
                  }`}
                            >
                                {isCompleted ? '✓' : step.num}
                            </div>

                            <div className="pt-1">
                                <p
                                    className={`text-sm font-medium leading-tight
                    ${isActive || isCompleted ? 'text-blue-700' : 'text-gray-600'}`}
                                >
                                    {step.title}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5 hidden lg:block">
                                    {isCompleted
                                        ? 'Complete'
                                        : isActive
                                          ? 'In progress'
                                          : 'Pending'}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
