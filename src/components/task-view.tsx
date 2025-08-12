

"use client";

import { useMemo } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Plus, Star, Target, Clock, Sun, Moon, Sparkles, Cloudy, FlaskConical, BookOpen, ClipboardCheck } from "lucide-react";
import { TaskList } from "@/components/task-list";
import { Skeleton } from "./ui/skeleton";
import { Task, TimeOfDay } from "@/lib/types";
import { TIMES_OF_DAY } from "@/lib/constants";
import { toJalaali, JALALI_MONTH_NAMES, GREGORIAN_WEEKDAY_NAMES_PERSIAN } from "@/lib/jalali";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import { cn } from "@/lib/utils";

interface TaskViewProps {
    selectedDate: Date;
    tasks: Task[];
    loading: boolean;
    onAddTask: () => void;
}

const formatTime = (totalMinutes: number): string => {
    if (!totalMinutes || totalMinutes === 0) return "0";
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    let result = "";
    if (hours > 0) {
        result += `${hours.toLocaleString('en-US')} ساعت`;
    }
    if (minutes > 0) {
        if (hours > 0) {
            result += " و ";
        }
        result += `${minutes.toLocaleString('en-US')} دقیقه`;
    }
    return result;
};

const TIME_OF_DAY_ICONS = {
    'صبح': Sun,
    'ظهر': Sparkles,
    'عصر': Cloudy,
    'شب': Moon,
};

const TIME_OF_DAY_COLORS = {
    'صبح': 'text-yellow-500',
    'ظهر': 'text-amber-500',
    'عصر': 'text-sky-500',
    'شب': 'text-indigo-500',
};


