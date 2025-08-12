
"use client";

import AppLayout from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clipboard, PlusCircle, Trash2 } from "lucide-react";
import type { ReviewInterval } from "@/lib/types";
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


const subjectSchema = z.object({
    name: z.string().min(1, "نام درس الزامی است."),
});

const examFormSchema = z.object({
    examName: z.string().min(3, "نام آزمون حداقل باید ۳ کاراکتر باشد."),
    subjectsPerDay: z.coerce.number().min(1, "تعداد دروس در روز باید حداقل ۱ باشد."),
    subjects: z.array(subjectSchema).min(1, "حداقل یک درس باید اضافه شود."),
    reviewInterval: z.enum(['1-3-7-16', '1-3-7-16-30', '1-3-7-16-30-60'], {
        required_error: "لطفاً یک سیستم مرور انتخاب کنید."
    }),
});

type ExamFormValues = z.infer<typeof examFormSchema>;

export default function ExamsPage() {
    const { addExam, deleteExam, data } = useVictoryLog();

    const form = useForm<ExamFormValues>({
        resolver: zodResolver(examFormSchema),
        defaultValues: {
            examName: "",
            subjectsPerDay: 3,
            subjects: [{ name: "" }],
            reviewInterval: '1-3-7-16-30',
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "subjects",
    });

    function onSubmit(values: ExamFormValues) {
        addExam(values.examName, values.subjects.map(s => s.name), values.subjectsPerDay, values.reviewInterval as ReviewInterval);
        form.reset();
    }

    return (
        <AppLayout>
            <main className="flex-1 space-y-6 p-4 md:p-8">
                <div className="flex flex-col items-center justify-center text-center space-y-2">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <Clipboard className="h-12 w-12 text-primary" />
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight">برنامه‌ریزی آزمون</h2>
                    <p className="text-muted-foreground max-w-xl">
                        آزمون جدید تعریف کرده، دروس و فصول را مشخص کنید و سیستم به طور خودکار برنامه مطالعه و مرور را ایجاد می‌کند.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    <Card className="md:col-span-2">
                        <CardHeader>
                            <CardTitle>ایجاد آزمون جدید</CardTitle>
                            <CardDescription>اطلاعات آزمون و دروس (یا فصول) مربوط به آن را وارد کنید.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name="examName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>نام آزمون</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="مثلاً: آزمون ورودی" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="subjectsPerDay"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>تعداد دروس مطالعه در روز</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div>
                                        <Label>لیست واحدهای مطالعاتی (دروس/فصول)</Label>
                                        <div className="space-y-2 mt-2">
                                            {fields.map((field, index) => (
                                                <div key={field.id} className="flex items-center gap-2 p-2 border rounded-lg bg-muted/50">
                                                    <FormField
                                                        control={form.control}
                                                        name={`subjects.${index}.name`}
                                                        render={({ field }) => (
                                                            <FormItem className="flex-1">
                                                                <FormControl><Input placeholder="مثلاً: آناتومی - گردن" {...field} /></FormControl>
                                                            </FormItem>
                                                        )}
                                                    />
                                                    <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="mt-2"
                                            onClick={() => append({ name: "" })}
                                        >
                                            <PlusCircle className="me-2 h-4 w-4" />
                                            افزودن واحد مطالعاتی
                                        </Button>
                                    </div>
                                    
                                    <FormField
                                        control={form.control}
                                        name="reviewInterval"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>سیستم مرور</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl><SelectTrigger><SelectValue placeholder="انتخاب سیستم مرور" /></SelectTrigger></FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="1-3-7-16">۱، ۳، ۷، ۱۶ روز</SelectItem>
                                                        <SelectItem value="1-3-7-16-30">۱، ۳، ۷، ۱۶، ۳۰ روز</SelectItem>
                                                        <SelectItem value="1-3-7-16-30-60">۱، ۳، ۷، ۱۶، ۳۰، ۶۰ روز</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <Button type="submit" className="w-full">ایجاد برنامه</Button>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>آزمون‌های موجود</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                             {data.exams.length > 0 ? (
                                data.exams.map(exam => (
                                    <div key={exam.id} className="flex items-center justify-between p-3 border rounded-md bg-muted/50">
                                        <div>
                                            <p className="font-semibold">{exam.name}</p>
                                            <p className="text-sm text-muted-foreground">{exam.subjects.length} واحد</p>
                                        </div>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="destructive" size="icon">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>حذف آزمون</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        آیا از حذف آزمون «{exam.name}» مطمئن هستید؟ با این کار تمام وظایف مطالعه و مرور مربوط به آن نیز برای همیشه حذف خواهند شد. این عملیات غیرقابل بازگشت است.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>لغو</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => deleteExam(exam.id)}>
                                                        بله، حذف کن
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                ))
                             ) : (
                                <p className="text-sm text-muted-foreground text-center py-4">هنوز آزمونی تعریف نشده است.</p>
                             )}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </AppLayout>
    );
}
