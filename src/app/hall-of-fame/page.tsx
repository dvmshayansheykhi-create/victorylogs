
"use client";

import AppLayout from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { Coins, ImageIcon, Plus, Trash2, Sparkles, Upload } from "lucide-react";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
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
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ShowcaseSlot } from "@/lib/types";
import { image } from "genkit/config";
import { Skeleton } from "@/components/ui/skeleton";


const SLOT_GRID_CLASSES: Record<string, string> = {
    'sm': 'col-span-1 row-span-1',
    'md-h': 'col-span-2 row-span-1',
    'md-v': 'col-span-1 row-span-2',
    'lg': 'col-span-2 row-span-2',
}

const resizeImage = (file: File, maxSize: number): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = document.createElement("img");
            img.onload = () => {
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > maxSize) {
                        height = Math.round((height * maxSize) / width);
                        width = maxSize;
                    }
                } else {
                    if (height > maxSize) {
                        width = Math.round((width * maxSize) / height);
                        height = maxSize;
                    }
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx?.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL("image/jpeg", 0.8)); // Use JPEG for better compression
            };
            img.onerror = reject;
            img.src = e.target?.result as string;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};


export default function ShowcasePage() {
    const { data, purchaseShowcaseSlot, uploadToShowcaseSlot, clearShowcaseSlot } = useVictoryLog();
    const { showcaseSlots } = data;
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
    const [viewingImage, setViewingImage] = useState<{slotId: string, src: string} | null>(null);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const handlePurchase = (slot: ShowcaseSlot) => {
        const success = purchaseShowcaseSlot(slot.id);
        if(success) {
            toast({ title: `اسلات ${slot.id} با موفقیت خریداری شد.` });
        } else {
            toast({ title: "موجودی ناکافی", description: "امتیاز شما برای خرید این اسلات کافی نیست.", variant: "destructive" });
        }
    }

    const handleUploadClick = (slotId: string) => {
        setSelectedSlotId(slotId);
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && selectedSlotId) {
            try {
                const resizedImageDataUri = await resizeImage(file, 800); // Resize to max 800px
                uploadToShowcaseSlot(selectedSlotId, resizedImageDataUri);
                toast({ title: "تصویر با موفقیت آپلود شد." });
            } catch (error) {
                toast({ title: "خطا در پردازش تصویر", variant: "destructive" });
                console.error(error);
            } finally {
                setSelectedSlotId(null);
                 if(fileInputRef.current) fileInputRef.current.value = "";
            }
        }
    };
    
    const renderShowcaseSkeleton = () => {
        // Create a representation of the grid for the skeleton
        return (
            <div className="grid grid-cols-4 auto-rows-[100px] sm:auto-rows-[150px] gap-2">
                 {showcaseSlots.map(slot => (
                     <div key={slot.id} className={cn("rounded-lg", SLOT_GRID_CLASSES[slot.size] || 'col-span-1 row-span-1')}>
                        <Skeleton className="w-full h-full" />
                    </div>
                ))}
            </div>
        );
    }
    
    return (
        <AppLayout>
            <main className="flex-1 space-y-6 p-4 md:p-8">
                 <div className="flex flex-col items-center justify-center text-center space-y-2">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <Sparkles className="h-12 w-12 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">ویترین افتخارات</h2>
                    <p className="text-muted-foreground max-w-xl">
                        جایگاه‌های ویژه را خریداری کرده و با تصاویر دستاوردهای خود، ویترینتان را شخصی‌سازی کنید.
                    </p>
                </div>
                
                { !isClient ? renderShowcaseSkeleton() : (
                    <div className="grid grid-cols-4 auto-rows-[100px] sm:auto-rows-[150px] gap-2">
                        <AnimatePresence>
                            {showcaseSlots.map((slot, index) => (
                                <motion.div
                                    key={slot.id}
                                    layoutId={slot.id}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.3, delay: index * 0.05 }}
                                    className={cn(
                                        "relative group rounded-lg overflow-hidden bg-muted/50 flex items-center justify-center",
                                        SLOT_GRID_CLASSES[slot.size] || 'col-span-1 row-span-1'
                                    )}
                                >
                                    {!slot.isPurchased ? (
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <button className="w-full h-full flex flex-col items-center justify-center text-center gap-1 text-primary hover:bg-primary/10 transition-colors">
                                                    <Coins className="h-8 w-8" />
                                                    <span className="font-bold text-xl">{slot.price.toLocaleString('en-US')}</span>
                                                    <span className="text-xs">خرید</span>
                                                </button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>خرید اسلات ویترین</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        آیا مایل به خرید این اسلات با قیمت {slot.price.toLocaleString('en-US')} امتیاز هستید؟
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>انصراف</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => handlePurchase(slot)}>تایید و خرید</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    ) : !slot.imageDataUri ? (
                                        <button onClick={() => handleUploadClick(slot.id)} className="w-full h-full flex items-center justify-center bg-muted hover:bg-muted/80 transition-colors">
                                            <Upload className="h-10 w-10 text-muted-foreground" />
                                        </button>
                                    ) : (
                                        <button onClick={() => setViewingImage({ slotId: slot.id, src: slot.imageDataUri! })} className="w-full h-full">
                                            <Image src={slot.imageDataUri} alt={`Showcase ${slot.id}`} layout="fill" className="object-cover" />
                                        </button>
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    </div>
                )}
            </main>

            <Dialog open={!!viewingImage} onOpenChange={(open) => !open && setViewingImage(null)}>
                <AnimatePresence>
                    {viewingImage && (
                        <DialogContent className="max-w-3xl p-2 bg-transparent border-0 shadow-none">
                            <motion.div layoutId={viewingImage.slotId} className="relative">
                                <Image src={viewingImage.src} alt="Enlarged showcase" width={1024} height={1024} className="w-full h-auto object-contain rounded-lg shadow-2xl" />
                                <Button
                                    variant="destructive"
                                    size="icon"
                                    className="absolute top-4 right-4 bg-black/30 hover:bg-black/60 text-white hover:text-white/90"
                                    onClick={() => {
                                        clearShowcaseSlot(viewingImage.slotId);
                                        setViewingImage(null);
                                    }}
                                >
                                    <Trash2 />
                                </Button>
                            </motion.div>
                        </DialogContent>
                    )}
                </AnimatePresence>
            </Dialog>

        </AppLayout>
    );
}