export function TaskView({ selectedDate, tasks, loading, onAddTask }: TaskViewProps) {
    const tasksForSelectedDay = useMemo(() => {
        return tasks.filter(
            (task) => new Date(task.dueDate).toDateString() === selectedDate.toDateString()
        );
    }, [tasks, selectedDate]);

    const reviewTasks = useMemo(() => {
        return tasksForSelectedDay.filter(task => task.isReview);
    }, [tasksForSelectedDay]);

    const examStudyTasks = useMemo(() => {
        return tasksForSelectedDay.filter(task => task.isExamStudy);
    }, [tasksForSelectedDay]);

    const examReviewTasks = useMemo(() => {
        return tasksForSelectedDay.filter(task => task.isExamReview);
    }, [tasksForSelectedDay]);

    const groupedTasks = useMemo(() => {
        const groups: Record<TimeOfDay, Task[]> = {
            'صبح': [],
            'ظهر': [],
            'عصر': [],
            'شب': [],
        };
        tasksForSelectedDay.forEach(task => {
            if (task.timeOfDay && groups[task.timeOfDay] && !task.isReview && !task.isExamReview && !task.isExamStudy && !task.isPostponed) {
                groups[task.timeOfDay].push(task);
            }
        });
        return groups;
    }, [tasksForSelectedDay]);

    const postponedTasks = useMemo(() => {
        return tasksForSelectedDay.filter(task => task.isPostponed);
    }, [tasksForSelectedDay]);

    const dailyPoints = useMemo(() => {
        return tasksForSelectedDay.reduce((acc, task) => {
            if (task.isCompleted) {
                acc += task.points;
            }
            return acc;
        }, 0);
    }, [tasksForSelectedDay]);
    
    const totalEstimatedTime = useMemo(() => {
        return tasksForSelectedDay.reduce((acc, task) => {
            return acc + (task.estimatedTime || 0);
        }, 0);
    }, [tasksForSelectedDay]);

    const {jy, jm, jd} = toJalaali(selectedDate.getFullYear(), selectedDate.getMonth() + 1, selectedDate.getDate());
    const dayOfWeek = GREGORIAN_WEEKDAY_NAMES_PERSIAN[selectedDate.getUTCDay()];
    const cardTitle = `ماموریت روز`;
    const cardDescription = `${dayOfWeek}, ${jd.toLocaleString('en-US')} ${JALALI_MONTH_NAMES[jm - 1]} ${jy.toLocaleString('en-US')}`;

    if (loading) {
        return (
            <Card className="h-full flex flex-col">
                <CardHeader>
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <div className="flex justify-between items-start mb-4 gap-2">
                    <div>
                        <CardTitle className="text-center">{cardTitle}</CardTitle>
                        <CardDescription className="text-center">{cardDescription}</CardDescription>
                    </div>
                    <div className="flex items-start gap-2">
                        <div className="flex flex-col gap-2">
                            <Button size="sm" variant="outline" className="bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-500/50 w-auto h-8 px-3 gap-2">
                                <Clock className="w-4 h-4"/>
                                <span className="font-semibold text-xs">{formatTime(totalEstimatedTime)}</span>
                            </Button>
                            <Button size="sm" variant="outline" className="bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/50 w-auto h-8 px-3 gap-2">
                                <Star className="w-4 h-4"/>
                                <span className="font-bold text-sm">{dailyPoints.toLocaleString('en-US')}</span>
                            </Button>
                        </div>
                        <Button size="icon" className="h-10 w-10 flex-shrink-0" onClick={onAddTask}>
                            <Plus className="h-5 w-5"/>
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col overflow-y-auto">
                {tasksForSelectedDay.length > 0 ? (
                    <Accordion type="multiple" defaultValue={[...TIMES_OF_DAY, 'مرور', 'تعویق', 'مطالعه جدید', 'مرور آزمون']} className="w-full">
                        {examStudyTasks.length > 0 && (
                            <AccordionItem value="مطالعه جدید">
                                <AccordionTrigger className="text-lg font-semibold">
                                    <div className="flex items-center gap-2">
                                        <BookOpen className="h-5 w-5 text-blue-500" />
                                        مطالعه جدید
                                        <span className="text-xs font-normal bg-muted text-muted-foreground rounded-full px-2 py-0.5">
                                            {examStudyTasks.length.toLocaleString('en-US')}
                                        </span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <TaskList tasks={examStudyTasks} />
                                </AccordionContent>
                            </AccordionItem>
                        )}
                        {examReviewTasks.length > 0 && (
                            <AccordionItem value="مرور آزمون">
                                <AccordionTrigger className="text-lg font-semibold">
                                    <div className="flex items-center gap-2">
                                        <ClipboardCheck className="h-5 w-5 text-green-500" />
                                        مرور آزمون
                                        <span className="text-xs font-normal bg-muted text-muted-foreground rounded-full px-2 py-0.5">
                                            {examReviewTasks.length.toLocaleString('en-US')}
                                        </span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <TaskList tasks={examReviewTasks} />
                                </AccordionContent>
                            </AccordionItem>
                        )}
                        {TIMES_OF_DAY.map(time => {
                            const tasksInGroup = groupedTasks[time];
                            const Icon = TIME_OF_DAY_ICONS[time];
                            if (tasksInGroup.length === 0) return null;

                            return (
                                <AccordionItem value={time} key={time}>
                                    <AccordionTrigger className="text-lg font-semibold">
                                        <div className="flex items-center gap-2">
                                            <Icon className={cn("h-5 w-5", TIME_OF_DAY_COLORS[time])} />
                                            {time}
                                            <span className="text-xs font-normal bg-muted text-muted-foreground rounded-full px-2 py-0.5">
                                                {tasksInGroup.length.toLocaleString('en-US')}
                                            </span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <TaskList tasks={tasksInGroup} />
                                    </AccordionContent>
                                </AccordionItem>
                            );
                        })}
                         {reviewTasks.length > 0 && (
                            <AccordionItem value="مرور">
                                <AccordionTrigger className="text-lg font-semibold">
                                    <div className="flex items-center gap-2">
                                        <FlaskConical className="h-5 w-5 text-purple-500" />
                                        مرور
                                        <span className="text-xs font-normal bg-muted text-muted-foreground rounded-full px-2 py-0.5">
                                            {reviewTasks.length.toLocaleString('en-US')}
                                        </span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <TaskList tasks={reviewTasks} />
                                </AccordionContent>
                            </AccordionItem>
                        )}
                        {postponedTasks.length > 0 && (
                            <AccordionItem value="تعویق">
                                <AccordionTrigger className="text-lg font-semibold">
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-5 w-5 text-orange-500" />
                                        تعویق
                                        <span className="text-xs font-normal bg-muted text-muted-foreground rounded-full px-2 py-0.5">
                                            {postponedTasks.length.toLocaleString('en-US')}
                                        </span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <TaskList tasks={postponedTasks} />
                                </AccordionContent>
                            </AccordionItem>
                        )}
                    </Accordion>
                ) : (
                    <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
                        <Target className="w-12 h-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold">منطقه پاکسازی شده!</h3>
                        <p className="text-sm text-muted-foreground">
                            هیچ ماموریتی برای این روز ثبت نشده است.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
