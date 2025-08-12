
"use client";

import { useVictoryLog } from '@/hooks/use-victory-log';
import { Task } from '@/lib/types';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { Clock, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { CATEGORY_ICONS } from '@/lib/constants';
import { ColoredText } from './colored-text';
import { memo, useState, useEffect } from 'react';

interface TaskListProps {
  tasks: Task[];
}

const MemoizedColoredText = memo(ColoredText);

function TaskListComponent({ tasks }: TaskListProps) {
  const { completeTask, deleteTask, getModifiedPoints } = useVictoryLog();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div className="space-y-3">
      {tasks.map((task) => {
        const CategoryIcon = CATEGORY_ICONS[task.category as keyof typeof CATEGORY_ICONS] || CATEGORY_ICONS['دیگر'];
        const { modifierAmount, modifierType } = getModifiedPoints(task.points);
        
        return (
            <div
            key={task.id}
            className={cn(
                "flex items-center p-3 sm:p-4 rounded-lg border bg-background/50 text-card-foreground shadow-sm transition-all",
                task.isCompleted ? "bg-muted/60" : "bg-card"
            )}
            >
            <Checkbox
                id={`task-${task.id}`}
                checked={task.isCompleted}
                onCheckedChange={(checked) => completeTask(task.id, !!checked)}
                className="h-6 w-6 ms-3"
                aria-label={`Mark task ${task.title} as complete`}
            />

            <div className="flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between px-3">
                <label
                htmlFor={`task-${task.id}`}
                className={cn(
                    "text-base font-semibold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-center sm:text-right",
                    task.isCompleted && "line-through text-muted-foreground"
                    )}
                >
                 <MemoizedColoredText text={task.title} />
                </label>
                <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mt-2 sm:mt-0">
                    <div className='flex items-center gap-1'>
                        <CategoryIcon className="h-4 w-4 text-primary" />
                        <span>{task.category}</span>
                    </div>
                    {task.estimatedTime && (
                        <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{task.estimatedTime.toLocaleString('en-US')} دقیقه</span>
                        </div>
                    )}
                     <Badge variant="outline" className="text-sm">
                        امتیاز: {task.points.toLocaleString('en-US')}
                        {isClient && modifierType !== 'none' && (
                            <span className={cn(
                                "flex items-center gap-1 me-1",
                                modifierType === 'incentive' ? "text-green-600" : "text-red-600"
                            )}>
                                {modifierType === 'incentive' ? <TrendingUp className="h-3 w-3"/> : <TrendingDown className="h-3 w-3"/>}
                                {modifierType === 'incentive' ? '+' : '-'}{Math.abs(modifierAmount).toLocaleString('en-US')}
                            </span>
                        )}
                    </Badge>
                </div>
            </div>
             <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive me-2" onClick={() => deleteTask(task.id, task.dueDate)}>
                <Trash2 className="h-4 w-4" />
            </Button>
            </div>
        );
      })}
    </div>
  );
}

export const TaskList = memo(TaskListComponent);

    
