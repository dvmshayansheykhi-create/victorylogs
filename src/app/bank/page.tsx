
"use client";

import AppLayout from "@/components/app-layout";
import { Button } from "@/components/ui/button";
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
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { Landmark, HandCoins, Rocket, Star, CalendarX2, Gift, TrendingUp, Copy, Trash2, Banknote, ShieldX, CheckCircle } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { toJalaali, JALALI_MONTH_NAMES } from "@/lib/jalali";
import { SuperProject } from "@/lib/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const formatJalaliDate = (dateString: string): string => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const { jy, jm, jd } = toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const monthName = JALALI_MONTH_NAMES[jm - 1];
    return `${jd.toLocaleString('en-US')} ${monthName} ${jy.toLocaleString('en-US')}`;
};

const modifierFormSchema = z.object({
    type: z.enum(["incentive", "penalty", "none"]),
    percentage: z.coerce.number().min(0, "درصد باید مثبت باشد.").max(100, "درصد نمی‌تواند بیشتر از ۱۰۰ باشد."),
    durationDays: z.coerce.number().min(0, "مدت باید مثبت باشد."),
});

const loanFormSchema = z.object({
    amount: z.coerce.number().min(100, "حداقل مبلغ وام ۱۰۰ امتیاز است."),
    duration: z.coerce.number().min(1, "حداقل مدت بازپرداخت ۱ روز است."),
});

function SuperProjectConfirmationDialog({ project, onConfirm }: { project: SuperProject, onConfirm: () => void }) {
    const [confirmationText, setConfirmationText] = useState("");
    const isConfirmationValid = confirmationText === "تایید";

    return (
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>تکمیل ابرپروژه: {project.title}</AlertDialogTitle>
                <AlertDialogDescription>
                    آیا از تکمیل این ابرپروژه و دریافت <strong>{project.points.toLocaleString('en-US')}</strong> امتیاز اطمینان دارید؟ این عملیات غیرقابل بازگشت است.
                    <br/>
                    برای تایید، لطفا کلمه «تایید» را در کادر زیر وارد کنید.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <Input
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                placeholder="برای تایید، «تایید» را تایپ کنید"
                className="my-4"
            />
            <AlertDialogFooter>
                <AlertDialogCancel>لغو</AlertDialogCancel>
                <AlertDialogAction onClick={onConfirm} disabled={!isConfirmationValid}>
                    تایید و دریافت امتیاز
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    );
}

