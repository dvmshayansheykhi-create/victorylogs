
"use client";

import AppLayout from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { ShieldAlert, AlertTriangle, CheckCircle, Receipt, History, SendToBack } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { toJalaali, JALALI_MONTH_NAMES, GREGORIAN_WEEKDAY_NAMES_PERSIAN } from "@/lib/jalali";
import { Task } from "@/lib/types";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const formatJalaliDate = (date: Date): string => {
    const { jy, jm, jd } = toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const dayOfWeek = GREGORIAN_WEEKDAY_NAMES_PERSIAN[date.getUTCDay()];
    return `${dayOfWeek}, ${jd.toLocaleString('en-US')} ${JALALI_MONTH_NAMES[jm - 1]} ${jy.toLocaleString('en-US')}`;
};


export default function SmartPolicePage() {
    const { getOverdueTasksSummary, applyManualPenalty, postponeTaskToTomorrow } = useVictoryLog();
    const { toast } = useToast();
    const [isClient, setIsClient] = useState(false);
    const [manualPenalty, setManualPenalty] = useState<number | string>("");

    useEffect(() => {
        setIsClient(true);
    }, []);

    const { overdueTasksByDate, totalPenalty } = useMemo(() => {
        if (!isClient) return { overdueTasksByDate: new Map(), totalPenalty: 0 };
        return getOverdueTasksSummary();
    }, [isClient, getOverdueTasksSummary]);

    const handleApplyPenalty = () => {
        const penaltyAmount = Number(manualPenalty);
        if (penaltyAmount > 0) {
            applyManualPenalty(penaltyAmount);
            toast({ title: "جریمه اعمال شد", description: `${penaltyAmount.toLocaleString('en-US')} امتیاز از شما کسر گردید.`});
            setManualPenalty("");
        } else {
            toast({ title: "مقدار نامعتبر", description: "لطفاً مقدار جریمه معتبری وارد کنید.", variant: "destructive" });
        }
    };
    
    const handleQuickPenalty = () => {
        applyManualPenalty(1500);
        toast({ title: "جریمه سریع اعمال شد", description: "۱,۵۰۰ امتیاز از شما کسر گردید."});
    }

    return (
        <AppLayout>
            <main className="flex-1 space-y-6 p-4 md:p-8">
                <div className="flex flex-col items-center justify-center text-center space-y-2">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <ShieldAlert className="h-12 w-12 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">پلیس هوشمند</h2>
                    <p className="text-muted-foreground max-w-xl">
                        گزارش ماموریت‌های معوق را مشاهده کرده و جریمه‌ها را به صورت دستی مدیریت کنید.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Overdue Tasks List */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <History className="h-6 w-6" />
                                لیست ماموریت‌های معوق
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isClient && overdueTasksByDate.size > 0 ? (
                                Array.from(overdueTasksByDate.entries()).map(([dateStr, tasks]) => (
                                    <div key={dateStr}>
                                        <h3 className="font-semibold text-lg text-primary mb-2 border-b pb-1">
                                            {formatJalaliDate(new Date(dateStr))}
                                        </h3>
                                        <div className="space-y-2">
                                            {(tasks as Task[]).map(task => (
                                                <div key={task.id} className="flex items-center p-2 bg-muted/50 rounded-md gap-2">
                                                    <div className="flex-grow">
                                                        <span className="font-medium">{task.title}</span>
                                                        <span className="text-sm text-muted-foreground font-semibold block">
                                                            {task.originalPoints?.toLocaleString('en-US')} امتیاز
                                                        </span>
                                                    </div>
                                                    <Button variant="outline" size="sm" onClick={() => postponeTaskToTomorrow(task.id)}>
                                                        <SendToBack className="h-4 w-4 me-2" />
                                                        انتقال به فردا
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-16 text-muted-foreground">
                                    <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
                                    <p className="mt-4">هیچ ماموریت معوقی برای گزارش وجود ندارد. آفرین!</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Penalty Section */}
                    <Card className="sticky top-4">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <AlertTriangle className="h-6 w-6 text-destructive" />
                                اعمال جریمه
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                             <div className="text-center p-4 bg-destructive/10 rounded-lg">
                                 <p className="text-sm text-destructive">کل جریمه پیشنهادی</p>
                                 <p className="text-4xl font-bold text-destructive">
                                     {isClient ? totalPenalty.toLocaleString('en-US') : "..."}
                                 </p>
                                 <p className="text-xs text-destructive/80">امتیاز</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="manual-penalty">مقدار جریمه دستی</Label>
                                <div className="flex gap-2">
                                    <Input 
                                        id="manual-penalty" 
                                        type="number"
                                        value={manualPenalty}
                                        onChange={(e) => setManualPenalty(e.target.value)}
                                        placeholder="مقدار دلخواه"
                                    />
                                    <Button onClick={handleApplyPenalty} disabled={!manualPenalty}>اعمال</Button>
                                </div>
                            </div>
                             <div>
                                <Button variant="destructive" className="w-full" onClick={handleQuickPenalty}>
                                    جریمه سریع (۱,۵۰۰ امتیاز)
                                </Button>
                             </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </AppLayout>
    );
}
