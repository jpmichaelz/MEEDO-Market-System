import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '../../components/ui/collapsible';

const faqs = [
    {
        question: 'How do I apply for a stall rental?',
        answer: 'To apply for a stall rental, create an account as a vendor, complete your profile, and submit a rental application through our digital platform. You can track your application status in real-time.',
    },
    {
        question: 'What are the payment methods available?',
        answer: 'We accept various payment methods including cash, bank transfers, and digital payment platforms. All transactions are recorded and can be viewed in your payment history.',
    },
    {
        question: 'How long does the application process take?',
        answer: 'The application review process typically takes 3-5 business days. You will receive notifications via email and in your dashboard regarding your application status.',
    },
    {
        question: 'Can I transfer my stall to another vendor?',
        answer: 'Stall transfers require approval from the Market Supervisor. Please submit a request through your vendor dashboard with the necessary details for review.',
    },
    {
        question: 'What happens if I miss a payment?',
        answer: 'Late payments may incur additional fees. We recommend setting up payment reminders through your account. For assistance, contact the Revenue Clerk Collector office.',
    },
    {
        question: 'How do I renew my stall rental contract?',
        answer: 'You will receive automated renewal alerts 30 days before your contract expires. Renewals can be completed through your vendor dashboard.',
    },
];

export default function FAQ() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.08,
            },
        },
    };

    const item = {
        hidden: { opacity: 0, y: 16 },
        show: { opacity: 1, y: 0 },
    };

    return (
        <section id="faq" className="bg-white py-16 sm:py-24">
            <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    variants={container}
                    className="text-center"
                >
                    <motion.h2
                        variants={item}
                        className="text-sm font-semibold tracking-wide text-blue-600 uppercase"
                    >
                        FAQ
                    </motion.h2>
                    <motion.h3
                        variants={item}
                        className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                    >
                        Frequently asked{' '}
                        <span className="text-blue-600">questions</span>
                    </motion.h3>
                    <motion.p
                        variants={item}
                        className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600"
                    >
                        Find answers to common questions about our market stall
                        rental system
                    </motion.p>
                </motion.div>

                <div className="mt-12 divide-y divide-slate-200 rounded-2xl border border-slate-200">
                    {faqs.map((faq, index) => {
                        const isOpen = openIndex === index;

                        return (
                            <motion.div
                                key={index}
                                initial="hidden"
                                whileInView="show"
                                viewport={{ once: true }}
                                variants={item}
                                transition={{ delay: index * 0.05 }}
                                className="first:rounded-t-2xl last:rounded-b-2xl"
                            >
                                <Collapsible
                                    open={isOpen}
                                    onOpenChange={(open) =>
                                        setOpenIndex(open ? index : null)
                                    }
                                >
                                    <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-slate-50 sm:px-8">
                                        <span className="text-base font-semibold text-slate-900 sm:text-lg">
                                            {faq.question}
                                        </span>
                                        <motion.div
                                            animate={{
                                                rotate: isOpen ? 45 : 0,
                                            }}
                                            transition={{
                                                duration: 0.3,
                                                ease: 'easeInOut',
                                            }}
                                        >
                                            <Plus className="h-5 w-5 shrink-0 text-slate-400" />
                                        </motion.div>
                                    </CollapsibleTrigger>
                                    <CollapsibleContent className="overflow-hidden">
                                        <motion.div
                                            initial={false}
                                            animate={{
                                                height: isOpen ? 'auto' : 0,
                                                opacity: isOpen ? 1 : 0,
                                            }}
                                            transition={{
                                                height: {
                                                    duration: 0.3,
                                                    ease: 'easeInOut',
                                                },
                                                opacity: {
                                                    duration: 0.25,
                                                    ease: 'easeInOut',
                                                    delay: isOpen ? 0.05 : 0,
                                                },
                                            }}
                                        >
                                            <div className="px-6 pb-6">
                                                <p className="text-base leading-relaxed text-slate-600 sm:px-0">
                                                    {faq.answer}
                                                </p>
                                            </div>
                                        </motion.div>
                                    </CollapsibleContent>
                                </Collapsible>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
