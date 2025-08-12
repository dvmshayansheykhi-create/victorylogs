

"use client";

import AppLayout from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { MILITARY_RANKS } from "@/lib/constants";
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
import Image from "next/image";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { JalaliDatePicker } from "@/components/jalali-date-picker";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Award, Clock, ShoppingCart, AlertTriangle, Gift, Zap, Lightbulb, Rocket, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Currency } from "@/lib/types";
import { Switch } from "@/components/ui/switch";


export default function SettingsPage() {
    const { 
        data, updateSettings, resetData, addShopItem, 
        loading, addRewardCode, addSuperProject, deleteSuperProject 
    } = useVictoryLog();
    
    const { register, control, handleSubmit, watch, setValue, reset, getValues } = useForm({
        defaultValues: {
            rankImages: MILITARY_RANKS.map(rank => ({
                name: rank.name,
                image: data.settings.rankImages[rank.name] || rank.image,
                threshold: rank.threshold,
            })),
            countdownTitle: data.settings.countdown?.title || "",
            countdownDate: data.settings.countdown?.date || "",
            showMotivationalQuote: data.settings.showMotivationalQuote,
            motivationalQuotes: data.motivationalQuotes.join('\n'),
            newShopItem: {
                name: "",
                description: "",
                pricePoints: undefined,
                priceCoins: undefined,
                image: "",
            },
            newRewardCode: {
                amount: 100,
                currency: 'points' as Currency
            },
            newSuperProject: {
                title: "",
                description: "",
                points: 50000,
                creationCostPoints: 0,
                creationCostCoins: 0,
                durationDays: 365,
                penalty: 10000
            }
        }
    });

    const { fields } = useFieldArray({
        control,
        name: "rankImages"
    });

    useEffect(() => {
        if (!loading) {
            const currentRankImages = MILITARY_RANKS.map(rank => ({
                name: rank.name,
                image: data.settings.rankImages[rank.name] || rank.image,
                threshold: rank.threshold,
            }));
            reset({
                ...getValues(),
                rankImages: currentRankImages,
                countdownTitle: data.settings.countdown?.title || "",
                countdownDate: data.settings.countdown?.date || "",
                showMotivationalQuote: data.settings.showMotivationalQuote,
                motivationalQuotes: data.motivationalQuotes.join('\n'),
            });
        }
    }, [data.settings, data.motivationalQuotes, loading, reset, getValues]);
    
    const [shopItemImagePreview, setShopItemImagePreview] = useState<string | null>(null);

    const watchedRankImages = watch("rankImages");

    const handleRankFileChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setValue(`rankImages.${index}.image`, reader.result as string, { shouldDirty: true });
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleShopItemFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setValue("newShopItem.image", result, { shouldDirty: true });
                setShopItemImagePreview(result);
            };
            reader.readAsDataURL(file);
        }
    }


    const onSubmitSettings = (formData: any) => {
        const newRankImages = formData.rankImages.reduce((acc: any, rank: any) => {
            acc[rank.name] = rank.image;
            return acc;
        }, {});
        
        const newCountdown = formData.countdownTitle && formData.countdownDate
            ? { title: formData.countdownTitle, date: formData.countdownDate }
            : null;
            
        const newQuotes = formData.motivationalQuotes.split('\n').filter((q: string) => q.trim() !== '');

        updateSettings({ 
            rankImages: newRankImages, 
            countdown: newCountdown,
            showMotivationalQuote: formData.showMotivationalQuote,
        }, newQuotes);
    };
    
    const handleAddRewardCode = () => {
        const formData = getValues();
        if (formData.newRewardCode.amount > 0) {
            addRewardCode(formData.newRewardCode.amount, formData.newRewardCode.currency);
            reset({
                ...getValues(),
                newRewardCode: { amount: 100, currency: 'points' }
            });
        }
    }

    const handleAddShopItem = () => {
        const formData = getValues();
        if (formData.newShopItem.name && (formData.newShopItem.pricePoints || formData.newShopItem.priceCoins)) {
            addShopItem(formData.newShopItem);
            reset({
                ...getValues(),
                newShopItem: { name: "", description: "", pricePoints: undefined, priceCoins: undefined, image: "" }
            });
            setShopItemImagePreview(null);
        }
    }

    const handleAddSuperProject = () => {
        const formData = getValues();
        addSuperProject(formData.newSuperProject);
        reset({
            ...getValues(),
            newSuperProject: { title: "", description: "", points: 50000, creationCostPoints: 0, creationCostCoins: 0, durationDays: 365, penalty: 10000 }
        });
    }

    const accordionItemClass = "border-s-4 rounded-lg overflow-hidden bg-card";
    const accordionTriggerClass = "px-4 py-3 text-lg font-semibold hover:no-underline flex items-center gap-3";


    return (
        <AppLayout>
            <main className="flex-1 space-y-6 p-4 md:p-8 pt-6">
                 <div className="flex items-center justify-between space-y-2 mb-6">
                    <h2 className="text-3xl font-bold tracking-tight">تنظیمات</h2>
                </div>

                <form onSubmit={handleSubmit(onSubmitSettings)}>
                    <Accordion type="single" collapsible className="w-full space-y-4">
                        <AccordionItem value="ranks" className={cn(accordionItemClass, "border-blue-500 bg-blue-500/5")}>
                            <AccordionTrigger className={cn(accordionTriggerClass, "text-blue-800 dark:text-blue-300")}>
                                <Award className="h-6 w-6"/>
                                شخصی‌سازی درجات
                            </AccordionTrigger>
                            <AccordionContent className="p-4 pt-0 text-center">
                                <p className="text-sm text-muted-foreground mb-4">تصاویر و امتیازات مربوط به هر درجه نظامی را مشاهده و تغییر دهید.</p>
                                <div className="flex flex-col gap-4">
                                    {fields.map((field, index) => (
                                        <div key={field.id} className="flex items-center gap-4 p-2 border rounded-md bg-background/50">
                                             <div className="relative w-12 h-20 flex-shrink-0">
                                                 <Image 
                                                    src={watchedRankImages[index]?.image || field.image} 
                                                    alt={field.name} 
                                                    fill
                                                    className="rounded-md object-cover border"
                                                />
                                             </div>
                                            <div className="flex-grow">
                                                <p className="font-semibold">{field.name}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    امتیاز لازم: {field.threshold.toLocaleString('en-US')}
                                                </p>
                                                 <Input
                                                    id={`rank-${index}`}
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => handleRankFileChange(e, index)}
                                                    className="text-xs mt-1 w-full"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="countdown" className={cn(accordionItemClass, "border-green-500 bg-green-500/5")}>
                             <AccordionTrigger className={cn(accordionTriggerClass, "text-green-800 dark:text-green-300")}>
                                <Clock className="h-6 w-6"/>
                                شمارش معکوس هدف بزرگ
                            </AccordionTrigger>
                            <AccordionContent className="p-4 pt-0 text-center">
                                <p className="text-sm text-muted-foreground mb-4">یک شمارش معکوس برای هدف مهم خود تنظیم کنید تا در داشبورد نمایش داده شود.</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="countdown-title">عنوان هدف</Label>
                                        <Input id="countdown-title" {...register("countdownTitle")} placeholder="مثلا: آزمون نهایی"/>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="countdown-date">تاریخ هدف</Label>
                                         <Controller
                                            control={control}
                                            name="countdownDate"
                                            render={({ field }) => (
                                                <JalaliDatePicker
                                                    value={field.value}
                                                    onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                                                />
                                            )}
                                        />
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                         <AccordionItem value="motivation" className={cn(accordionItemClass, "border-orange-500 bg-orange-500/5")}>
                            <AccordionTrigger className={cn(accordionTriggerClass, "text-orange-800 dark:text-orange-300")}>
                                <Lightbulb className="h-6 w-6"/>
                                مدیریت انگیزک
                            </AccordionTrigger>
                            <AccordionContent className="p-4 pt-0 text-center">
                                <p className="text-sm text-muted-foreground mb-4">نمایش جملات انگیزشی در داشبورد را مدیریت کنید.</p>
                                 <div className="space-y-4">
                                    <div className="flex items-center justify-between p-3 rounded-lg bg-background/50">
                                         <Controller
                                            control={control}
                                            name="showMotivationalQuote"
                                            render={({ field }) => (
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    id="show-quote-switch"
                                                />
                                            )}
                                        />
                                        <Label htmlFor="show-quote-switch" className="text-base">
                                            نمایش جملات انگیزشی در داشبورد
                                        </Label>
                                    </div>
                                    <div className="space-y-2">
                                         <Label htmlFor="motivational-quotes-list">لیست جملات (هر جمله در یک خط)</Label>
                                         <Textarea 
                                            id="motivational-quotes-list"
                                            {...register("motivationalQuotes")}
                                            rows={8}
                                            placeholder="جملات خود را اینجا وارد کنید..."
                                         />
                                    </div>
                                 </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                     <div className="flex justify-end gap-2 pt-4 mt-4">
                        <Button type="submit">ذخیره تنظیمات اصلی</Button>
                    </div>
                </form>

                <Accordion type="single" collapsible className="w-full space-y-4 mt-4">
                     <AccordionItem value="super-project" className={cn(accordionItemClass, "border-fuchsia-500 bg-fuchsia-500/5")}>
                        <AccordionTrigger className={cn(accordionTriggerClass, "text-fuchsia-800 dark:text-fuchsia-300")}>
                            <Rocket className="h-6 w-6" />
                            مدیریت ابرپروژه‌ها
                        </AccordionTrigger>
                        <AccordionContent className="p-4 pt-0 text-center">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="font-bold text-lg mb-2">افزودن ابرپروژه جدید</h4>
                                    <div className="space-y-3 text-left">
                                        <div className="space-y-1">
                                            <Label>عنوان</Label>
                                            <Input {...register("newSuperProject.title")} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label>توضیحات</Label>
                                            <Textarea {...register("newSuperProject.description")} rows={2} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label>امتیاز جایزه</Label>
                                            <Input type="number" {...register("newSuperProject.points", { valueAsNumber: true })} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-1">
                                                <Label>هزینه (امتیاز)</Label>
                                                <Input type="number" {...register("newSuperProject.creationCostPoints", { valueAsNumber: true })} />
                                            </div>
                                            <div className="space-y-1">
                                                <Label>هزینه (سکه)</Label>
                                                <Input type="number" {...register("newSuperProject.creationCostCoins", { valueAsNumber: true })} />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <Label>مهلت (روز)</Label>
                                            <Input type="number" {...register("newSuperProject.durationDays", { valueAsNumber: true })} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label>جریمه عدم تکمیل</Label>
                                            <Input type="number" {...register("newSuperProject.penalty", { valueAsNumber: true })} />
                                        </div>
                                        <Button type="button" onClick={handleAddSuperProject} className="w-full">افزودن پروژه</Button>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg mb-2">پروژه‌های موجود</h4>
                                    <div className="space-y-2">
                                        {data.superProjects.length > 0 ? data.superProjects.map(p => (
                                            <div key={p.id} className="flex items-center justify-between p-2 bg-background/50 rounded-md">
                                                <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteSuperProject(p.id)}>
                                                    <Trash2 className="h-4 w-4"/>
                                                </Button>
                                                <span>{p.title}</span>
                                            </div>
                                        )) : (
                                            <p className="text-sm text-muted-foreground text-center py-4">هیچ پروژه‌ای تعریف نشده است.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                        
                         <AccordionItem value="reward-code" className={cn(accordionItemClass, "border-teal-500 bg-teal-500/5")}>
                            <AccordionTrigger className={cn(accordionTriggerClass, "text-teal-800 dark:text-teal-300")}>
                                <Gift className="h-6 w-6" />
                                ساخت کد پاداش
                            </AccordionTrigger>
                            <AccordionContent className="p-4 pt-0 text-center">
                                <p className="text-sm text-muted-foreground mb-4">یک کد پاداش برای امتیاز یا سکه ایجاد کنید.</p>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>مقدار</Label>
                                            <Input type="number" {...register("newRewardCode.amount", { valueAsNumber: true })} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>نوع جایزه</Label>
                                            <Controller
                                                name="newRewardCode.currency"
                                                control={control}
                                                render={({ field }) => (
                                                    <RadioGroup onValueChange={field.onChange} value={field.value} className="flex flex-wrap gap-4 pt-3">
                                                        <div className="flex items-center space-x-2 space-x-reverse">
                                                            <RadioGroupItem value="points" id="rc-points" />
                                                            <Label htmlFor="rc-points">امتیاز</Label>
                                                        </div>
                                                        <div className="flex items-center space-x-2 space-x-reverse">
                                                            <RadioGroupItem value="coins" id="rc-coins" />
                                                            <Label htmlFor="rc-coins">سکه</Label>
                                                        </div>
                                                    </RadioGroup>
                                                )}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end pt-2">
                                        <Button type="button" onClick={handleAddRewardCode}>ساخت کد</Button>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="shop" className={cn(accordionItemClass, "border-purple-500 bg-purple-500/5")}>
                            <AccordionTrigger className={cn(accordionTriggerClass, "text-purple-800 dark:text-purple-300")}>
                                <ShoppingCart className="h-6 w-6" />
                                افزودن آیتم به فروشگاه
                            </AccordionTrigger>
                            <AccordionContent className="p-4 pt-0 text-center">
                                <p className="text-sm text-muted-foreground mb-4">یک جایزه یا آیتم جدید به فروشگاه اضافه کنید.</p>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="item-name">نام آیتم</Label>
                                        <Input id="item-name" {...register("newShopItem.name")} placeholder="مثلا: قهوه رایگان" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="item-desc">توضیحات</Label>
                                        <Textarea id="item-desc" {...register("newShopItem.description")} placeholder="توضیح مختصری در مورد این آیتم" />
                                    </div>
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="item-price-points">قیمت (امتیاز)</Label>
                                            <Input id="item-price-points" type="number" {...register("newShopItem.pricePoints", { valueAsNumber: true })} placeholder="اختیاری" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="item-price-coins">قیمت (سکه)</Label>
                                            <Input id="item-price-coins" type="number" {...register("newShopItem.priceCoins", { valueAsNumber: true })} placeholder="اختیاری" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="item-image">تصویر آیتم</Label>
                                        <Input 
                                            id="item-image" 
                                            type="file" 
                                            accept="image/*"
                                            onChange={handleShopItemFileChange}
                                        />
                                    </div>
                                    {shopItemImagePreview && (
                                        <div className="relative w-24 h-24 mt-2">
                                            <Image src={shopItemImagePreview} alt="پیش‌نمایش آیتم" fill className="rounded-md object-cover border" />
                                        </div>
                                    )}
                                    <div className="flex justify-end pt-2">
                                        <Button type="button" onClick={handleAddShopItem}>افزودن آیتم</Button>
                                    </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                </Accordion>
                
                <Accordion type="single" collapsible className="w-full mt-4">
                     <AccordionItem value="danger" className={cn(accordionItemClass, "border-destructive bg-red-500/5")}>
                        <AccordionTrigger className={cn(accordionTriggerClass, "text-destructive")}>
                             <AlertTriangle className="h-6 w-6"/>
                             منطقه خطر
                        </AccordionTrigger>
                        <AccordionContent className="p-4 pt-0 text-center">
                            <p className="text-sm text-muted-foreground mb-4">این عملیات غیرقابل بازگشت است و تمام پیشرفت شما را پاک می‌کند.</p>
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive">حذف تمام داده‌ها</Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>آیا کاملا مطمئن هستید؟</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        این عمل تمام وظایف، امتیازات و پیشرفت شما را برای همیشه حذف خواهد کرد. این داده‌ها قابل بازیابی نیستند.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>لغو</AlertDialogCancel>
                                    <AlertDialogAction onClick={resetData}>بله، همه چیز را پاک کن</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </main>
        </AppLayout>
    );

    
}
