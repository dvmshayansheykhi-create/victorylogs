
"use client";

import AppLayout from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Gift, TrendingDown, TrendingUp, Copy, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { toJalaali, JALALI_MONTH_NAMES } from "@/lib/jalali";


const formSchema = z.object({
    type: z.enum(["incentive", "penalty", "none"]),
    percentage: z.coerce.number().min(0, "درصد باید مثبت باشد.").max(100, "درصد نمی‌تواند بیشتر از ۱۰۰ باشد."),
    durationDays: z.coerce.number().min(0, "مدت باید مثبت باشد."),
});

const formatJalaliDate = (dateString: string): string => {
    const date = new Date(dateString);
    const { jy, jm, jd } = toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const monthName = JALALI_MONTH_NAMES[jm - 1];
    return `${jd.toLocaleString('en-US')} ${monthName} ${jy.toLocaleString('en-US')}`;
};

export default function SpecialPage() {
    const { data, updateSettings, redeemRewardCode, deleteRewardCode } = useVictoryLog();
    const { toast } = useToast();
    const { modifier, rewardCodes } = data.settings;
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            type: modifier?.type || "none",
            percentage: modifier?.percentage || 0,
            durationDays: 0,
        }
    });

    
    function onSubmit(values: z.infer<typeof formSchema>) {
        let endDate: string | null = null;
        if (values.type !== "none" && values.durationDays > 0) {
            const date = new Date();
            date.setDate(date.getDate() + values.durationDays);
            endDate = date.toISOString();
        }

        updateSettings({
            modifier: {
                type: values.type,
                percentage: values.percentage,
                endDate: endDate,
            }
        });
        toast({ title: "تغییرات با موفقیت ذخیره شد."});
    };

    const handleRedeemCode = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const code = (e.currentTarget.elements.namedItem('redemptionCode') as HTMLInputElement).value;
        if (code) {
           redeemRewardCode(code);
           (e.currentTarget.elements.namedItem('redemptionCode') as HTMLInputElement).value = "";
        }
    };

    const handleCopyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        toast({
            title: "کپی شد!",
            description: `کد ${code} با موفقیت کپی شد.`,
        });
    }

    const isModifierActive = isClient && modifier && modifier.type !== 'none' && modifier.endDate && new Date(modifier.endDate) > new Date();

    return (
        <AppLayout>
            <main className="flex-1 space-y-6 p-4 md:p-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-bold tracking-tight">منوی ویژه</h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp />
                                تشویق و تنبیه
                            </CardTitle>
                            <CardDescription className="text-center">
                                امتیاز ماموریت‌ها را به صورت درصدی برای یک مدت زمان مشخص افزایش یا کاهش دهید.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {isModifierActive && (
                                <div className={cn("mb-4 p-3 rounded-md text-sm", 
                                    modifier.type === 'incentive' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                                )}>
                                    حالت <strong>{modifier.type === 'incentive' ? 'تشویقی' : 'تنبیهی'}</strong> با <strong>{modifier.percentage}%</strong> تا تاریخ {formatJalaliDate(modifier.endDate!)} فعال است.
                                </div>
                            )}

                             <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                    <FormField
                                        control={form.control}
                                        name="type"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>نوع حالت</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="انتخاب کنید" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="none">غیرفعال</SelectItem>
                                                    <SelectItem value="incentive">تشویقی (افزایش امتیاز)</SelectItem>
                                                    <SelectItem value="penalty">تنبیهی (کاهش امتیاز)</SelectItem>
                                                </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="percentage"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>درصد تغییر</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="durationDays"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>مدت (روز)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <Button type="submit" className="w-full">اعمال تغییرات</Button>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2">
                                <Gift />
                                کد پاداش
                            </CardTitle>
                            <CardDescription className="text-center">یک کد پاداش برای دریافت امتیاز یا سکه استفاده کنید.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                             <div>
                                <h3 className="font-semibold mb-2">دریافت پاداش</h3>
                                 <form onSubmit={handleRedeemCode} className="flex gap-2">
                                     <Input name="redemptionCode" placeholder="کد پاداش را وارد کنید" className="flex-grow" />
                                     <Button type="submit">ثبت</Button>
                                 </form>
                            </div>
                            
                            <div>
                                <h3 className="font-semibold mb-2">کدهای موجود</h3>
                                <div className="space-y-2">
                                    {isClient && rewardCodes && rewardCodes.length > 0 ? rewardCodes.map(code => (
                                        <div key={code.code} className="flex justify-between items-center p-2 bg-muted/50 rounded-md">
                                            <div className="flex items-center gap-1">
                                                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={() => handleCopyCode(code.code)}>
                                                    <Copy className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteRewardCode(code.code)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                            <span className="font-mono text-sm tracking-widest">{code.code}</span>
                                            <span className={cn("text-sm", code.isRedeemed && "line-through text-muted-foreground")}>
                                                {code.amount.toLocaleString('en-US')} {code.currency === 'points' ? 'امتیاز' : 'سکه'}
                                            </span>
                                        </div>
                                    )) : (
                                        <p className="text-sm text-muted-foreground text-center py-4">هیچ کدی ایجاد نشده است.</p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </AppLayout>
    );
}
