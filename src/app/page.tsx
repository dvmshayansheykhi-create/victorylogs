

"use client";

import { useState, useEffect } from 'react';
import { useVictoryLog } from '@/hooks/use-victory-log';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AddTaskDialog } from '@/components/add-task-dialog';
import { JalaliCalendar } from '@/components/jalali-calendar';
import { Stats } from '@/components/stats';
import AppLayout from '@/components/app-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { MILITARY_RANKS } from '@/lib/constants';
import { Progress } from '@/components/ui/progress';
import Image from 'next/image';
import { TaskView } from '@/components/task-view';
import { Star, Coins, CheckCircle, Clock } from 'lucide-react';
import { MotivationalQuote } from '@/components/motivational-quote';


export default function Dashboard() {
  const { data, loading } = useVictoryLog();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isAddTaskDialogOpen, setAddTaskDialogOpen] = useState(false);

  useEffect(() => {
    setSelectedDate(new Date());
  }, []);

  const currentRankIndex = MILITARY_RANKS.findLastIndex(rank => data.maxPoints >= rank.threshold);
  const currentRank = MILITARY_RANKS[currentRankIndex] || MILITARY_RANKS[0];
  const nextRank = MILITARY_RANKS[currentRankIndex + 1];
  
  const pointsForNextRank = nextRank ? nextRank.threshold - (currentRank?.threshold || 0) : 0;
  const pointsIntoCurrentRank = data.maxPoints - (currentRank?.threshold || 0);
  const progressPercentage = nextRank ? (pointsIntoCurrentRank / pointsForNextRank) * 100 : 100;

  const rankImage = data.settings.rankImages[currentRank.name] || currentRank.image;

  const totalCompletedTasks = data.tasks.filter(t => t.isCompleted).length;
  const totalCompletedTimeInMinutes = data.tasks.filter(t => t.isCompleted).reduce((acc, task) => acc + (task.estimatedTime || 0), 0);
  const totalCompletedTimeInHours = (totalCompletedTimeInMinutes / 60).toFixed(1);

  if (!selectedDate) {
    return (
        <AppLayout>
            <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                 <Skeleton className="h-10 w-48 mb-4" />
                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                     <Skeleton className="h-40 lg:col-span-1" />
                     <div className="lg:col-span-2 grid gap-4 md:grid-cols-2">
                        <Skeleton className="h-24" />
                        <Skeleton className="h-24" />
                     </div>
                 </div>
                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <Skeleton className="h-96 col-span-4 lg:col-span-3" />
                    <Skeleton className="h-96 col-span-4" />
                 </div>
            </main>
        </AppLayout>
    )
  }

  return (
    <AppLayout>
      <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-center">فرماندهی کل</h2>
        </div>

        <MotivationalQuote />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="lg:col-span-1">
                <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
                     <div className="flex flex-col text-center">
                        <div className="relative h-24 w-20 flex-shrink-0 mx-auto">
                          {loading ? (
                            <Skeleton className="h-full w-full rounded-md" />
                          ) : (
                            <Image 
                              src={rankImage} 
                              alt={currentRank.name}
                              fill
                              sizes="80px"
                              priority
                              className="rounded-md object-cover"
                            />
                          )}
                        </div>
                        <CardTitle className="text-lg mt-2">{currentRank.name}</CardTitle>
                    </div>
                     <div className="flex-grow grid grid-cols-2 gap-x-4 gap-y-2">
                        <div className="flex flex-col items-center justify-center">
                             <div className="flex items-center gap-1 text-primary">
                                <Star className="h-5 w-5"/>
                                <span className="text-xs font-semibold">امتیاز</span>
                            </div>
                            <span className="text-lg font-bold">{data.points.toLocaleString('en-US')}</span>
                        </div>
                        <div className="flex flex-col items-center justify-center">
                             <div className="flex items-center gap-1 text-amber-500">
                                <Coins className="h-5 w-5"/>
                                <span className="text-xs font-semibold">سکه</span>
                            </div>
                            <span className="text-lg font-bold">{data.coins.toLocaleString('en-US')}</span>
                        </div>
                        <div className="flex flex-col items-center justify-center">
                             <div className="flex items-center gap-1 text-green-500">
                                <CheckCircle className="h-5 w-5"/>
                                <span className="text-xs font-semibold">ماموریت</span>
                            </div>
                            <span className="text-lg font-bold">{totalCompletedTasks}</span>
                        </div>
                        <div className="flex flex-col items-center justify-center">
                             <div className="flex items-center gap-1 text-blue-500">
                                <Clock className="h-5 w-5"/>
                                <span className="text-xs font-semibold">ساعت</span>
                            </div>
                            <span className="text-lg font-bold">{totalCompletedTimeInHours}</span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {nextRank ? (
                    <div>
                      <Progress value={progressPercentage} className="h-2 my-2" />
                      <p className='text-xs text-muted-foreground mt-1 text-center'>
                        {nextRank.threshold - data.maxPoints > 0 ? (nextRank.threshold - data.maxPoints).toLocaleString('en-US') : 0} امتیاز تا {nextRank.name}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-center">شما به بالاترین درجه رسیده‌اید!</p>
                  )}
                </CardContent>
            </Card>
            <div className="lg:col-span-2">
                <Stats />
            </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4 lg:col-span-3">
            <CardHeader>
              <CardTitle>تقویم ماموریت</CardTitle>
            </CardHeader>
            <CardContent className="ps-2">
              <JalaliCalendar
                selected={selectedDate}
                onSelect={setSelectedDate}
                tasks={data?.tasks || []}
              />
            </CardContent>
          </Card>
          <div className="col-span-4">
             <TaskView 
                selectedDate={selectedDate} 
                tasks={data.tasks} 
                loading={loading}
                onAddTask={() => setAddTaskDialogOpen(true)}
             />
          </div>
        </div>
        <AddTaskDialog
          isOpen={isAddTaskDialogOpen}
          setIsOpen={setAddTaskDialogOpen}
          defaultDate={selectedDate}
        />
      </main>
    </AppLayout>
  );
}
