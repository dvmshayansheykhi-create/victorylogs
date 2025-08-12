
"use client";

import AppLayout from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { cn } from "@/lib/utils";
import { CheckCircle, ShieldCheck, XCircle, Flag, Calendar, Award, AlertTriangle, Play, Trash2 } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm, Controller } from 'react-hook-form';
import { Label } from "@/components/ui/label";
import { toJalaali, JALALI_MONTH_NAMES } from "@/lib/jalali";


const formatJalaliDate = (date: Date): string => {
    const { jy, jm, jd } = toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const monthName = JALALI_MONTH_NAMES[jm - 1];
    return `${jd.toLocaleString('en-US')} ${monthName} ${jy.toLocaleString('en-US')}`;
};

export default function ConsistencyPage() {
    const { data, startNewHabitChallenge, logHabitChallenge, clearHabitChallenge } = useVictoryLog();
    const { habitChallenge } = data;
    const [isClient, setIsClient] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: {
            title: "",
            duration: 10,
            dailyBasePoints: 100
        }
    });

    useEffect(() => {
        setIsClient(true);
    }, []);

    const onStartChallenge = (values: { title: string, duration: number, dailyBasePoints: number }) => {
        startNewHabitChallenge(values.title, values.duration, values.dailyBasePoints);
    };

    const challengeStats = useMemo(() => {
        if (!isClient || !habitChallenge) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const startDate = new Date(habitChallenge.startDate);
        startDate.setHours(0, 0, 0, 0);

        const currentDay = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        
        if (currentDay > habitChallenge.duration || currentDay <= 0) {
            return { isChallengeOver: true, currentDay: habitChallenge.duration, progress: [], dailyPoints: 0, penalty: 0, canLogToday: false };
        }

        const lastLogDate = habitChallenge.log.length > 0 ? new Date(habitChallenge.log[habitChallenge.log.length - 1].date) : null;
        if(lastLogDate) lastLogDate.setHours(0,0,0,0);
        
        const canLogToday = !lastLogDate || lastLogDate.getTime() < today.getTime();
        
        const dailyPoints = currentDay * habitChallenge.dailyBasePoints;
        const penalty = (habitChallenge.duration * (habitChallenge.duration + 1) / 2) * habitChallenge.dailyBasePoints;

        let progress = [];
        for (let i = 1; i <= habitChallenge.duration; i++) {
            const logEntry = habitChallenge.log.find(l => l.day === i);
            progress.push({ day: i, status: logEntry ? 'success' : 'pending' });
        }

        return { isChallengeOver: false, currentDay, progress, dailyPoints, penalty, canLogToday };

    }, [isClient, habitChallenge]);

    if (!isClient) {
        return (
            <AppLayout>
                <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                    <Skeleton className="h-10 w-1/3" />
                    <Skeleton className="h-96 w-full max-w-2xl mx-auto" />
                </main>
            </AppLayout>
        );
    }
    
    if (!habitChallenge) {
        return (
            <AppLayout>
                 <main className="flex-1 space-y-4 p-4 md:p-8 pt-6 flex items-center justify-center">
                    <Card className="max-w-md w-full">
                        <CardHeader className="text-center">
                            <ShieldCheck className="mx-auto h-12 w-12 text-primary" />
                            <CardTitle>شروع چالش جدید</CardTitle>
                            <CardDescription>یک چالش برای ایجاد عادت جدید یا ترک عادت قدیمی تعریف کنید.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <form onSubmit={handleSubmit(onStartChallenge)} className="space-y-4">
                                <div className="space-y-1">
                                    <Label htmlFor="title">عنوان چالش</Label>
                                    <Input id="title" placeholder="مثلا: ترک کافئین" {...register("title", { required: true })} />
                                    {errors.title && <p className="text-xs text-destructive">عنوان الزامی است.</p>}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <Label htmlFor="duration">مدت (روز)</Label>
                                        <Input id="duration" type="number" {...register("duration", { valueAsNumber: true, min: 1 })} />
                                    </div>
                                    <div className="space-y-1">
                                        <Label htmlFor="dailyBasePoints">امتیاز پایه روزانه</Label>
                                        <Input id="dailyBasePoints" type="number" {...register("dailyBasePoints", { valueAsNumber: true, min: 1 })} />
                                    </div>
                                </div>
                                <Button type="submit" className="w-full">
                                    <Play className="ms-2 h-4 w-4" />
                                    شروع چالش
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                 </main>
            </AppLayout>
        )
    }

    if (challengeStats?.isChallengeOver) {
         return (
            <AppLayout>
                 <main className="flex-1 space-y-4 p-4 md:p-8 pt-6 flex items-center justify-center">
                    <Card className="max-w-md w-full text-center">
                        <CardHeader>
                            <Flag className="mx-auto h-12 w-12 text-green-500" />
                            <CardTitle>چالش تکمیل شد!</CardTitle>
                            <CardDescription>شما با موفقیت چالش "{habitChallenge.title}" را به پایان رساندید. آفرین!</CardDescription>
                        </CardHeader>
                        <CardFooter>
                           <Button onClick={clearHabitChallenge} className="w-full">شروع چالش جدید</Button>
                        </CardFooter>
                    </Card>
                 </main>
            </AppLayout>
        );
    }


    return (
        <AppLayout>
            <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex items-center justify-between space-y-2">
                    <h2 className="text-3xl font-bold tracking-tight">{habitChallenge.title}</h2>
                     <Button variant="destructive" size="sm" onClick={clearHabitChallenge}>
                        <Trash2 className="ms-2 h-4 w-4" />
                        لغو چالش
                    </Button>
                </div>

                <Card className="max-w-2xl mx-auto">
                    <CardHeader className="text-center pb-2">
                         <div className="text-6xl font-bold my-4">
                             {challengeStats?.currentDay.toLocaleString('en-US')} / {habitChallenge.duration.toLocaleString('en-US')}
                         </div>
                        <p className="text-muted-foreground mb-6">روز</p>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center mb-8 border-t pt-6">
                            <div>
                                <p className="text-sm text-muted-foreground">امتیاز امروز</p>
                                <p className="text-2xl font-bold flex items-center justify-center gap-1 text-green-500">
                                    <Award className="h-6 w-6" />
                                    {challengeStats?.dailyPoints.toLocaleString('en-US')}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">شروع از</p>
                                <p className="text-xl font-bold flex items-center justify-center gap-1">
                                    <Calendar className="h-5 w-5" />
                                     {formatJalaliDate(new Date(habitChallenge.startDate))}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">جریمه لغزش</p>
                                <p className="text-2xl font-bold flex items-center justify-center gap-1 text-red-500">
                                     <AlertTriangle className="h-6 w-6" />
                                     {challengeStats?.penalty.toLocaleString('en-US')}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row justify-center gap-4 my-8">
                            <Button size="lg" className="bg-green-600 hover:bg-green-700" onClick={() => logHabitChallenge('success')} disabled={!challengeStats?.canLogToday}>
                                <CheckCircle className="ms-2" />
                                امروز موفق بودم
                            </Button>
                            <Button size="lg" variant="destructive" onClick={() => logHabitChallenge('slip')} disabled={!challengeStats?.canLogToday}>
                                <XCircle className="ms-2" />
                                امروز لغزش داشتم
                            </Button>
                        </div>
                         {!challengeStats?.canLogToday && (
                            <p className="text-sm text-green-600 dark:text-green-400 text-center">وضعیت امروز شما ثبت شده است.</p>
                        )}
                    </CardContent>
                </Card>

                 <Card className="max-w-2xl mx-auto mt-8">
                    <CardHeader>
                        <CardTitle>نقشه راه چالش</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <div className="grid grid-cols-10 gap-2">
                           {challengeStats?.progress.map((dayInfo) => (
                               <div
                                   key={dayInfo.day}
                                   className={cn(
                                       "w-full aspect-square rounded flex items-center justify-center font-bold text-lg",
                                       dayInfo.status === 'success' ? 'bg-green-500 text-white' : 'bg-muted',
                                       dayInfo.day === challengeStats.currentDay && dayInfo.status === 'pending' && 'ring-2 ring-primary ring-offset-2 bg-primary/20'
                                   )}
                                   title={`روز ${dayInfo.day}`}
                               >
                                   {dayInfo.day.toLocaleString('en-US')}
                               </div>
                           ))}
                       </div>
                    </CardContent>
                </Card>
            </main>
        </AppLayout>
    );
}
