
"use client";

import AppLayout from "@/components/app-layout";
import React from "react";
import { useState, useMemo, useEffect, Suspense } from "react";
import { useVictoryLog } from "@/hooks/use-victory-log";
import type { VocabularyItem, ReviewSession, ProcessedVocabularyItem, ReviewDirection } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Star, Library, CheckSquare, Sparkles, FolderClock, Trash2, Rocket, ArrowLeftRight, Eye, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { LanguageReviewSession } from "@/components/language-review-session";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { ColoredText } from "@/components/colored-text";


function VocabularyBatchItem({ batchNumber, batchId, items, onStartReview, onDeleteBatch, onToggleStar }: {
    batchNumber: number;
    batchId: string;
    items: VocabularyItem[];
    onStartReview: (batchId: string, direction: ReviewDirection) => void;
    onDeleteBatch: (batchId: string) => void;
    onToggleStar: (wordId: string, isStarred: boolean) => void;
}) {
    const [showWords, setShowWords] = useState(false);
    const itemColor = items[0]?.color || 'hsl(var(--muted))';

    return (
        <AccordionItem 
            value={batchId} 
            className="border rounded-lg overflow-hidden"
            style={{ borderColor: itemColor, backgroundColor: `${itemColor}0D` }} // ~5% opacity
        >
            <AccordionTrigger className="px-4 py-3 hover:no-underline">
                <div className="flex justify-between w-full">
                    <span style={{ color: itemColor }} className="font-bold">بسته {batchNumber.toLocaleString('en-US')}</span>
                    <span className="text-sm text-muted-foreground">{items.length} کلمه</span>
                </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 border-t" style={{ borderColor: `${itemColor}4D`}}>
                <div className="space-y-2 mb-2 pt-4">
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="secondary" size="sm" onClick={() => onStartReview(batchId, 'en-fa')}>انگلیسی به فارسی</Button>
                        <Button variant="outline" size="sm" onClick={() => onStartReview(batchId, 'fa-en')}>فارسی به انگلیسی</Button>
                    </div>
                     <div className="flex gap-2">
                        <Button variant="ghost" size="sm" className="w-full flex items-center gap-2" onClick={() => setShowWords(prev => !prev)}>
                            <Eye className="h-4 w-4"/>
                            {showWords ? 'مخفی کردن' : 'نمایش کلمات'}
                        </Button>
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="icon">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>آیا مطمئن هستید؟</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        این عمل بسته و تمام کلمات مرتبط با آن را حذف می‌کند. این عملیات غیرقابل بازگشت است.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>لغو</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => onDeleteBatch(batchId)}>حذف</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>
                {showWords && (
                     <ScrollArea className="h-40 mt-4 border rounded-md p-2 bg-background/50">
                        <ul className="space-y-1">
                            {items.map(item => (
                                <li key={item.id} className="flex items-center justify-between p-1 hover:bg-muted/50 rounded-md">
                                    <div className="flex-grow flex items-center justify-between me-2">
                                        <span className="text-left font-english text-sm text-foreground" dir="ltr">{item.word}</span>
                                        <span className="text-right text-sm text-muted-foreground">{item.translation}</span>
                                    </div>
                                    <button onClick={() => onToggleStar(item.id, !item.isStarred)}>
                                        <Star className={cn("h-5 w-5 cursor-pointer", item.isStarred ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground/50 hover:text-muted-foreground")} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </ScrollArea>
                )}
            </AccordionContent>
        </AccordionItem>
    );
}

function SmartLearnerPage() {
    const { data, addVocabularyList, getVocabularyReviewItems, recordVocabularyReview, getVocabularyByBatchId, deleteVocabularyBatch, starWord, unstarWord, getReviewTasksForDate } = useVictoryLog();
    const { vocabulary } = data;
    const { toast } = useToast();
    const [isClient, setIsClient] = useState(false);
    
    const [newWords, setNewWords] = useState('');
    
    const [reviewSessionDialogOpen, setReviewSessionDialogOpen] = useState(false);
    const [reviewSession, setReviewSession] = useState<ReviewSession | null>(null);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const reviewItems = useMemo(() => {
        if (!isClient) return [];
        return getVocabularyReviewItems();
    }, [isClient, getVocabularyReviewItems, vocabulary]);

    const tomorrowReviewTasks = useMemo(() => {
        if (!isClient) return [];
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return getReviewTasksForDate(tomorrow);
    }, [isClient, getReviewTasksForDate, data.tasks]);


    const starredItems = useMemo(() => {
        if (!isClient) return [];
        return vocabulary.filter(item => item.isStarred);
    }, [isClient, vocabulary]);

    const vocabularyBatches = useMemo(() => {
        if (!isClient) return new Map();
        const batches = new Map<string, VocabularyItem[]>();
        vocabulary.forEach(item => {
            if (!batches.has(item.batchId)) {
                batches.set(item.batchId, []);
            }
            batches.get(item.batchId)!.push(item);
        });
        // Sort batches by addedDate ascending to give them a sequential number
        return new Map([...batches.entries()].sort((a, b) => new Date(a[1][0].addedDate).getTime() - new Date(b[1][0].addedDate).getTime()));
    }, [isClient, vocabulary]);
    
    const handleAddWords = () => {
        const lines = newWords.split('\n').filter(Boolean);
        const processedWords: ProcessedVocabularyItem[] = [];

        for (const line of lines) {
            const parts = line.split(/=|:/);
            if (parts.length === 2) {
                const word = parts[0].trim();
                const translation = parts[1].trim();
                if (word && translation) {
                    processedWords.push({ word, translation });
                }
            }
        }
        
        if (processedWords.length === 0) {
            toast({ title: "فرمت ورودی نامعتبر است", description: "لطفاً از فرمت `word=ترجمه` در هر خط استفاده کنید.", variant: 'destructive' });
            return;
        }

        try {
            addVocabularyList(processedWords);
            toast({ title: "کلمات با موفقیت اضافه شدند!" });
            setNewWords('');
        } catch (error) {
            console.error(error);
            toast({ title: "خطا در افزودن کلمات", variant: 'destructive' });
        }
    };
    
    const startReviewSession = (batchId: string, direction: ReviewDirection) => {
        const items = (batchId === 'today') ? reviewItems : getVocabularyByBatchId(batchId);
        if (items.length === 0) {
            toast({ title: "کلمه‌ای برای مرور وجود ندارد" });
            return;
        }
        
        // Fisher-Yates (aka Knuth) Shuffle
        const shuffledItems = [...items];
        for (let i = shuffledItems.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledItems[i], shuffledItems[j]] = [shuffledItems[j], shuffledItems[i]];
        }

        setReviewSession({ batchId, itemsToReview: shuffledItems, direction });
        setReviewSessionDialogOpen(true);
    }
    
    const handleReviewComplete = (reviewedItems: VocabularyItem[], sessionBatchId: string) => {
        recordVocabularyReview(reviewedItems, sessionBatchId);
        setReviewSessionDialogOpen(false);
        setReviewSession(null);
    }

    const handleToggleStar = (wordId: string, shouldStar: boolean) => {
        if (shouldStar) {
            starWord(wordId, true);
        } else {
            unstarWord(wordId);
        }
    };

    if (!isClient) {
        return (
             <AppLayout>
                <main className="flex-1 space-y-6 p-4 md:p-8">
                    <Skeleton className="h-12 w-1/3 mb-4" />
                    <Skeleton className="h-48 w-full mb-8" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                </main>
             </AppLayout>
        );
    }

    return (
        <AppLayout>
            <main className="flex-1 space-y-6 p-4 md:p-8">
                <div className="flex flex-col items-center justify-center text-center space-y-2">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <Rocket className="h-12 w-12 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">یادگیرنده هوشمند</h2>
                    <p className="text-muted-foreground max-w-xl">
                        کلمات انگلیسی و ترجمه فارسی آن‌ها را وارد کنید تا به برنامه مرور شما اضافه شوند.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Library className="h-6 w-6"/> افزودن بسته جدید
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="new-words">کلمات جدید</Label>
                                <Textarea 
                                    id="new-words"
                                    value={newWords}
                                    onChange={(e) => setNewWords(e.target.value)}
                                    placeholder=""
                                    rows={8}
                                />
                            </div>
                            <Button onClick={handleAddWords} className="w-full">
                                افزودن به فلش‌کارت‌ها
                            </Button>
                        </CardContent>
                    </Card>

                    <div className="space-y-6 lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                         <Card className="bg-primary/5 border-primary">
                            <CardHeader>
                                 <CardTitle className="flex items-center gap-2 text-primary">
                                    <CheckSquare className="h-6 w-6"/> مرورهای امروز ({reviewItems.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {reviewItems.length > 0 ? (
                                    <>
                                        <p className="text-sm text-muted-foreground mb-4">بسته‌هایی که امروز باید مرور شوند. برای شروع روی دکمه کلیک کنید.</p>
                                        <div className="grid grid-cols-2 gap-2">
                                             <Button onClick={() => startReviewSession('today', 'en-fa')}>انگلیسی به فارسی</Button>
                                             <Button variant="secondary" onClick={() => startReviewSession('today', 'fa-en')}>فارسی به انگلیسی</Button>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-muted-foreground text-center">امروز آیتمی برای مرور وجود ندارد.</p>
                                )}
                            </CardContent>
                        </Card>
                        
                         <Card className="bg-amber-500/5 border-amber-500">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                                    <Star className="h-6 w-6" /> کلمات ستاره‌دار ({starredItems.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {starredItems.length > 0 ? (
                                    <ScrollArea className="h-48">
                                        <ul className="space-y-2">
                                            {starredItems.map(item => (
                                                <li key={item.id} className="flex items-center justify-between p-1">
                                                     <div className="flex-grow flex items-center justify-between me-2">
                                                        <span className="text-left font-english text-sm text-foreground" dir="ltr">{item.word}</span>
                                                        <span className="text-right text-sm text-muted-foreground">{item.translation}</span>
                                                    </div>
                                                    <button onClick={() => unstarWord(item.id)}>
                                                        <Star className="h-5 w-5 cursor-pointer text-yellow-400 fill-yellow-400"/>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </ScrollArea>
                                ) : (
                                    <p className="text-muted-foreground text-center">هنوز کلمه‌ای ستاره‌دار نشده است.</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <Card>
                            <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                    <FolderClock className="h-6 w-6"/> همه بسته‌ها
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Accordion type="single" collapsible className="space-y-3">
                                    {Array.from(vocabularyBatches.entries()).map(([batchId, items], index) => (
                                        <VocabularyBatchItem
                                            key={batchId}
                                            batchNumber={index + 1}
                                            batchId={batchId}
                                            items={items}
                                            onStartReview={startReviewSession}
                                            onDeleteBatch={deleteVocabularyBatch}
                                            onToggleStar={handleToggleStar}
                                        />
                                    ))}
                                </Accordion>
                                    {vocabularyBatches.size === 0 && (
                                        <p className="text-muted-foreground text-center py-8">هنوز بسته‌ای اضافه نشده است.</p>
                                    )}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-muted-foreground">
                                    <FolderClock className="h-6 w-6"/> مرورهای فردا
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {tomorrowReviewTasks.length > 0 ? (
                                    <ScrollArea className="h-48">
                                        <ul className="space-y-2">
                                            {tomorrowReviewTasks.map(task => (
                                                <li key={task.id} className="text-sm p-2 bg-muted/50 rounded-md">
                                                    <ColoredText text={task.title} />
                                                </li>
                                            ))}
                                        </ul>
                                    </ScrollArea>
                                ) : (
                                    <p className="text-muted-foreground text-center py-8">برای فردا مروری برنامه‌ریزی نشده است.</p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <Dialog open={reviewSessionDialogOpen} onOpenChange={setReviewSessionDialogOpen}>
                    <DialogContent className="max-w-3xl h-[80vh]">
                         {reviewSession && (
                            <LanguageReviewSession
                                session={reviewSession}
                                onComplete={handleReviewComplete}
                                onClose={() => setReviewSessionDialogOpen(false)}
                            />
                         )}
                    </DialogContent>
                </Dialog>
            </main>
        </AppLayout>
    );
}

export default function SmartLearnerPageContainer() {
    return (
        <Suspense fallback={<div>در حال بارگذاری...</div>}>
            <SmartLearnerPage />
        </Suspense>
    )
}
