

"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback, useRef } from 'react';
import type { VictoryLogData, Task, ShopItem, Purchase, Settings, Currency, RewardCode, Modifier, PointHistoryEntry, TimeOfDay, VocabularyItem, Loan, ReviewSession, SuperProject, ShowcaseSlot, ProcessedVocabularyItem, HabitChallenge, Exam, Subject, Chapter, ReviewInterval, Routine } from '@/lib/types';
import { INITIAL_DATA, DEFAULT_ROUTINES, MILITARY_RANKS, TASK_CATEGORIES, MOTIVATIONAL_QUOTES, TIMES_OF_DAY, BASIC_SCIENCES_STUDY_PLAN } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import { ColoredText } from '@/components/colored-text';

const generateId = () => Math.random().toString(36).substring(2, 9);

// Helper to get the current date string based on Tehran time (UTC+3:30)
const getIranDate = () => {
    const now = new Date();
    // Iran's timezone is UTC+3:30.
    // Using UTC methods to prevent the user's local timezone from affecting the calculation.
    const iranOffset = 3.5 * 60 * 60 * 1000;
    const iranTime = new Date(now.getTime() + iranOffset);
    
    // Return a new Date object representing the start of the day in Iran's timezone, but in UTC.
    // This makes all date comparisons consistent regardless of where the user is.
    return new Date(Date.UTC(iranTime.getUTCFullYear(), iranTime.getUTCMonth(), iranTime.getUTCDate()));
};


type VictoryLogContextType = {
  data: VictoryLogData;
  loading: boolean;
  addTask: (task: Omit<Task, 'id' | 'isCompleted' | 'dueDate'>, startDate: string, endDate: string) => void;
  updateTask: (updatedTask: Task) => void;
  deleteTask: (taskId: string, date: string) => void;
  completeTask: (taskId: string, isCompleted: boolean) => void;
  purchaseShowcaseSlot: (slotId: string) => boolean;
  uploadToShowcaseSlot: (slotId: string, imageDataUri: string) => void;
  clearShowcaseSlot: (slotId: string) => void;
  buyShopItem: (item: ShopItem, currency: Currency, quantity?: number) => boolean;
  buyLeave: (type: 'standard' | 'full', days: number) => void;
  addShopItem: (item: Omit<ShopItem, 'id' | 'createdAt'>) => void;
  updateShopItem: (item: ShopItem) => void;
  deleteShopItem: (itemId: string) => void;
  deletePurchase: (purchaseId: string) => void;
  addSuperProject: (project: Omit<SuperProject, 'id' | 'isCompleted' | 'createdAt' | 'deadline'>) => void;
  deleteSuperProject: (projectId: string) => void;
  completeSuperProject: (projectId: string) => void;
  startNewHabitChallenge: (title: string, duration: number, dailyBasePoints: number) => void;
  logHabitChallenge: (status: 'success' | 'slip') => void;
  clearHabitChallenge: () => void;
  getPointsInDateRange: (tasks: Task[], startDate: Date, endDate: Date) => number;
  getNetPointsInDateRange: (startDate: Date, endDate: Date) => number;
  getTaskStats: () => {
    overall: { completed: number; penalized: number; successRate: number; };
    weekly: { completed: number; penalized: number; successRate: number; };
    monthly: { completed: number; penalized: number; successRate: number; };
    yearly: { completed: number; penalized: number; successRate: number; };
    byCategory: Record<string, { completed: number; penalized: number; successRate: number; }>;
  };
  getOverdueTasksSummary: () => { overdueTasksByDate: Map<string, Task[]>, totalPenalty: number };
  applyManualPenalty: (amount: number) => void;
  postponeTaskToTomorrow: (taskId: string) => void;
  addRoutine: (routine: Omit<Routine, 'id'>) => void;
  deleteRoutine: (routineId: string) => void;
  restoreRoutines: () => void;
  addSelectedRoutinesToTomorrow: (routineIds: string[]) => void;
  updateSettings: (newSettings: Partial<Settings>, newQuotes?: string[]) => void;
  resetData: () => void;
  addRewardCode: (amount: number, currency: Currency) => void;
  redeemRewardCode: (code: string) => void;
  deleteRewardCode: (code: string) => void;
  getModifiedPoints: (basePoints: number) => { modifiedPoints: number, modifierAmount: number, modifierType: Modifier['type'] };
  takeLoan: (amount: number, durationDays: number) => void;
  repayLoan: () => void;
  addVocabularyList: (processedWords: ProcessedVocabularyItem[]) => void;
  getVocabularyReviewItems: () => VocabularyItem[];
  recordVocabularyReview: (reviewedItems: VocabularyItem[], batchId: string) => void;
  getVocabularyByBatchId: (batchId: string) => VocabularyItem[];
  deleteVocabularyBatch: (batchId: string) => void;
  starWord: (wordId: string, shouldStar: boolean) => void;
  unstarWord: (wordId: string) => void;
  getReviewTasksForDate: (date: Date) => Task[];
  addExam: (examName: string, subjects: string[], subjectsPerDay: number, reviewInterval: ReviewInterval) => void;
  deleteExam: (examId: string) => void;
};

const VictoryLogContext = createContext<VictoryLogContextType | undefined>(undefined);

const useLocalStorage = (key: string, initialValue: VictoryLogData) => {
    const [loading, setLoading] = useState(true);
    
    const initializer = useCallback(() => {
        try {
            if (typeof window === 'undefined') {
                return initialValue;
            }
            const item = window.localStorage.getItem(key);
            if (item) {
                const parsedData = JSON.parse(item);
                const validatedData = { 
                    ...initialValue, 
                    ...parsedData,
                    exams: parsedData.exams || [],
                    routines: parsedData.routines || initialValue.routines,
                };
                return validatedData;
            }
        } catch (error) {
            console.error('Failed to load or parse data from localStorage', error);
        }
        return initialValue;
    }, [key, initialValue]);

    const [storedValue, setStoredValue] = useState(initialValue);

    const setValue = useCallback((value: VictoryLogData | ((val: VictoryLogData) => VictoryLogData)) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            if (typeof window !== 'undefined') {
                window.localStorage.setItem(key, JSON.stringify(valueToStore));
            }
        } catch (error) {
            console.error('Error saving to local storage:', error);
        }
    }, [key, storedValue]);

    useEffect(() => {
        const dataToLoad = initializer();
        setStoredValue(dataToLoad);
        setLoading(false);
    }, [initializer]);


    return [storedValue, setValue, loading] as const;
};


