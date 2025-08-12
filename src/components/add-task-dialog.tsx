
"use client";

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useVictoryLog } from '@/hooks/use-victory-log';
import { TASK_CATEGORIES, TIMES_OF_DAY } from '@/lib/constants';
import { useEffect } from 'react';
import { JalaliDatePicker } from './jalali-date-picker';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Lightbulb } from 'lucide-react';
import type { TimeOfDay } from '@/lib/types';
import { Textarea } from './ui/textarea';

const taskSchema = z.object({
  title: z.string().min(3, 'عنوان حداقل باید ۳ کاراکتر باشد.'),
  category: z.string({ required_error: 'لطفا یک دسته بندی انتخاب کنید.' }),
  timeOfDay: z.enum(TIMES_OF_DAY, { required_error: 'لطفا یک زمان از روز انتخاب کنید.' }),
  points: z.coerce.number().min(1, 'امتیاز باید حداقل ۱ باشد.'),
  estimatedTime: z.coerce.number().min(0, 'زمان تخمینی نامعتبر است.').optional(),
  startDate: z.string(),
  endDate: z.string(),
}).refine(data => {
    if(!data.startDate || !data.endDate) return true;
    // For "مطالعه" category, start and end dates must be the same
    if (data.category === 'مطالعه') {
        return data.startDate === data.endDate;
    }
    return new Date(data.startDate) <= new Date(data.endDate);
}, {
    message: "برای دسته مطالعه، تاریخ شروع و پایان باید یکسان باشد. برای سایر دسته‌ها، تاریخ پایان باید بعد یا مساوی تاریخ شروع باشد.",
    path: ["endDate"],
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface AddTaskDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  defaultDate?: Date;
}


export function AddTaskDialog({ isOpen, setIsOpen, defaultDate }: AddTaskDialogProps) {
  const { addTask } = useVictoryLog();
  
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      points: 10,
      estimatedTime: 0,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
    },
  });

  const category = form.watch("category");

  useEffect(() => {
    if (isOpen && defaultDate) {
       const newDefaultDate = defaultDate.toISOString().split('T')[0];
      form.reset({
        title: '',
        category: undefined,
        timeOfDay: undefined,
        points: 10,
        estimatedTime: 0,
        startDate: newDefaultDate,
        endDate: newDefaultDate,
      });
    }
  }, [defaultDate, form, isOpen]);
  
  useEffect(() => {
      if (category === 'مطالعه') {
          form.setValue('endDate', form.getValues('startDate'));
      }
  }, [category, form]);


  const onSubmit = (values: TaskFormValues) => {
    addTask({
        title: values.title,
        category: values.category,
        timeOfDay: values.timeOfDay as TimeOfDay,
        points: values.points,
        estimatedTime: values.estimatedTime,
    }, values.startDate, values.endDate);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ایجاد ماموریت جدید</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
             {category === 'مطالعه' && (
                <Alert className="bg-blue-500/10 border-blue-500/20 text-blue-700 dark:text-blue-300 [&>svg]:text-blue-500">
                    <Lightbulb className="h-4 w-4" />
                    <AlertTitle>یادآوری هوشمند</AlertTitle>
                    <AlertDescription>
                        برای ماموریت‌های مطالعه، سیستم به طور خودکار چرخه‌های مرور ایجاد می‌کند.
                    </AlertDescription>
                </Alert>
            )}

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>عنوان ماموریت</FormLabel>
                  <FormControl>
                    <Textarea placeholder="مثلا: مطالعه فصل ۵ کتاب..." {...field} />
                  </FormControl>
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
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="انتخاب دسته" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TASK_CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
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
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="انتخاب زمان" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TIMES_OF_DAY.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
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
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                  control={form.control}
                  name="estimatedTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>زمان تخمینی (دقیقه)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="مثلا: 30" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            
             <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>تاریخ شروع</FormLabel>
                            <FormControl>
                               <JalaliDatePicker 
                                    value={field.value} 
                                    onChange={(date) => {
                                        const dateString = date?.toISOString().split('T')[0];
                                        field.onChange(dateString);
                                        if (form.getValues('category') === 'مطالعه') {
                                            form.setValue('endDate', dateString);
                                        }
                                    }}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
                 <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>تاریخ پایان</FormLabel>
                            <FormControl>
                               <JalaliDatePicker 
                                    value={field.value} 
                                    onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                                    disabled={category === 'مطالعه'}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                    />
            </div>


            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
                لغو
              </Button>
              <Button type="submit">ثبت ماموریت</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
