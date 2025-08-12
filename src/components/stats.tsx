
"use client";

import { useVictoryLog } from "@/hooks/use-victory-log";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, CalendarDays, Calendar, Activity } from "lucide-react";
import { useMemo, useState, useEffect, memo } from "react";
import { Skeleton } from "./ui/skeleton";

function StatsComponent() {
    const { data, loading } = useVictoryLog();
    const [today, setToday] = useState<Date | null>(null);

    useEffect(() => {
        setToday(new Date());
    }, []);

    const statsData = useMemo(() => {
        if (loading || !today || !data.pointHistory) return { weekly: 0, monthly: 0 };

        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - ((today.getDay() + 1) % 7));
        startOfWeek.setHours(0, 0, 0, 0);

        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        startOfMonth.setHours(0, 0, 0, 0);
        
        const weeklyPoints = data.pointHistory.reduce((total, entry) => {
            const entryDate = new Date(entry.date);
            if (entryDate >= startOfWeek) {
                return total + entry.change;
            }
            return total;
        }, 0);

        const monthlyPoints = data.pointHistory.reduce((total, entry) => {
            const entryDate = new Date(entry.date);
            if (entryDate >= startOfMonth) {
                return total + entry.change;
            }
            return total;
        }, 0);
        
        return {
            weekly: weeklyPoints,
            monthly: monthlyPoints,
        };

    }, [data.pointHistory, loading, today]);
    
    
    if (loading || !today) {
        return (
             <div className="grid gap-4 md:grid-cols-2">
                <Card><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
                <Card><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
             </div>
        )
    }

    return (
        <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-center">امتیاز خالص</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2 divide-x divide-border">
                <div className="text-center px-2">
                    <p className="text-xs text-muted-foreground mb-1">این هفته</p>
                    <div className="text-2xl font-bold">{statsData.weekly.toLocaleString('en-US')}</div>
                </div>
                <div className="text-center px-2">
                    <p className="text-xs text-muted-foreground mb-1">این ماه</p>
                    <div className="text-2xl font-bold">{statsData.monthly.toLocaleString('en-US')}</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">شمارش معکوس</CardTitle>
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                 {data.settings.countdown ? (
                    <>
                    <div className="text-2xl font-bold">{Math.max(0, Math.ceil((new Date(data.settings.countdown.date).getTime() - new Date().getTime()) / (1000 * 3600 * 24)))} روز</div>
                    <p className="text-xs text-muted-foreground truncate">{data.settings.countdown.title}</p>
                    </>
                ) : (
                    <>
                    <div className="text-2xl font-bold">-</div>
                    <p className="text-xs text-muted-foreground">هدفی تنظیم نشده</p>
                    </>
                )}
              </CardContent>
            </Card>
          </div>
    )
}

export const Stats = memo(StatsComponent);