// --- Context Provider ---
const VictoryLogProviderWithoutMemo = ({ children }: { children: ReactNode }) => {
    const [data, setData, loading] = useLocalStorage('victoryLogData', INITIAL_DATA);
    const { toast } = useToast();
    
    const getModifiedPoints = useCallback((basePoints: number): { modifiedPoints: number, modifierAmount: number, modifierType: Modifier['type'] } => {
        const { modifier } = data.settings;
        if (modifier && modifier.type !== 'none' && modifier.endDate && new Date(modifier.endDate) > new Date()) {
            const percentage = modifier.percentage / 100;
            let modifierAmount = 0;
            if (modifier.type === 'incentive') {
                modifierAmount = Math.floor(basePoints * percentage);
                return { modifiedPoints: basePoints + modifierAmount, modifierAmount, modifierType: 'incentive' };
            } else if (modifier.type === 'penalty') {
                modifierAmount = Math.floor(basePoints * percentage);
                return { modifiedPoints: basePoints - modifierAmount, modifierAmount, modifierType: 'penalty' };
            }
        }
        return { modifiedPoints: basePoints, modifierAmount: 0, modifierType: 'none' };
    }, [data.settings]);

    const addTask = useCallback((task: Omit<Task, 'id' | 'isCompleted' | 'dueDate'>, startDate: string, endDate: string) => {
        setData(currentData => {
            const newTasks: Task[] = [];
            const originalId = generateId();
            const baseTask = { ...task, isCompleted: false, originalPoints: task.points, originalTaskId: originalId };
            
            const start = new Date(startDate);
            const end = new Date(endDate);
            start.setUTCHours(0, 0, 0, 0);
            end.setUTCHours(0, 0, 0, 0);
    
            for (let d = start; d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
                newTasks.push({
                    ...baseTask,
                    id: generateId(),
                    dueDate: d.toISOString().split('T')[0],
                });
            }
        
            return ({ ...currentData, tasks: [...currentData.tasks, ...newTasks] });
        });
    }, [setData]);

    const completeTask = useCallback((taskId: string, isCompleted: boolean) => {
        setData(currentData => {
            const task = currentData.tasks.find(t => t.id === taskId);
            if (!task || task.isCompleted === isCompleted) return currentData;

            const { modifiedPoints } = getModifiedPoints(task.points);
            const pointsChange = isCompleted ? modifiedPoints : -modifiedPoints;

            const newPoints = currentData.points + pointsChange;
            const newMaxPoints = pointsChange > 0 ? Math.max(currentData.maxPoints, newPoints) : currentData.maxPoints;
            const reason = isCompleted ? 'task_complete' : 'task_uncomplete';

            const newHistoryEntry: PointHistoryEntry = {
                id: generateId(),
                date: task.dueDate,
                change: pointsChange,
                reason,
                newTotal: newPoints,
                taskId: task.id,
                taskTitle: task.title,
                taskCategory: task.category
            };

            return {
                ...currentData,
                points: newPoints,
                maxPoints: newMaxPoints,
                pointHistory: [...(currentData.pointHistory || []), newHistoryEntry],
                tasks: currentData.tasks.map(t => t.id === taskId ? { ...t, isCompleted } : t),
            };
        });
    }, [getModifiedPoints, setData]);

    const deleteTask = useCallback((taskId: string, date: string) => {
        setData(currentData => {
            const taskToDelete = currentData.tasks.find(task => task.id === taskId);
            if (!taskToDelete) return currentData;

            let tasksToDeleteIds = new Set<string>();
            tasksToDeleteIds.add(taskToDelete.id);
            
            const tasksToDelete = currentData.tasks.filter(t => tasksToDeleteIds.has(t.id));
            let totalPointsToRevert = 0;
            tasksToDelete.forEach(task => {
                if (task.isCompleted) totalPointsToRevert -= getModifiedPoints(task.points).modifiedPoints;
            });
            
            const historyEntriesToRevert = (currentData.pointHistory || []).filter(h => 
                h.taskId && tasksToDeleteIds.has(h.taskId) && h.reason === 'task_penalty'
            );
            historyEntriesToRevert.forEach(h => totalPointsToRevert -= h.change);

            let newHistoryEntries: PointHistoryEntry[] = [...(currentData.pointHistory || [])];
            let newPoints = currentData.points;
            
            if (totalPointsToRevert !== 0) {
                newPoints += totalPointsToRevert;
                newHistoryEntries.push({
                    id: generateId(),
                    date,
                    change: totalPointsToRevert,
                    reason: 'task_delete_package',
                    newTotal: newPoints,
                    taskId: taskToDelete.id,
                    taskTitle: `حذف وظیفه/پکیج: ${taskToDelete.title}`,
                });
            }

            const newTasks = currentData.tasks.filter(task => !tasksToDeleteIds.has(task.id));
            
            toast({ title: "وظایف حذف شدند", description: `${tasksToDelete.length} وظیفه مرتبط حذف شد.` });
            
            return { ...currentData, tasks: newTasks, points: newPoints, pointHistory: newHistoryEntries };
        });
    }, [getModifiedPoints, setData, toast]);
    

    const purchaseShowcaseSlot = useCallback((slotId: string): boolean => {
        let success = false;
        setData(d => {
            const slot = d.showcaseSlots.find(s => s.id === slotId);
            if (!slot || slot.isPurchased) { success = false; return d; }
            if (d.points < slot.price) { success = false; return d; }
            success = true;
            const newPoints = d.points - slot.price;
            const newHistoryEntry: PointHistoryEntry = { id: generateId(), date: new Date().toISOString(), change: -slot.price, reason: 'buy_showcase_slot', newTotal: newPoints, slotId: slot.id };
            const updatedSlots = d.showcaseSlots.map(s => s.id === slotId ? { ...s, isPurchased: true } : s);
            return { ...d, points: newPoints, pointHistory: [...d.pointHistory, newHistoryEntry], showcaseSlots: updatedSlots };
        });
        return success;
    }, [setData]);

    const uploadToShowcaseSlot = useCallback((slotId: string, imageDataUri: string) => {
        setData(d => ({ ...d, showcaseSlots: d.showcaseSlots.map(s => s.id === slotId ? { ...s, imageDataUri } : s) }));
    }, [setData]);

    const clearShowcaseSlot = useCallback((slotId: string) => {
        setData(d => ({ ...d, showcaseSlots: d.showcaseSlots.map(s => s.id === slotId ? { ...s, imageDataUri: null } : s) }));
    }, [setData]);

    const updateSettings = useCallback((newSettings: Partial<Settings>, newQuotes?: string[]) => {
      setData(d => ({ ...d, settings: { ...d.settings, ...newSettings }, ...(newQuotes && { motivationalQuotes: newQuotes }) }));
      toast({ title: "تنظیمات ذخیره شد." });
    }, [setData, toast]);

    const resetData = useCallback(() => {
        setData(d => {
            const clearedData = { ...INITIAL_DATA, settings: d.settings };
            if (typeof window !== 'undefined') {
                window.localStorage.removeItem('lastProcessedDate');
                // Keep the flag so the plan is not re-added
                const planFlag = window.localStorage.getItem('basicSciencesPlanAdded_vFinal_99');
                window.localStorage.setItem('victoryLogData', JSON.stringify(clearedData));
                if (planFlag) {
                    window.localStorage.setItem('basicSciencesPlanAdded_vFinal_99', planFlag);
                }
            }
            toast({ title: "داده‌ها بازنشانی شد", description: "تمام پیشرفت شما (به جز تنظیمات) با موفقیت پاک شد."})
            return clearedData;
        });
    }, [setData, toast]);
    
     const updateTask = useCallback((updatedTask: Task) => {
      setData(d => ({ ...d, tasks: d.tasks.map(task => (task.id === updatedTask.id ? updatedTask : task)) }));
    }, [setData]);

    const buyShopItem = useCallback((item: ShopItem, currency: Currency) => {
        let success = false;
        setData(d => {
            const price = currency === 'points' ? item.pricePoints : item.priceCoins;
            if (price === undefined) return d;

            if ((currency === 'points' ? d.points : d.coins) < price) { success = false; return d; }
            
            success = true;
            const nowStr = new Date().toISOString();
            const newPurchase: Purchase = { id: generateId(), itemId: item.id, date: nowStr, currency, priceAtPurchase: price, itemName: item.name, itemImage: item.image };

            if (currency === 'points') {
                const newPoints = d.points - price;
                const newHistoryEntry: PointHistoryEntry = { id: generateId(), date: nowStr, change: -price, reason: 'buy_item', newTotal: newPoints, itemId: item.id, itemName: item.name };
                return { ...d, points: newPoints, purchases: [...d.purchases, newPurchase], pointHistory: [...(d.pointHistory || []), newHistoryEntry] };
            } else {
                return { ...d, coins: d.coins - price, purchases: [...d.purchases, newPurchase] };
            }
        });
        return success;
    }, [setData]);

    const buyLeave = useCallback((type: 'standard' | 'full', days: number) => {
        setData(d => {
            const costPerDay = type === 'standard' ? 1000 : 5000;
            const totalCost = costPerDay * days;

            if (d.points < totalCost) {
                toast({ title: "امتیاز ناکافی", description: `شما برای خرید ${days} روز مرخصی ${totalCost} امتیاز نیاز دارید.`, variant: "destructive" });
                return d;
            }
            
            const now = new Date();
            const nowStr = now.toISOString();
            const currentLeaveEnd = d.onLeaveUntil ? new Date(d.onLeaveUntil) : now;
            const leaveStartDate = currentLeaveEnd > now ? currentLeaveEnd : now;
            const newLeaveEndDate = new Date(leaveStartDate.getTime() + days * 24 * 60 * 60 * 1000);

            const newPurchase: Purchase = { id: generateId(), itemId: `${type}-leave`, date: nowStr, currency: 'points', priceAtPurchase: totalCost, itemName: type === 'standard' ? 'مرخصی استاندارد' : 'کامل', itemImage: '' };
            
            toast({ title: "مرخصی فعال شد!", description: `شما به مدت ${days} روز مرخصی ${type === 'standard' ? 'استاندارد' : 'کامل'} خریداری کردید.` });

            return { ...d, points: d.points - totalCost, purchases: [...d.purchases, newPurchase], onLeaveUntil: newLeaveEndDate.toISOString(), pointHistory: [...(d.pointHistory || []), { id: generateId(), date: nowStr, change: -totalCost, reason: 'buy_leave', newTotal: d.points - totalCost, leaveType: type, days }] };
        });
    }, [setData, toast]);

    const addShopItem = useCallback((item: Omit<ShopItem, 'id' | 'createdAt'>) => {
        setData(d => ({ ...d, shopItems: [...d.shopItems, { ...item, id: generateId(), createdAt: new Date().toISOString() }] }));
        toast({ title: "آیتم جدید اضافه شد", description: `آیتم "${item.name}" با موفقیت به فروشگاه اضافه شد.` });
    }, [setData, toast]);

    const updateShopItem = useCallback((item: ShopItem) => {
        setData(d => ({ ...d, shopItems: d.shopItems.map(i => i.id === item.id ? item : i) }));
    }, [setData]);

    const deleteShopItem = useCallback((itemId: string) => {
        setData(d => ({ ...d, shopItems: d.shopItems.filter(i => i.id !== itemId) }));
    }, [setData]);

    const deletePurchase = useCallback((purchaseId: string) => {
        setData(d => ({ ...d, purchases: d.purchases.filter(p => p.id !== purchaseId) }));
        toast({ title: "آیتم از تاریخچه حذف شد." });
    }, [setData, toast]);
    
    const addSuperProject = useCallback((project: Omit<SuperProject, 'id' | 'isCompleted' | 'createdAt' | 'deadline'>) => {
        setData(d => {
            const costPoints = project.creationCostPoints || 0;
            const costCoins = project.creationCostCoins || 0;

            if (d.points < costPoints || d.coins < costCoins) {
                toast({ title: "موجودی ناکافی", description: "امتیاز یا سکه شما برای ایجاد این ابرپروژه کافی نیست.", variant: "destructive" });
                return d;
            }

            const now = new Date();
            const deadline = new Date(now.getTime() + project.durationDays * 24 * 60 * 60 * 1000);
            const newProject: SuperProject = { ...project, id: generateId(), isCompleted: false, createdAt: now.toISOString(), deadline: deadline.toISOString() };
            
            toast({ title: "ابرپروژه جدید ایجاد شد!", description: `پروژه "${project.title}" به لیست اضافه شد.` });
            
            return { ...d, points: d.points - costPoints, coins: d.coins - costCoins, superProjects: [...d.superProjects, newProject] };
        });
    }, [setData, toast]);
    
    const deleteSuperProject = useCallback((projectId: string) => {
        setData(d => ({ ...d, superProjects: d.superProjects.filter(p => p.id !== projectId) }));
        toast({ title: "ابرپروژه حذف شد." });
    }, [setData, toast]);

    const completeSuperProject = useCallback((projectId: string) => {
        setData(d => {
            const project = d.superProjects.find(p => p.id === projectId);
            if (!project || project.isCompleted) return d;

            const pointsChange = project.points;
            const newPoints = d.points + pointsChange;
            const newMaxPoints = Math.max(d.maxPoints, newPoints);
            const nowStr = new Date().toISOString();

            const newHistoryEntry: PointHistoryEntry = { id: generateId(), date: nowStr, change: pointsChange, reason: 'super_project_complete', newTotal: newPoints, projectId: project.id, projectTitle: project.title };
            const updatedProjects = d.superProjects.map(p => p.id === projectId ? { ...p, isCompleted: true } : p);

            toast({ title: "ابرپروژه تکمیل شد!", description: `تبریک! شما ${pointsChange.toLocaleString('en-US')} امتیاز برای تکمیل "${project.title}" کسب کردید.`, duration: 5000 });

            return { ...d, points: newPoints, maxPoints: newMaxPoints, superProjects: updatedProjects, pointHistory: [...(d.pointHistory || []), newHistoryEntry] };
        });
    }, [setData, toast]);
    
    const startNewHabitChallenge = useCallback((title: string, duration: number, dailyBasePoints: number) => {
        setData(d => {
            if (d.habitChallenge) {
                toast({ title: "چالش فعال", description: "یک چالش در حال حاضر فعال است. ابتدا آن را لغو کنید.", variant: "destructive" });
                return d;
            }
            const newChallenge: HabitChallenge = { id: generateId(), title, duration, dailyBasePoints, startDate: getIranDate().toISOString().split('T')[0], isActive: true, log: [] };
            toast({ title: "چالش جدید شروع شد!", description: `چالش "${title}" به مدت ${duration} روز آغاز شد.` });
            return { ...d, habitChallenge: newChallenge };
        });
    }, [setData, toast]);
    
    const logHabitChallenge = useCallback((status: 'success' | 'slip') => {
        setData(d => {
            const { habitChallenge } = d;
            if (!habitChallenge) return d;

            const today = getIranDate();
            const todayStr = today.toISOString().split('T')[0];
            const currentDay = Math.floor((today.getTime() - new Date(habitChallenge.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
            
            if (habitChallenge.log.some(l => l.day === currentDay)) {
                toast({ title: "وضعیت امروز قبلا ثبت شده است.", variant: "destructive" });
                return d;
            }

            if (status === 'success') {
                const pointsAwarded = currentDay * habitChallenge.dailyBasePoints;
                const newPoints = d.points + pointsAwarded;
                const newMaxPoints = Math.max(d.maxPoints, newPoints);
                const newHistoryEntry: PointHistoryEntry = { id: generateId(), date: todayStr, change: pointsAwarded, reason: 'habit_success', newTotal: newPoints, challengeTitle: habitChallenge.title, challengeDay: currentDay };
                const updatedChallenge: HabitChallenge = { ...habitChallenge, log: [...habitChallenge.log, { day: currentDay, date: todayStr }] };
                toast({ title: "موفقیت ثبت شد!", description: `+${pointsAwarded} امتیاز برای روز ${currentDay} چالش کسب کردید.` });
                return { ...d, points: newPoints, maxPoints: newMaxPoints, pointHistory: [...d.pointHistory, newHistoryEntry], habitChallenge: updatedChallenge };
            } else {
                const penalty = (habitChallenge.duration * (habitChallenge.duration + 1) / 2) * habitChallenge.dailyBasePoints;
                const newPoints = d.points - penalty;
                const newHistoryEntry: PointHistoryEntry = { id: generateId(), date: todayStr, change: -penalty, reason: 'habit_slip_penalty', newTotal: newPoints, challengeTitle: habitChallenge.title };
                toast({ title: "لغزش ثبت شد.", description: `چالش لغو شد و ${penalty} امتیاز جریمه شدید.`, variant: "destructive", duration: 5000 });
                return { ...d, points: newPoints, pointHistory: [...d.pointHistory, newHistoryEntry], habitChallenge: null };
            }
        });
    }, [setData, toast]);

    const clearHabitChallenge = useCallback(() => {
        setData(d => ({ ...d, habitChallenge: null }));
        toast({ title: "چالش پاک شد." });
    }, [setData, toast]);

    const addRewardCode = useCallback((amount: number, currency: Currency) => {
        setData(d => {
            const newCode: RewardCode = { code: generateId().substring(0, 6).toUpperCase(), amount, currency, isRedeemed: false };
            const newSettings = { ...d.settings, rewardCodes: [...(d.settings.rewardCodes || []), newCode] };
            toast({ title: "کد پاداش جدید ساخته شد!", description: `کد: ${newCode.code}` });
            return { ...d, settings: newSettings };
        });
    }, [setData, toast]);

    const redeemRewardCode = useCallback((code: string) => {
        setData(d => {
            const rewardCode = d.settings.rewardCodes.find(rc => rc.code === code);
            if (!rewardCode) {
                toast({ title: "کد نامعتبر", variant: "destructive" });
                return d;
            }
            if (rewardCode.isRedeemed) {
                toast({ title: "کد استفاده شده", variant: "destructive" });
                return d;
            }

            const updatedData = { ...d };
            if (rewardCode.currency === 'points') {
                updatedData.points += rewardCode.amount;
                updatedData.maxPoints = Math.max(updatedData.maxPoints, updatedData.points);
            } else {
                updatedData.coins += rewardCode.amount;
            }
            updatedData.settings = { ...d.settings, rewardCodes: d.settings.rewardCodes.map(rc => rc.code === code ? { ...rc, isRedeemed: true } : rc) };
            toast({ title: "پاداش دریافت شد!", description: `شما ${rewardCode.amount} ${rewardCode.currency === 'points' ? 'امتیاز' : 'سکه'} دریافت کردید.` });
            return updatedData;
        });
    }, [setData, toast]);

    const deleteRewardCode = useCallback((code: string) => {
        setData(d => ({ ...d, settings: { ...d.settings, rewardCodes: d.settings.rewardCodes.filter(rc => rc.code !== code) } }));
        toast({ title: "کد حذف شد." });
    }, [setData, toast]);

    const takeLoan = useCallback((amount: number, durationDays: number) => {
        setData(d => {
            if (d.activeLoan) {
                toast({ title: "وام فعال", variant: "destructive" });
                return d;
            }
            const repaymentAmount = amount * 2;
            const penaltyAmount = amount * 4;
            const dueDate = getIranDate();
            dueDate.setDate(dueDate.getDate() + durationDays);
            const newLoan: Loan = { id: generateId(), amountBorrowed: amount, repaymentAmount, penaltyAmount, dueDate: dueDate.toISOString().split('T')[0], isActive: true };
            const newPoints = d.points + amount;
            const newMaxPoints = Math.max(d.maxPoints, newPoints);
            const newHistoryEntry: PointHistoryEntry = { id: generateId(), date: new Date().toISOString(), change: amount, reason: 'loan_taken', newTotal: newPoints, loanId: newLoan.id };
            toast({ title: "وام دریافت شد", description: `مبلغ ${amount} امتیاز به حساب شما اضافه شد.` });
            return { ...d, points: newPoints, maxPoints: newMaxPoints, pointHistory: [...(d.pointHistory || []), newHistoryEntry], activeLoan: newLoan };
        });
    }, [setData, toast]);

    const repayLoan = useCallback(() => {
        setData(d => {
            if (!d.activeLoan) {
                toast({ title: "خطا", variant: "destructive" });
                return d;
            }
            if (d.points < d.activeLoan.repaymentAmount) {
                toast({ title: "امتیاز ناکافی", variant: "destructive" });
                return d;
            }
            const newPoints = d.points - d.activeLoan.repaymentAmount;
            const newHistoryEntry: PointHistoryEntry = { id: generateId(), date: new Date().toISOString(), change: -d.activeLoan.repaymentAmount, reason: 'loan_repayment', newTotal: newPoints, loanId: d.activeLoan.id };
            toast({ title: "وام بازپرداخت شد" });
            return { ...d, points: newPoints, pointHistory: [...(d.pointHistory || []), newHistoryEntry], activeLoan: null };
        });
    }, [setData, toast]);

    const getPointsInDateRange = useCallback((tasks: Task[], startDate: Date, endDate: Date): number => {
        return tasks.reduce((sum, task) => {
            if (task.isCompleted && new Date(task.dueDate) >= startDate && new Date(task.dueDate) < endDate) {
                return sum + getModifiedPoints(task.points).modifiedPoints;
            }
            return sum;
        }, 0);
    }, [getModifiedPoints]);

    const getNetPointsInDateRange = useCallback((startDate: Date, endDate: Date): number => {
        if (!data.pointHistory) return 0;
        const endOfDay = new Date(endDate);
        endOfDay.setHours(23, 59, 59, 999);
        return data.pointHistory.reduce((total, entry) => {
            const entryDate = new Date(entry.date);
            if (entryDate >= startDate && entryDate <= endOfDay) return total + entry.change;
            return total;
        }, 0);
    }, [data.pointHistory]);

    const getTaskStats = useCallback(() => {
        const today = getIranDate();
        const startOfWeek = getIranDate();
        startOfWeek.setUTCDate(today.getUTCDay() - ((today.getUTCDay() + 1) % 7));
        startOfWeek.setUTCHours(0, 0, 0, 0);
        const startOfMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
        const startOfYear = new Date(Date.UTC(today.getUTCFullYear(), 0, 1));
        
        const calculateStats = (startDate: Date) => {
            const penalized = (data.pointHistory || []).filter(e => e.reason === 'task_penalty' && new Date(e.date) >= startDate).length;
            const completed = data.tasks.filter(t => new Date(t.dueDate) >= startDate && t.isCompleted).length;
            return { completed, penalized, successRate: (completed + penalized) > 0 ? (completed / (completed + penalized)) * 100 : 0 };
        };

        const byCategory = TASK_CATEGORIES.reduce((acc, cat) => ({...acc, [cat]: { completed: 0, penalized: 0, successRate: 0 }}), {} as Record<string, { completed: number; penalized: number; successRate: number; }>);
        data.tasks.forEach(task => { if (task.isCompleted && byCategory[task.category]) byCategory[task.category].completed++; });
        (data.pointHistory || []).forEach(e => { if (e.reason === 'task_penalty' && e.taskCategory && byCategory[e.taskCategory]) byCategory[e.taskCategory].penalized++; });
        Object.keys(byCategory).forEach(cat => { const { completed, penalized } = byCategory[cat]; byCategory[cat].successRate = (completed + penalized) > 0 ? (completed / (completed + penalized)) * 100 : 0; });
        
        return { overall: calculateStats(new Date(0)), weekly: calculateStats(startOfWeek), monthly: calculateStats(startOfMonth), yearly: calculateStats(startOfYear), byCategory };
    }, [data.tasks, data.pointHistory]);
    
    const getOverdueTasksSummary = useCallback(() => {
        const today = getIranDate();
        const overdueMap = new Map<string, Task[]>();
        let totalPenalty = 0;

        data.tasks.filter(t => new Date(t.dueDate) < today && !t.isCompleted).forEach(task => {
            if (!overdueMap.has(task.dueDate)) overdueMap.set(task.dueDate, []);
            overdueMap.get(task.dueDate)!.push(task);
            totalPenalty += (task.originalPoints ?? task.points) < 300 ? 50 : 100;
        });

        return { overdueTasksByDate: new Map([...overdueMap.entries()].sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())), totalPenalty };
    }, [data.tasks]);

    const applyManualPenalty = useCallback((amount: number) => {
        setData(d => {
             const newPoints = d.points - amount;
             const newHistoryEntry: PointHistoryEntry = { id: generateId(), date: new Date().toISOString(), change: -amount, reason: 'manual_penalty', newTotal: newPoints };
             return { ...d, points: newPoints, pointHistory: [...(d.pointHistory || []), newHistoryEntry] };
        });
    }, [setData]);

    const postponeTaskToTomorrow = useCallback((taskId: string) => {
        setData(d => {
            const task = d.tasks.find(t => t.id === taskId);
            if (!task) return d;
    
            const tomorrow = new Date(task.dueDate);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const tomorrowStr = tomorrow.toISOString().split('T')[0];
            const newPoints = task.isReview ? task.points : Math.max(10, Math.floor((task.originalPoints ?? task.points) / 2));
    
            const newTask: Task = { ...task, id: generateId(), dueDate: tomorrowStr, points: newPoints, isPostponed: true };
            const newTasks = [...d.tasks.filter(t => t.id !== taskId), newTask];
            
            toast({ title: "ماموریت منتقل شد", description: `ماموریت "${task.title}" به فردا منتقل شد.` });
            return { ...d, tasks: newTasks };
        });
    }, [setData, toast]);

    const addRoutine = useCallback((routine: Omit<Routine, 'id'>) => {
        setData(currentData => {
            const newRoutine: Routine = { id: generateId(), ...routine };
            return { ...currentData, routines: [...currentData.routines, newRoutine] };
        });
        toast({ title: "روتین جدید اضافه شد." });
    }, [setData, toast]);

    const deleteRoutine = useCallback((routineId: string) => {
        setData(currentData => ({
            ...currentData,
            routines: currentData.routines.filter(r => r.id !== routineId)
        }));
        toast({ title: "روتین حذف شد." });
    }, [setData, toast]);

    const restoreRoutines = useCallback(() => {
        setData(currentData => {
            const existingIds = new Set(currentData.routines.map(r => r.id));
            const routinesToAdd = DEFAULT_ROUTINES.filter(r => !existingIds.has(r.id));
            if (routinesToAdd.length === 0) {
                toast({ title: "همه روتین‌های پیش‌فرض از قبل موجود هستند." });
                return currentData;
            }
            return { ...currentData, routines: [...currentData.routines, ...routinesToAdd] };
        });
        toast({ title: "روتین‌های پیش‌فرض بازیابی شدند." });
    }, [setData, toast]);

    const addSelectedRoutinesToTomorrow = useCallback((routineIds: string[]) => {
        setData(currentData => {
            const tomorrow = getIranDate();
            tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
            const tomorrowStr = tomorrow.toISOString().split('T')[0];

            const routinesToAdd = currentData.routines.filter(r => routineIds.includes(r.id));
            const newTasks: Task[] = routinesToAdd.map(routine => ({
                id: generateId(),
                title: routine.title,
                category: routine.category,
                timeOfDay: routine.timeOfDay,
                points: routine.points,
                originalPoints: routine.points,
                estimatedTime: routine.estimatedTime,
                dueDate: tomorrowStr,
                isCompleted: false,
                isFromRoutine: true,
            }));
            
            if (newTasks.length > 0) {
                toast({ title: "عملیات موفق", description: `${newTasks.length} روتین به وظایف فردا اضافه شد.` });
            }

            return { ...currentData, tasks: [...currentData.tasks, ...newTasks] };
        });
    }, [setData, toast]);


    const checkSuperProjects = useCallback(() => {
        setData(d => {
            const today = getIranDate();
            let hasChanged = false;
            let pointsToDeduct = 0;
            let newHistory: PointHistoryEntry[] = [];

            const updatedProjects = d.superProjects.map(p => {
                if (!p.isCompleted && new Date(p.deadline) < today) {
                    hasChanged = true;
                    pointsToDeduct += p.penalty;
                    newHistory.push({ id: generateId(), date: today.toISOString().split('T')[0], change: -p.penalty, reason: 'super_project_penalty', newTotal: 0, projectId: p.id, projectTitle: p.title });
                    return { ...p, isCompleted: true }; 
                }
                return p;
            });

            if (hasChanged) {
                const finalPoints = d.points - pointsToDeduct;
                newHistory.forEach(h => h.newTotal = finalPoints);
                toast({ title: "جریمه ابرپروژه", description: `به دلیل عدم تکمیل به موقع، ${pointsToDeduct} امتیاز جریمه شدید.`, variant: "destructive" });
                return { ...d, points: finalPoints, superProjects: updatedProjects, pointHistory: [...d.pointHistory, ...newHistory] };
            }
            return d;
        });
    }, [setData, toast]);

    const addVocabularyList = useCallback((processedWords: ProcessedVocabularyItem[]) => {
        setData(d => {
            const batchId = generateId();
            const today = getIranDate();
            
             const colorMap = [
                { name: 'سبز', hex: '#43a047' },
                { name: 'بنفش', hex: '#8e24aa' },
                { name: 'آبی', hex: '#1e88e5' },
                { name: 'نارنجی', hex: '#fb8c00' },
                { name: 'قرمز', hex: '#e53935' },
            ];

            const existingBatchCount = new Set(d.vocabulary.map(v => v.batchId)).size;
            const newBatchNumber = existingBatchCount + 1;
            const newBatchColor = colorMap[existingBatchCount % colorMap.length];


            const newItems: VocabularyItem[] = processedWords.map(w => ({
                id: generateId(),
                word: w.word,
                translation: w.translation,
                addedDate: today.toISOString().split('T')[0],
                batchId: batchId,
                color: newBatchColor.hex,
                reviewHistory: [],
                isMastered: false,
                isStarred: false,
                successfulReviews: 0,
            }));

            const reviewIntervals = [1, 3, 7, 15, 30];
            const newTasks: Task[] = reviewIntervals.map(interval => {
                const reviewDate = new Date(today);
                reviewDate.setUTCDate(today.getUTCDate() + interval);
                const points = newItems.length * 10;
                
                const title = `مرور [${newBatchColor.name}]بسته ${newBatchNumber}[/${newBatchColor.name}]`;

                return {
                    id: generateId(),
                    title: title,
                    category: 'English',
                    timeOfDay: 'صبح',
                    points: points,
                    originalPoints: points,
                    dueDate: reviewDate.toISOString().split('T')[0],
                    isCompleted: false,
                    isReview: true,
                    vocabularyBatchIds: [batchId],
                }
            });

            return {
                ...d,
                vocabulary: [...d.vocabulary, ...newItems],
                tasks: [...d.tasks, ...newTasks],
            };
        });
    }, [setData]);

    const getVocabularyReviewItems = useCallback(() => {
        const todayStr = getIranDate().toISOString().split('T')[0];
        const reviewTasks = data.tasks.filter(t => t.dueDate === todayStr && t.isReview && !t.isCompleted);
        const batchIdsToReview = new Set(reviewTasks.flatMap(t => t.vocabularyBatchIds || []));
        return data.vocabulary.filter(item => batchIdsToReview.has(item.batchId) && !item.isMastered);
    }, [data.tasks, data.vocabulary]);
    
    const getVocabularyByBatchId = useCallback((batchId: string) => {
        return data.vocabulary.filter(item => item.batchId === batchId);
    }, [data.vocabulary]);

    const recordVocabularyReview = useCallback((reviewedItems: VocabularyItem[], batchId: string) => {
        setData(d => {
            const todayStr = getIranDate().toISOString().split('T')[0];
            
            const reviewedItemsMap = new Map(reviewedItems.map(item => [item.id, item]));
            const updatedVocabulary = d.vocabulary.map(item => reviewedItemsMap.get(item.id) || item);
            
            const reviewTask = d.tasks.find(t => t.dueDate === todayStr && t.vocabularyBatchIds?.includes(batchId) && !t.isCompleted);

            if(reviewTask) {
                const updatedTasks = d.tasks.map(t => t.id === reviewTask.id ? {...t, isCompleted: true} : t);
                const { modifiedPoints } = getModifiedPoints(reviewTask.points);
                const newPoints = d.points + modifiedPoints;
                const newMaxPoints = Math.max(d.maxPoints, newPoints);
                const newHistoryEntry: PointHistoryEntry = {
                    id: generateId(), date: todayStr, change: modifiedPoints, reason: 'task_complete', newTotal: newPoints, taskId: reviewTask.id, taskTitle: reviewTask.title, taskCategory: reviewTask.category
                };
                toast({ title: "جلسه مرور ثبت شد!"});
                return { ...d, vocabulary: updatedVocabulary, tasks: updatedTasks, points: newPoints, maxPoints: newMaxPoints, pointHistory: [...d.pointHistory, newHistoryEntry] };
            }

            return { ...d, vocabulary: updatedVocabulary };
        });
    }, [setData, toast, getModifiedPoints]);
    
    const deleteVocabularyBatch = useCallback((batchId: string) => {
        setData(d => {
            const newVocabulary = d.vocabulary.filter(item => item.batchId !== batchId);
            const newTasks = d.tasks.filter(task => !task.vocabularyBatchIds?.includes(batchId));
            return { ...d, vocabulary: newVocabulary, tasks: newTasks };
        });
        toast({ title: "بسته با موفقیت حذف شد."});
    }, [setData, toast]);
    
    const starWord = useCallback((wordId: string, shouldStar: boolean) => {
        setData(d => ({...d, vocabulary: d.vocabulary.map(w => w.id === wordId ? {...w, isStarred: shouldStar} : w)}));
    }, [setData]);

    const unstarWord = useCallback((wordId: string) => {
       starWord(wordId, false);
    }, [starWord]);

    const getReviewTasksForDate = useCallback((date: Date): Task[] => {
        const dateStr = date.toISOString().split('T')[0];
        return data.tasks.filter(task => 
            (task.isReview || task.category === 'English') && 
            task.dueDate === dateStr
        );
    }, [data.tasks]);

    const addExam = useCallback((examName: string, subjects: string[], subjectsPerDay: number, reviewInterval: ReviewInterval) => {
        setData(currentData => {
            const today = getIranDate();
            const newTasks: Task[] = [];
    
            const newExam: Exam = {
                id: generateId(),
                name: examName,
                subjects,
                subjectsPerDay,
                reviewInterval,
                createdAt: today.toISOString(),
            };
    
            const intervalMap: Record<ReviewInterval, number[]> = {
                '1-3-7-16': [1, 3, 7, 16],
                '1-3-7-16-30': [1, 3, 7, 16, 30],
                '1-3-7-16-30-60': [1, 3, 7, 16, 30, 60],
            };
            const intervals = intervalMap[reviewInterval];
    
            const studyUnitQueue = [...subjects];
            let studyDayCounter = 0;
            let currentDayTaskCount = 0;
    
            while (studyUnitQueue.length > 0) {
                if (currentDayTaskCount === 0) {
                     studyDayCounter++;
                }

                const studyDate = new Date(today);
                studyDate.setUTCDate(today.getUTCDate() + studyDayCounter - 1);
    
                const unitName = studyUnitQueue.shift();
                if (!unitName) continue;

                const studyDateStr = studyDate.toISOString().split('T')[0];
                const studyUnitId = generateId();

                newTasks.push({
                    id: generateId(),
                    title: `مطالعه: ${unitName}`,
                    category: "آزمون",
                    timeOfDay: 'صبح',
                    points: 500,
                    dueDate: studyDateStr,
                    isCompleted: false,
                    isExamStudy: true,
                    examId: newExam.id,
                    subjectId: studyUnitId,
                });

                intervals.forEach(interval => {
                    const reviewDate = new Date(studyDate);
                    reviewDate.setUTCDate(studyDate.getUTCDate() + interval);
                    newTasks.push({
                        id: generateId(),
                        title: `مرور: ${unitName}`,
                        category: "آزمون",
                        timeOfDay: 'عصر',
                        points: 300,
                        dueDate: reviewDate.toISOString().split('T')[0],
                        isCompleted: false,
                        isExamReview: true,
                        examId: newExam.id,
                        subjectId: studyUnitId,
                    });
                });
                
                currentDayTaskCount = (currentDayTaskCount + 1) % subjectsPerDay;
            }
    
            toast({
                title: "برنامه آزمون ایجاد شد!",
                description: `تعداد ${newTasks.length} ماموریت برای آزمون "${examName}" ایجاد شد.`
            });
    
            return {
                ...currentData,
                exams: [...currentData.exams, newExam],
                tasks: [...currentData.tasks, ...newTasks],
            };
        });
    }, [setData, toast]);
    
    const deleteExam = useCallback((examId: string) => {
        setData(currentData => {
            const examToDelete = currentData.exams.find(e => e.id === examId);
            if (!examToDelete) {
                toast({ title: "خطا", description: "آزمون مورد نظر یافت نشد.", variant: "destructive" });
                return currentData;
            }

            const updatedExams = currentData.exams.filter(e => e.id !== examId);
            const updatedTasks = currentData.tasks.filter(t => t.examId !== examId);

            toast({ title: "آزمون حذف شد", description: `آزمون "${examToDelete.name}" و تمام وظایف مرتبط با آن حذف شدند.` });

            return {
                ...currentData,
                exams: updatedExams,
                tasks: updatedTasks,
            };
        });
    }, [setData, toast]);


    useEffect(() => {
        if (loading) return;

        // One-time script to add the basic sciences study plan
        const planAddedFlag = 'basicSciencesPlanAdded_vFinal_99';
        if (!localStorage.getItem(planAddedFlag)) {
            setData(currentData => {
                const startDate = new Date('2024-08-06T00:00:00.000Z');
                const newTasks: Task[] = [];
                BASIC_SCIENCES_STUDY_PLAN.forEach(dayPlan => {
                    const currentDate = new Date(startDate);
                    currentDate.setUTCDate(startDate.getUTCDate() + dayPlan.day - 1);
                    const dueDate = currentDate.toISOString().split('T')[0];

                    if (dayPlan.newStudy !== '-') {
                        newTasks.push({
                            id: generateId(),
                            title: `مطالعه جدید: ${dayPlan.newStudy}`,
                            category: 'علوم پایه',
                            timeOfDay: 'صبح',
                            points: 500 * (dayPlan.newStudy.split('،').length),
                            originalPoints: 500 * (dayPlan.newStudy.split('،').length),
                            dueDate,
                            isCompleted: false
                        });
                    }
                    if (dayPlan.reviews !== '-') {
                         newTasks.push({
                            id: generateId(),
                            title: `مرور: ${dayPlan.reviews}`,
                            category: 'علوم پایه',
                            timeOfDay: 'عصر',
                            points: 300 * (dayPlan.reviews.split('؛').length),
                            originalPoints: 300 * (dayPlan.reviews.split('؛').length),
                            dueDate,
                            isCompleted: false
                        });
                    }
                });
                localStorage.setItem(planAddedFlag, 'true');
                toast({ title: "برنامه علوم پایه اضافه شد!", description: "برنامه ۳۰ روزه مطالعه به ماموریت‌های شما اضافه گردید." });
                return { ...currentData, tasks: [...currentData.tasks, ...newTasks] };
            });
        }
        
        checkSuperProjects();
    }, [loading, setData, toast, checkSuperProjects]);

    const value = useMemo(() => ({
        data, loading,
        addTask, updateTask, deleteTask, completeTask,
        purchaseShowcaseSlot, uploadToShowcaseSlot, clearShowcaseSlot,
        buyShopItem, buyLeave, addShopItem, updateShopItem, deleteShopItem, deletePurchase,
        addSuperProject, deleteSuperProject, completeSuperProject,
        startNewHabitChallenge, logHabitChallenge, clearHabitChallenge,
        getPointsInDateRange, getNetPointsInDateRange, getTaskStats, getOverdueTasksSummary,
        applyManualPenalty, postponeTaskToTomorrow,
        addRoutine, deleteRoutine, restoreRoutines, addSelectedRoutinesToTomorrow,
        updateSettings, resetData,
        addRewardCode, redeemRewardCode, deleteRewardCode,
        getModifiedPoints, takeLoan, repayLoan,
        addVocabularyList, getVocabularyReviewItems, recordVocabularyReview, getVocabularyByBatchId, deleteVocabularyBatch, starWord, unstarWord,
        getReviewTasksForDate, addExam, deleteExam
    }), [
        data, loading,
        addTask, updateTask, deleteTask, completeTask,
        purchaseShowcaseSlot, uploadToShowcaseSlot, clearShowcaseSlot,
        buyShopItem, buyLeave, addShopItem, updateShopItem, deleteShopItem, deletePurchase,
        addSuperProject, deleteSuperProject, completeSuperProject,
        startNewHabitChallenge, logHabitChallenge, clearHabitChallenge,
        getPointsInDateRange, getNetPointsInDateRange, getTaskStats, getOverdueTasksSummary,
        applyManualPenalty, postponeTaskToTomorrow,
        addRoutine, deleteRoutine, restoreRoutines, addSelectedRoutinesToTomorrow,
        updateSettings, resetData,
        addRewardCode, redeemRewardCode, deleteRewardCode,
        getModifiedPoints, takeLoan, repayLoan,
        addVocabularyList, getVocabularyReviewItems, recordVocabularyReview, getVocabularyByBatchId, deleteVocabularyBatch, starWord, unstarWord,
        getReviewTasksForDate, addExam, deleteExam
    ]);

    return <VictoryLogContext.Provider value={value}>{children}</VictoryLogContext.Provider>;
};

export const VictoryLogProvider = ({ children }: { children: ReactNode }) => {
    return <VictoryLogProviderWithoutMemo>{children}</VictoryLogProviderWithoutMemo>;
}

export const useVictoryLog = () => {
  const context = useContext(VictoryLogContext);
  if (context === undefined) {
    throw new Error('useVictoryLog must be used within a VictoryLogProvider');
  }
  return context;
};
