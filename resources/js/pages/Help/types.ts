export type HelpStep = { title: string; body: string };
export type HelpStatus = { label: string; meaning: string; group: string };
export type HelpFaq = { question: string; answer: string };
export type HelpLink = { label: string; href: string; description: string };

export type HelpContent = { 
    role: string;
    role_label: string;
    title: string;
    subtitle: string;
    overview: string;
    steps: HelpStep[];
    reminders: string[];
    statuses: HelpStatus[];
    faqs: HelpFaq[];
    quick_links: HelpLink[];
};
    