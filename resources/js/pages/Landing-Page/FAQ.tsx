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
        answer: 'To apply for a stall rental, generate your Letter of Intent (LOI) using our wizard, create an account, and submit your application online. You can track your approval status in real-time.',
    },
    {
        question: 'What are the payment methods available?',
        answer: 'We accept various payment methods including municipal cash counters, bank deposits, and authorized digital payment collections. All transactions generate official receipts recorded directly on your vendor dashboard.',
    },
    {
        question: 'How long does the application process take?',
        answer: 'The application review typically takes 3-5 business days. You will receive real-time notifications via email and inside your dashboard regarding your application status.',
    },
    {
        question: 'Can I transfer my stall to another vendor?',
        answer: 'Stall transfers require formal authorization from the MEEDO Market Supervisor. You can file a transfer inquiry through your vendor portal for administrative review.',
    },
    {
        question: 'What happens if I miss a payment?',
        answer: 'Late payments may incur statutory surcharges according to local tax ordinances. Automated billing reminders are delivered to your portal to help you avoid penalties.',
    },
    {
        question: 'How do I renew my stall rental contract?',
        answer: 'Automated renewal notifications are dispatched 30 days prior to contract expiration. You can review terms and confirm renewal documents digitally.',
    },
];

export default function FAQ() {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.06,
            },
        },
    };

    const item = {
        hidden: { opacity: 0, y: 14 },
        show: { opacity: 1, y: 0 },
    };

    return (
        <section id="faq" className="bg-white py-12 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    variants={container}
                    className="text-center"
                >
                    <motion.span
                        variants={item}
                        className="inline-block px-3.5 py-1 text-xs font-bold tracking-widest text-blue-600 uppercase bg-blue-50 border border-blue-200/60 rounded-full"
                    >
                        FAQ
                    </motion.span>
                    <motion.h3
                        variants={item}
                        className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                    >
                        Frequently asked{' '}
                        <span className="text-blue-600">questions</span>
                    </motion.h3>
                    <motion.p
                        variants={item}
                        className="mx-auto mt-3 max-w-2xl text-xs sm:text-base leading-relaxed text-slate-600"
                    >
                        Find answers to common questions about our municipal stall rental system and vendor guidelines.
                    </motion.p>
                </motion.div>

                <div className="mt-8 sm:mt-12 divide-y divide-slate-200/80 rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
                    {faqs.map((faq, index) => {
                        const isOpen = openIndex === index;

                        return (
                            <motion.div
                                key={index}
                                initial="hidden"
                                whileInView="show"
                                viewport={{ once: true }}
                                variants={item}
                                transition={{ delay: index * 0.04 }}
                                className={isOpen ? 'bg-blue-50/20' : 'bg-white'}
                            >
                                <Collapsible
                                    open={isOpen}
                                    onOpenChange={(open) =>
                                        setOpenIndex(open ? index : null)
                                    }
                                >
                                    <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-slate-50/80 sm:px-8 sm:py-5">
                                        <span className="text-sm font-semibold text-slate-900 sm:text-base">
                                            {faq.question}
                                        </span>
                                        <motion.div
                                            animate={{
                                                rotate: isOpen ? 45 : 0,
                                            }}
                                            transition={{
                                                duration: 0.25,
                                                ease: 'easeInOut',
                                            }}
                                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600"
                                        >
                                            <Plus className="h-4 w-4" />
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
                                                    duration: 0.25,
                                                    ease: 'easeInOut',
                                                },
                                                opacity: {
                                                    duration: 0.2,
                                                    delay: isOpen ? 0.05 : 0,
                                                },
                                            }}
                                        >
                                            <div className="px-4 pb-4 sm:px-8 sm:pb-5">
                                                <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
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
