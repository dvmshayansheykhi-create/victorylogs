
"use client";

import AppLayout from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { TASK_CATEGORIES, TIMES_OF_DAY } from "@/lib/constants";
import { PlusCircle, Trash2, Repeat, Forward, History, RotateCcw } from "lucide-react";
import type { TimeOfDay, Routine } from "@/lib/types";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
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
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const routineSchema = z.object({
  title: z.string().min(3, 'عنوان حداقل باید ۳ کاراکتر باشد.'),
  category: z.string({ required_error: 'لطفا یک دسته بندی انتخاب کنید.' }),
  timeOfDay: z.enum(TIMES_OF_DAY, { required_error: 'لطفا یک زمان از روز انتخاب کنید.' }),
  points: z.coerce.number().min(1, 'امتیاز باید حداقل ۱ باشد.'),
  estimatedTime: z.coerce.number().min(0, 'زمان تخمینی نامعتبر است.').optional(),
});

type RoutineFormValues = z.infer<typeof routineSchema>;

export default function RoutinesPage() {
    const { data, addRoutine, deleteRoutine, addSelectedRoutinesToTomorrow, restoreRoutines } = useVictoryLog();
    const { routines } = data;
    const { toast } = useToast();
    const [selectedRoutines, setSelectedRoutines] = useState<Record<string, boolean>>({});
    const [selectedCategory, setSelectedCategory] = useState<string>('all');


    const form = useForm<RoutineFormValues>({
        resolver: zodResolver(routineSchema),
        defaultValues: {
            title: '',
            points: 10,
            estimatedTime: 0,
        },
    });

    const allCategories = useMemo(() => {
        const categories = new Set(routines.map(r => r.category));
        return ['all', ...Array.from(categories)];
    }, [routines]);

    const filteredAndGroupedRoutines = useMemo(() => {
        const filteredRoutines = selectedCategory === 'all'
            ? routines
            : routines.filter(r => r.category === selectedCategory);
        
        const grouped: Record<string, Routine[]> = {};
        filteredRoutines.forEach(routine => {
            if (!grouped[routine.category]) {
                grouped[routine.category] = [];
            }
            grouped[routine.category].push(routine);
        });

        for (const category in grouped) {
            grouped[category].sort((a, b) => b.points - a.points);
        }

        return Object.entries(grouped);
    }, [routines, selectedCategory]);

    const handleAddRoutine = (values: RoutineFormValues) => {
        addRoutine(values);
        form.reset({ title: '', points: 10, estimatedTime: 0 });
    };

    const handleToggleSelection = (routineId: string) => {
        setSelectedRoutines(prev => ({
            ...prev,
            [routineId]: !prev[routineId]
        }));
    };

    const handleAddToTomorrow = () => {
        const idsToAdd = Object.keys(selectedRoutines).filter(id => selectedRoutines[id]);
        if (idsToAdd.length === 0) {
            toast({ title: "هیچ روتینی انتخاب نشده است", variant: "destructive" });
            return;
        }
        addSelectedRoutinesToTomorrow(idsToAdd);
        setSelectedRoutines({}); // Clear selection after adding
    };

    const selectedCount = Object.values(selectedRoutines).filter(Boolean).length;

    return (
        <AppLayout>
            <main className="flex-1 space-y-6 p-4 md:p-8">
                <div className="flex flex-col items-center justify-center text-center space-y-2">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <Repeat className="h-12 w-12 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">مدیریت روتین‌ها</h2>
                    <p className="text-muted-foreground max-w-xl">
                        الگوهای وظایف تکراری خود را بسازید و با یک کلیک به ماموریت‌های فردا اضافه کنید.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Add/Edit Routine Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle>ایجاد روتین جدید</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(handleAddRoutine)} className="space-y-4">
                                    <FormField
                                        control={form.control}
                                        name="title"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>عنوان</FormLabel>
                                                <FormControl><Input placeholder="مثلا: مطالعه شبانه" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="category"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>دسته بندی</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl><SelectTrigger><SelectValue placeholder="انتخاب" /></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            {TASK_CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="timeOfDay"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>زمان روز</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl><SelectTrigger><SelectValue placeholder="انتخاب" /></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            {TIMES_OF_DAY.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="points"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>امتیاز</FormLabel>
                                                    <FormControl><Input type="number" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="estimatedTime"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>زمان (دقیقه)</FormLabel>
                                                    <FormControl><Input type="number" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <Button type="submit" className="w-full"><PlusCircle className="ms-2 h-4 w-4" /> افزودن روتین</Button>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>

                    {/* Routines List Card */}
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <CardTitle>لیست روتین‌ها</CardTitle>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="outline" size="sm"><RotateCcw className="ms-2 h-4 w-4" /> بازگردانی پیش‌فرض</Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>بازیابی روتین‌های پیش‌فرض</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                آیا مطمئن هستید؟ این کار روتین‌های پیش‌فرض را به لیست شما اضافه می‌کند. روتین‌های فعلی شما حذف نخواهند شد.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>لغو</AlertDialogCancel>
                                            <AlertDialogAction onClick={restoreRoutines}>بله، بازیابی کن</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                            <CardDescription>
                                روتین‌های مورد نظر را انتخاب کرده و به ماموریت‌های فردا اضافه کنید.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                             <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full mb-4">
                                <TabsList className="grid w-full grid-cols-4">
                                    {allCategories.slice(0, 4).map(cat => (
                                        <TabsTrigger key={cat} value={cat}>{cat === 'all' ? 'همه' : cat}</TabsTrigger>
                                    ))}
                                </TabsList>
                            </Tabs>

                            <div className="space-y-4 mb-4 max-h-[26rem] overflow-y-auto p-1">
                                {filteredAndGroupedRoutines.length > 0 ? (
                                    filteredAndGroupedRoutines.map(([category, routinesInCategory]) => (
                                        <div key={category}>
                                            <h3 className="font-semibold text-lg text-primary mb-2 border-b pb-1">
                                                {category}
                                            </h3>
                                            <div className="space-y-2">
                                                {routinesInCategory.map(routine => (
                                                    <div key={routine.id} className="flex items-center p-3 border rounded-lg bg-muted/50 gap-4">
                                                        <Checkbox
                                                            id={`routine-${routine.id}`}
                                                            checked={!!selectedRoutines[routine.id]}
                                                            onCheckedChange={() => handleToggleSelection(routine.id)}
                                                            className="h-5 w-5"
                                                        />
                                                        <label htmlFor={`routine-${routine.id}`} className="flex-1 cursor-pointer">
                                                            <p className="font-semibold">{routine.title}</p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {routine.points.toLocaleString('en-US')} امتیاز
                                                            </p>
                                                        </label>
                                                        <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => deleteRoutine(routine.id)}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-center text-muted-foreground py-8">هیچ روتینی در این دسته‌بندی وجود ندارد.</p>
                                )}
                            </div>
                            <Button className="w-full" onClick={handleAddToTomorrow} disabled={selectedCount === 0}>
                                <Forward className="ms-2 h-4 w-4" />
                                افزودن {selectedCount > 0 ? `(${selectedCount.toLocaleString('en-US')})` : ''} روتین به فردا
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </AppLayout>
    );
}
