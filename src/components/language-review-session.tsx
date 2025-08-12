
"use client"

import * as React from "react";
import { useState, useMemo, useEffect } from "react";
import type { VocabularyItem, ReviewSession } from "@/lib/types";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Star, Volume2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { cn } from "@/lib/utils";

interface LanguageReviewSessionProps {
    session: ReviewSession;
    onComplete: (reviewedItems: VocabularyItem[], batchId: string) => void;
    onClose: () => void;
}

export function LanguageReviewSession({ session, onComplete, onClose }: LanguageReviewSessionProps) {
    const { starWord } = useVictoryLog();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    // Local state for reviewed items to track progress within the session
    const [reviewedItems, setReviewedItems] = useState<VocabularyItem[]>(session.itemsToReview);

    const currentItem = reviewedItems[currentIndex];
    const progress = (currentIndex / reviewedItems.length) * 100;
    
    useEffect(() => {
        setIsFlipped(false);
    }, [currentIndex]);

    const handleNext = (status: 'known' | 'forgot') => {
        if (!currentItem) return;

        if (status === 'forgot') {
            starWord(currentItem.id, true);
        }

        // Update the review history for the current item in the local session state
        const updatedItem = {
            ...currentItem,
            reviewHistory: [...currentItem.reviewHistory, { date: new Date().toISOString(), status }],
            successfulReviews: status === 'known' ? (currentItem.successfulReviews || 0) + 1 : currentItem.successfulReviews,
            isStarred: status === 'forgot' ? true : currentItem.isStarred
        };
        const newReviewedItems = [...reviewedItems];
        newReviewedItems[currentIndex] = updatedItem;
        setReviewedItems(newReviewedItems);
        
        if (currentIndex < reviewedItems.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            // End of session
            setCurrentIndex(prev => prev + 1); 
        }
    };

    const handleSpeak = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent the card from flipping when the icon is clicked
        if ('speechSynthesis' in window && currentItem) {
            const utterance = new SpeechSynthesisUtterance(currentItem.word);
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
        }
    };
    
    if (!currentItem || currentIndex >= reviewedItems.length) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <DialogHeader>
                    <DialogTitle className="text-2xl">جلسه مرور کامل شد!</DialogTitle>
                    <DialogDescription>
                        شما تمام کلمات این جلسه را مرور کردید.
                    </DialogDescription>
                </DialogHeader>
                <div className="my-8">
                     <p className="text-lg"> عملکرد شما ثبت شد.</p>
                </div>
                <DialogFooter>
                    <Button onClick={() => onComplete(reviewedItems, session.batchId)} size="lg">اتمام و ذخیره</Button>
                </DialogFooter>
            </div>
        );
    }
    
    const isEnFa = session.direction === 'en-fa';
    const frontText = isEnFa ? currentItem.word : currentItem.translation;
    const backText = isEnFa ? currentItem.translation : currentItem.word;

    return (
        <div className="flex flex-col h-full p-4">
             <DialogHeader className="mb-4">
                <DialogTitle>مرور لغات</DialogTitle>
                <DialogDescription>برای دیدن روی کارت کلیک کنید.</DialogDescription>
                <Progress value={progress} className="w-full" />
                <p className="text-center text-sm text-muted-foreground mt-2">{currentIndex + 1} / {reviewedItems.length}</p>
            </DialogHeader>

            <div className="flex-grow flex items-center justify-center perspective-1000 overflow-hidden">
                <div
                    className="w-full max-w-md h-64 cursor-pointer relative"
                    style={{ transformStyle: "preserve-3d" }}
                    onClick={() => setIsFlipped(f => !f)}
                >
                    <Button variant="ghost" size="icon" onClick={handleSpeak} className="absolute top-4 right-4 z-20">
                        <Volume2 className="h-6 w-6"/>
                    </Button>
                     <motion.div 
                        className="relative w-full h-full"
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ duration: 0.6 }}
                        style={{ transformStyle: "preserve-3d" }}
                    >
                        {/* Front of the card */}
                         <Card className="absolute w-full h-full flex flex-col items-center justify-center text-center p-6" style={{backfaceVisibility: 'hidden'}}>
                            <h2 className="text-4xl font-bold font-english">{frontText}</h2>
                         </Card>

                         {/* Back of the card */}
                         <Card className="absolute w-full h-full flex flex-col items-center justify-center text-center p-6" style={{transform: 'rotateY(180deg)', backfaceVisibility: 'hidden'}}>
                             <h3 className="text-2xl font-bold mb-2 font-english">{backText}</h3>
                         </Card>
                     </motion.div>
                </div>
            </div>

            <div className="mt-auto pt-4 space-y-4">
                {isFlipped && (
                    <div className="flex justify-around items-center">
                         <Button variant="outline" size="lg" className="h-16 w-16 rounded-full border-yellow-500 text-yellow-500 hover:bg-yellow-500/10 hover:text-yellow-600" onClick={() => handleNext('forgot')}>
                            <Star className={cn("h-8 w-8", currentItem.isStarred && "fill-current")} />
                        </Button>
                        <Button className="bg-green-500 hover:bg-green-600 h-16 w-16 rounded-full" size="lg" onClick={() => handleNext('known')}>
                             <Check className="h-8 w-8"/>
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
