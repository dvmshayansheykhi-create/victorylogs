
"use client";

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useVictoryLog } from '@/hooks/use-victory-log';
import { Button } from './ui/button';
import { RefreshCw, Zap } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

export function MotivationalQuote() {
    const { data } = useVictoryLog();
    const { motivationalQuotes, settings } = data;
    const [quote, setQuote] = useState<string>('');
    const [isClient, setIsClient] = useState(false);

    const getNewQuote = useCallback(() => {
        if (!motivationalQuotes || motivationalQuotes.length === 0) {
            setQuote('');
            return;
        };
        const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
        setQuote(motivationalQuotes[randomIndex]);
    }, [motivationalQuotes]);

    useEffect(() => {
        setIsClient(true);
        getNewQuote();
    }, [getNewQuote]);

    if (!isClient) {
        return <Skeleton className="h-12 w-full mb-4" />;
    }
    
    if (!settings.showMotivationalQuote) {
        return null;
    }


    return (
        <div className="relative mb-4 p-4 text-center bg-primary/5 border-s-4 border-primary rounded-lg shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
                <Zap className="h-6 w-6 text-primary" />
            </div>
            
            <AnimatePresence mode="wait">
                <motion.p
                    key={quote}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.5 }}
                    className="flex-grow text-base italic"
                >
                    {quote}
                </motion.p>
            </AnimatePresence>

            <Button variant="ghost" size="icon" onClick={getNewQuote} className="text-primary hover:bg-primary/10">
                <RefreshCw className="h-5 w-5" />
            </Button>
        </div>
    );
}
