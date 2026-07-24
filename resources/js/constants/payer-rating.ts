export type PayerRating = 'good' | 'bad' | 'neutral';

export const ratingConfig: Record<
    PayerRating,
    { label: string; dot: string; text: string; bg: string }
> = {
    good: {
        label: 'Good Payer',
        dot: 'bg-emerald-400',
        text: 'text-emerald-800 dark:text-emerald-300',
        bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-700/40',
    },
    bad: {
        label: 'Bad Payer',
        dot: 'bg-red-400',
        text: 'text-red-800 dark:text-red-300',
        bg: 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-700/40',
    },
    neutral: {
        label: 'Neutral',
        dot: 'bg-amber-400',
        text: 'text-amber-800 dark:text-amber-300',
        bg: 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-700/40',
    },
};


export const medals = ['🥇', '🥈', '🥉'] as const;
