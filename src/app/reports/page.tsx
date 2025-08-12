
"use client";

import AppLayout from "@/components/app-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { useMemo, useState, useEffect } from "react";
import { CheckCircle2, AlertCircle, TrendingUp, TrendingDown, Percent, Target, Activity, LineChart as LineChartIcon, Clock, ListChecks } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis, ResponsiveContainer, Line, LineChart } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";


type ChartMetric = 'points' | 'tasks' | 'time';

const chartConfig = {
    value: {
        label: "مقدار",
    },
    points: {
        label: "امتیاز خالص",
        color: "hsl(var(--chart-1))",
    },
    tasks: {
        label: "ماموریت انجام‌شده",
        color: "hsl(var(--chart-2))",
    },
    time: {
        label: "زمان (دقیقه)",
        color: "hsl(var(--chart-3))",
    },
} satisfies ChartConfig;


export default function ReportsPage() {
    const { data, getTaskStats, getNetPointsInDateRange } = useVictoryLog();
    const { tasks, pointHistory } = data;
    const [selectedMetric, setSelectedMetric] = useState<ChartMetric>('points');
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const stats = useMemo(() => {
        if (!isClient) {
            // Return empty stats until client-side rendering
            const emptyStat = { completed: 0, penalized: 0, successRate: 0 };
            return {
                overall: emptyStat, weekly: emptyStat, monthly: emptyStat, yearly: emptyStat,
                byCategory: {}
            };
        }
        return getTaskStats();
    }, [getTaskStats, isClient]);

    const { overall, weekly, monthly, yearly, byCategory } = stats;

    const categoryChartData = useMemo(() => {
        if (!isClient) return [];
        return Object.entries(byCategory).map(([category, data]) => ({
            name: category,
            "انجام شده": data.completed,
            "جریمه شده": data.penalized,
        })).sort((a, b) => (b["انجام شده"] + b["جریمه شده"]) - (a["انجام شده"] + a["جریمه شده"]));
    }, [byCategory, isClient]);

    const dailyTrendChartData = useMemo(() => {
        if (!isClient) return [];
        
        const dataPoints = [];
        const today = new Date();
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            let value = 0;
            switch(selectedMetric) {
                case 'points':
                    value = getNetPointsInDateRange(date, date);
                    break;
                case 'tasks':
                    value = pointHistory.filter(e => e.reason === 'task_complete' && e.date === dateStr).length;
                    break;
                case 'time':
                    value = tasks
                        .filter(t => t.isCompleted && t.dueDate === dateStr)
                        .reduce((acc, task) => acc + (task.estimatedTime || 0), 0);
                    break;
            }
            
            dataPoints.push({
                name: date.toLocaleDateString('fa-IR-u-nu-latn', { month: 'short', day: 'numeric' }),
                value: value,
            });
        }
        return dataPoints;
    }, [getNetPointsInDateRange, selectedMetric, pointHistory, tasks, isClient]);


    const renderStatCard = (title: string, completed: number, penalized: number, successRate: number, period: string) => (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-lg text-center">{title}</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-around items-center text-center">
                <div className="flex flex-col items-center">
                    <CheckCircle2 className="h-8 w-8 text-green-500 mb-1" />
                    <p className="text-2xl font-bold">{completed.toLocaleString('en-US')}</p>
                    <p className="text-xs text-muted-foreground">انجام شده</p>
                </div>
                <div className="flex flex-col items-center">
                    <AlertCircle className="h-8 w-8 text-red-500 mb-1" />
                    <p className="text-2xl font-bold">{penalized.toLocaleString('en-US')}</p>
                    <p className="text-xs text-muted-foreground">جریمه شده</p>
                </div>
                <div className="flex flex-col items-center">
                    <Percent className="h-8 w-8 text-blue-500 mb-1" />
                    <p className="text-2xl font-bold">{successRate.toFixed(0)}%</p>
                    <p className="text-xs text-muted-foreground">موفقیت</p>
                </div>
            </CardContent>
        </Card>
    );

    const renderAnalysis = () => {
        const strength = Object.entries(byCategory)
            .filter(([_, data]) => data.completed > 0 || data.penalized > 0)
            .sort(([, a], [, b]) => b.successRate - a.successRate)[0];

        const weakness = Object.entries(byCategory)
            .filter(([_, data]) => data.completed > 0 || data.penalized > 0)
            .sort(([, a], [, b]) => a.successRate - b.successRate)[0];

        return (
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Activity /> تحلیل و پیشنهادها</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-center">
                    {strength && (
                         <div className="p-3 rounded-lg bg-green-500/10 text-green-700 dark:text-green-300">
                             <h4 className="font-semibold flex items-center justify-center gap-2"><TrendingUp /> نقطه قوت</h4>
                             <p className="text-sm">
                                 شما در دسته‌بندی «{strength[0]}» با {strength[1].successRate.toFixed(0)}% موفقیت، عملکرد فوق‌العاده‌ای دارید. به این روند ادامه دهید!
                             </p>
                         </div>
                    )}
                     {weakness && weakness[0] !== strength[0] && (
                        <div className="p-3 rounded-lg bg-red-500/10 text-red-700 dark:text-red-300">
                           <h4 className="font-semibold flex items-center justify-center gap-2"><TrendingDown /> فرصت بهبود</h4>
                           <p className="text-sm">
                                به نظر می‌رسد ماموریت‌های مربوط به «{weakness[0]}» چالش‌برانگیزتر هستند. شاید شکستن آن‌ها به وظایف کوچکتر یا تخصیص زمان بیشتر بتواند کمک‌کننده باشد.
                           </p>
                       </div>
                    )}
                    {overall.penalized > overall.completed && (
                        <p className="text-sm text-muted-foreground">تعداد ماموریت‌های جریمه‌شده شما بیشتر از ماموریت‌های انجام‌شده است. روی ایجاد یک برنامه واقع‌بینانه‌تر تمرکز کنید.</p>
                    )}
                     {overall.successRate > 80 && (
                         <p className="text-sm text-muted-foreground">تبریک! نرخ موفقیت کلی شما بسیار بالاست. برای چالش بیشتر، ماموریت‌های جدیدی را امتحان کنید.</p>
                    )}
                </CardContent>
            </Card>
        )
    }

    return (
        <AppLayout>
            <main className="flex-1 space-y-6 p-2 sm:p-4 md:p-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-bold tracking-tight">تحلیل عملکرد</h2>
                </div>
                {!isClient ? (
                    <div className="space-y-6">
                        <Skeleton className="h-40 w-full" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-24 w-full" />
                        </div>
                        <Skeleton className="h-96 w-full" />
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Skeleton className="h-96 w-full" />
                            <Skeleton className="h-96 w-full" />
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-6">
                            <Card className="bg-primary/5 border-primary">
                                <CardHeader className="pb-2">
                                    <CardTitle className="flex items-center gap-2 text-primary">
                                        <Target className="h-6 w-6" />
                                        آمار کلی عملکرد
                                    </CardTitle>
                                </CardHeader>
                            <CardContent className="flex flex-wrap justify-around items-center text-center gap-4">
                                    <div className="flex flex-col items-center p-2">
                                        <CheckCircle2 className="h-10 w-10 text-green-500 mb-2" />
                                        <p className="text-3xl font-bold">{overall.completed.toLocaleString('en-US')}</p>
                                        <p className="text-sm text-muted-foreground">کل ماموریت‌های انجام شده</p>
                                    </div>
                                    <div className="flex flex-col items-center p-2">
                                        <AlertCircle className="h-10 w-10 text-red-500 mb-2" />
                                        <p className="text-3xl font-bold">{overall.penalized.toLocaleString('en-US')}</p>
                                        <p className="text-sm text-muted-foreground">کل ماموریت‌های جریمه شده</p>
                                    </div>
                                    <div className="flex flex-col items-center p-2">
                                        <Percent className="h-10 w-10 text-blue-500 mb-2" />
                                        <p className="text-3xl font-bold">{overall.successRate.toFixed(0)}%</p>
                                        <p className="text-sm text-muted-foreground">درصد موفقیت کلی</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {renderStatCard("آمار این هفته", weekly.completed, weekly.penalized, weekly.successRate, "هفته")}
                            {renderStatCard("آمار این ماه", monthly.completed, monthly.penalized, monthly.successRate, "ماه")}
                            {renderStatCard("آمار امسال", yearly.completed, yearly.penalized, yearly.successRate, "سال")}
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <LineChartIcon className="h-6 w-6 text-primary" />
                                    روند عملکرد ۳۰ روز گذشته
                                </CardTitle>
                                <Tabs defaultValue="points" onValueChange={(value) => setSelectedMetric(value as ChartMetric)} className="w-full pt-2">
                                    <TabsList className="grid w-full grid-cols-3">
                                        <TabsTrigger value="points"><TrendingUp className="h-4 w-4 me-1" /> امتیاز</TabsTrigger>
                                        <TabsTrigger value="tasks"><ListChecks className="h-4 w-4 me-1" /> ماموریت</TabsTrigger>
                                        <TabsTrigger value="time"><Clock className="h-4 w-4 me-1" /> زمان</TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </CardHeader>
                            <CardContent>
                                <ChartContainer config={chartConfig} className="h-[250px] sm:h-[300px] w-full">
                                    <LineChart data={dailyTrendChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} />
                                        <YAxis />
                                        <Tooltip content={<ChartTooltipContent indicator="dot" />} />
                                        <Line
                                            dataKey="value"
                                            name={chartConfig[selectedMetric].label}
                                            type="monotone"
                                            stroke={chartConfig[selectedMetric].color}
                                            strokeWidth={2}
                                            dot={{
                                                fill: chartConfig[selectedMetric].color,
                                                r: 4,
                                                strokeWidth: 2,
                                                stroke: "hsl(var(--background))"
                                            }}
                                        />
                                    </LineChart>
                                </ChartContainer>
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>تفکیک بر اساس دسته‌بندی</CardTitle>
                                    <CardDescription className="text-center">عملکرد شما در دسته‌بندی‌های مختلف</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ChartContainer config={{}} className="h-[300px] w-full">
                                        <BarChart data={categoryChartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                            <XAxis type="number" />
                                            <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} yAxisId={0} tickMargin={8} />
                                            <Tooltip content={<ChartTooltipContent />} />
                                            <Legend />
                                            <Bar dataKey="انجام شده" name="انجام شده" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                                            <Bar dataKey="جریمه شده" name="جریمه شده" fill="hsl(var(--destructive))" radius={[0, 4, 4, 0]} />
                                        </BarChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>
                            {renderAnalysis()}
                        </div>
                    </>
                )}
            </main>
        </AppLayout>
    );
}