export default function BankPage() {
    const { data, completeSuperProject, redeemRewardCode, deleteRewardCode, updateSettings, takeLoan, repayLoan } = useVictoryLog();
    const { superProjects, settings: { modifier, rewardCodes }, activeLoan } = data;
    const { toast } = useToast();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => { setIsClient(true) }, []);

    const activeProjects = useMemo(() => superProjects.filter(p => !p.isCompleted), [superProjects]);
    const completedProjects = useMemo(() => superProjects.filter(p => p.isCompleted), [superProjects]);

    const modifierForm = useForm<z.infer<typeof modifierFormSchema>>({
        resolver: zodResolver(modifierFormSchema),
        defaultValues: {
            type: modifier?.type || "none",
            percentage: modifier?.percentage || 0,
            durationDays: 0,
        }
    });

    const loanForm = useForm<z.infer<typeof loanFormSchema>>({
        resolver: zodResolver(loanFormSchema),
        defaultValues: { amount: 1000, duration: 7 }
    });
    
    function onModifierSubmit(values: z.infer<typeof modifierFormSchema>) {
        let endDate: string | null = null;
        if (values.type !== "none" && values.durationDays > 0) {
            const date = new Date();
            date.setDate(date.getDate() + values.durationDays);
            endDate = date.toISOString();
        }
        updateSettings({ modifier: { type: values.type, percentage: values.percentage, endDate } });
        toast({ title: "تغییرات با موفقیت ذخیره شد."});
    };

    function onLoanSubmit(values: z.infer<typeof loanFormSchema>) {
        takeLoan(values.amount, values.duration);
        loanForm.reset();
    }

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
        toast({ title: "کپی شد!", description: `کد ${code} با موفقیت کپی شد.` });
    }

    const isModifierActive = isClient && modifier && modifier.type !== 'none' && modifier.endDate && new Date(modifier.endDate) > new Date();

    return (
        <AppLayout>
            <main className="flex-1 space-y-6 p-4 md:p-8">
                 <div className="flex flex-col items-center justify-center text-center space-y-2">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <Landmark className="h-12 w-12 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">بانک ویژه</h2>
                    <p className="text-muted-foreground max-w-xl">
                        منابع خود را مدیریت کنید: کدهای پاداش را استفاده کرده، تشویق‌ها را فعال و ابرپروژه‌ها را به سرانجام برسانید.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
                    {/* Modifier Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-2">
                                <TrendingUp />
                                تشویق و تنبیه
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isModifierActive && (
                                <div className={cn("mb-4 p-3 rounded-md text-sm text-center", 
                                    modifier.type === 'incentive' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                                )}>
                                    حالت <strong>{modifier.type === 'incentive' ? 'تشویقی' : 'تنبیهی'}</strong> با <strong>{modifier.percentage}%</strong> تا {formatJalaliDate(modifier.endDate!)} فعال است.
                                </div>
                            )}
                             <Form {...modifierForm}>
                                <form onSubmit={modifierForm.handleSubmit(onModifierSubmit)} className="space-y-4">
                                    <FormField
                                        control={modifierForm.control}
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
                                                    <SelectItem value="incentive">تشویقی</SelectItem>
                                                    <SelectItem value="penalty">تنبیهی</SelectItem>
                                                </SelectContent>
                                                </Select>
                                            </FormItem>
                                        )}
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            control={modifierForm.control}
                                            name="percentage"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>درصد</FormLabel>
                                                    <FormControl><Input type="number" {...field} /></FormControl>
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={modifierForm.control}
                                            name="durationDays"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>مدت (روز)</FormLabel>
                                                    <FormControl><Input type="number" {...field} /></FormControl>
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <Button type="submit" className="w-full">اعمال تغییرات</Button>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>

                    {/* Reward Code Card */}
                     <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center justify-center gap-2">
                                <Gift />
                                کد پاداش
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div>
                                <Label htmlFor="redemptionCode">دریافت پاداش</Label>
                                 <form onSubmit={handleRedeemCode} className="flex gap-2 mt-2">
                                     <Input name="redemptionCode" placeholder="کد پاداش را وارد کنید" />
                                     <Button type="submit">ثبت</Button>
                                 </form>
                            </div>
                            
                            <div>
                                <h3 className="font-semibold mb-2 text-sm text-muted-foreground">کدهای موجود</h3>
                                <div className="space-y-2 max-h-40 overflow-y-auto">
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

                    {/* Super Projects Card */}
                    <Card className="border-amber-500 bg-amber-500/5">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-2 text-amber-800 dark:text-amber-300">
                                <Rocket className="h-6 w-6"/>
                                ابرپروژه‌ها
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {activeProjects.length > 0 ? (
                                activeProjects.map(project => (
                                    <div key={project.id} className="p-3 border rounded-lg bg-background/60 text-center space-y-2">
                                        <h4 className="font-bold text-lg">{project.title}</h4>
                                        <p className="text-sm text-muted-foreground">{project.description}</p>
                                        <div className="flex justify-around items-center text-sm">
                                            <p className="font-bold text-primary flex items-center justify-center gap-1">
                                                <Star className="h-4 w-4"/>
                                                {project.points.toLocaleString('en-US')}
                                            </p>
                                             <p className="font-semibold text-muted-foreground flex items-center justify-center gap-1">
                                                <CalendarX2 className="h-4 w-4"/>
                                                {formatJalaliDate(project.deadline)}
                                            </p>
                                        </div>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button className="w-full mt-2" variant="secondary">تکمیل پروژه</Button>
                                            </AlertDialogTrigger>
                                            <SuperProjectConfirmationDialog project={project} onConfirm={() => completeSuperProject(project.id)} />
                                        </AlertDialog>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center text-muted-foreground py-4">
                                    <p>تمام ابرپروژه‌ها تکمیل شده‌اند یا هیچ پروژه‌ای تعریف نشده است.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    {/* Loan Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-2">
                                <Banknote />
                                وام اضطراری
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isClient && activeLoan ? (
                                <div className="text-center space-y-3">
                                    <p className="text-muted-foreground">شما یک وام فعال دارید.</p>
                                    <div className="p-4 rounded-lg bg-destructive/10">
                                        <p className="text-sm text-destructive">مبلغ بازپرداخت</p>
                                        <p className="text-3xl font-bold text-destructive">{activeLoan.repaymentAmount.toLocaleString('en-US')}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <p>جریمه دیرکرد: <strong className="block">{activeLoan.penaltyAmount.toLocaleString('en-US')}</strong></p>
                                        <p>سررسید: <strong className="block">{formatJalaliDate(activeLoan.dueDate)}</strong></p>
                                    </div>
                                    <Button onClick={repayLoan} className="w-full" disabled={data.points < activeLoan.repaymentAmount}>
                                        <CheckCircle className="ms-2 h-4 w-4" />
                                        بازپرداخت وام
                                    </Button>
                                </div>
                            ) : (
                                <Form {...loanForm}>
                                    <form onSubmit={loanForm.handleSubmit(onLoanSubmit)} className="space-y-4">
                                        <p className="text-xs text-muted-foreground text-center">مبلغ بازپرداخت دو برابر و جریمه دیرکرد چهار برابر مبلغ وام خواهد بود.</p>
                                        <FormField
                                            control={loanForm.control}
                                            name="amount"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>مبلغ وام (امتیاز)</FormLabel>
                                                    <FormControl><Input type="number" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={loanForm.control}
                                            name="duration"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>مدت بازپرداخت (روز)</FormLabel>
                                                    <FormControl><Input type="number" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <Button type="submit" className="w-full">
                                            <HandCoins className="ms-2 h-4 w-4" />
                                            درخواست وام
                                        </Button>
                                    </form>
                                </Form>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </AppLayout>
    );
}
