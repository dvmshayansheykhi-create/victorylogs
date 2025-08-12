
"use client";

import AppLayout from "@/components/app-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useVictoryLog } from "@/hooks/use-victory-log";
import { Archive, ArrowDownUp, Coins, ShoppingCart, Star, Trash2, CalendarCheck, ShieldCheck, Zap } from "lucide-react";
import Image from "next/image";
import { useMemo, useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ShopItem, Currency, Purchase } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

type SortOption = "newest" | "oldest" | "price-asc" | "price-desc";

export default function ShopPage() {
    const { data, buyShopItem, deleteShopItem, loading, buyLeave, deletePurchase } = useVictoryLog();
    const { toast } = useToast();
    const [sortOrder, setSortOrder] = useState<SortOption>("newest");
    const [standardLeaveDays, setStandardLeaveDays] = useState(1);
    const [fullLeaveDays, setFullLeaveDays] = useState(1);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const handleBuy = (item: ShopItem, currency: Currency) => {
        const success = buyShopItem(item, currency);
        if(success) {
            toast({
                title: "خرید موفق",
                description: `آیتم "${item.name}" با موفقیت خریداری شد.`,
            });
        } else {
            toast({
                title: "موجودی ناکافی",
                description: `شما ${currency === 'points' ? 'امتیاز' : 'سکه'} کافی برای خرید "${item.name}" را ندارید.`,
                variant: "destructive",
            });
        }
    }
    
    const handleLeavePurchase = (type: 'standard' | 'full') => {
        const days = type === 'standard' ? standardLeaveDays : fullLeaveDays;
        buyLeave(type, days);
    }

    const handleDelete = (itemId: string) => {
        deleteShopItem(itemId);
        toast({
            title: "آیتم حذف شد",
            description: "آیتم مورد نظر از فروشگاه حذف شد.",
        });
    }

    const sortedShopItems = useMemo(() => {
        if (!isClient) return [];
        return [...data.shopItems]
            .sort((a, b) => {
             const priceA = a.pricePoints || a.priceCoins || 0;
             const priceB = b.pricePoints || b.priceCoins || 0;
             switch (sortOrder) {
                case 'newest':
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'oldest':
                    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                case 'price-desc':
                    return priceB - priceA;
                case 'price-asc':
                    return priceA - priceB;
                default:
                    return 0;
            }
        });
    }, [data.shopItems, sortOrder, isClient]);
    
    const purchaseHistory = useMemo(() => {
        if (!isClient) return [];
        return [...data.purchases].reverse();
    }, [data.purchases, isClient]);

    const renderShopSkeletons = () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
                <Card key={i} className="flex flex-col">
                    <Skeleton className="aspect-square w-full" />
                    <div className="p-4 flex flex-col flex-grow">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-full mb-4" />
                        <div className="flex flex-col gap-2 mt-auto">
                           <Skeleton className="h-9 w-full" />
                           <Skeleton className="h-9 w-full" />
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    );

    return (
        <AppLayout>
            <main className="flex-1 space-y-4 p-4 md:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="text-2xl font-bold tracking-tight">فروشگاه جوایز</h2>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/10 border border-primary/20">
                            <Star className="h-6 w-6 text-primary" />
                             {loading || !isClient ? (
                                <Skeleton className="h-6 w-12" />
                            ) : (
                                <span className="text-xl font-bold">{data.points.toLocaleString('en-US')}</span>
                            )}
                            <span className="text-muted-foreground">امتیاز</span>
                        </div>
                        <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-400/10 border border-amber-400/20">
                            <Coins className="h-6 w-6 text-amber-500" />
                            {loading || !isClient ? (
                                <Skeleton className="h-6 w-12" />
                            ) : (
                                <span className="text-xl font-bold">{data.coins.toLocaleString('en-US')}</span>
                            )}
                            <span className="text-muted-foreground">سکه</span>
                        </div>
                    </div>
                </div>

                <Tabs defaultValue="items" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="items"><ShoppingCart className="me-2" /> آیتم‌های موجود</TabsTrigger>
                        <TabsTrigger value="history"><Archive className="me-2" /> خریداری شده ها</TabsTrigger>
                    </TabsList>
                    <TabsContent value="items">
                        <div className="grid grid-cols-1 mb-6">
                            <Card className="border-blue-500 bg-blue-500/5">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-blue-800 dark:text-blue-300">
                                        <CalendarCheck />
                                        خرید مرخصی
                                    </CardTitle>
                                    <CardDescription>معافیت از جریمه وظایف روزانه.</CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                    <div className="p-3 rounded-lg bg-background/50 space-y-2">
                                        <h3 className="font-semibold text-center">استاندارد</h3>
                                        <p className="text-xs text-muted-foreground text-center">معافیت از جریمه وظایف.</p>
                                        <p className="font-semibold text-center text-sm">{(1000).toLocaleString('en-US')} امتیاز / روز</p>
                                        <div className="flex items-center justify-center gap-2">
                                            <Label htmlFor="standard-leave-days" className="whitespace-nowrap text-xs">تعداد:</Label>
                                            <Input
                                                id="standard-leave-days"
                                                type="number"
                                                min="1"
                                                value={standardLeaveDays}
                                                onChange={(e) => setStandardLeaveDays(Math.max(1, parseInt(e.target.value) || 1))}
                                                className="w-16 h-8"
                                            />
                                        </div>
                                        <Button onClick={() => handleLeavePurchase('standard')} className="w-full h-9" disabled={!isClient || data.points < standardLeaveDays * 1000}>
                                            خرید
                                        </Button>
                                    </div>
                                    <div className="p-3 rounded-lg bg-background/50 space-y-2">
                                        <h3 className="font-semibold text-center">کامل</h3>
                                        <p className="text-xs text-muted-foreground text-center">معافیت از وظایف و چالش‌ها.</p>
                                        <p className="font-semibold text-center text-sm">{(5000).toLocaleString('en-US')} امتیاز / روز</p>
                                        <div className="flex items-center justify-center gap-2">
                                            <Label htmlFor="full-leave-days" className="whitespace-nowrap text-xs">تعداد:</Label>
                                            <Input
                                                id="full-leave-days"
                                                type="number"
                                                min="1"
                                                value={fullLeaveDays}
                                                onChange={(e) => setFullLeaveDays(Math.max(1, parseInt(e.target.value) || 1))}
                                                className="w-16 h-8"
                                            />
                                        </div>
                                        <Button onClick={() => handleLeavePurchase('full')} className="w-full h-9" disabled={!isClient || data.points < fullLeaveDays * 5000}>
                                            خرید
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>


                        <Card>
                            <CardHeader className="sm:flex-row sm:items-center sm:justify-between">
                                 <div>
                                    <CardTitle>آیتم‌های قابل خرید</CardTitle>
                                    <CardDescription className="text-center">جوایز خود را با امتیازات و سکه های کسب شده بخرید.</CardDescription>
                                </div>
                                 <Select value={sortOrder} onValueChange={(value) => setSortOrder(value as SortOption)}>
                                    <SelectTrigger className="w-[180px] mt-2 sm:mt-0">
                                        <ArrowDownUp className="me-2 h-4 w-4"/>
                                        <SelectValue placeholder="مرتب سازی" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="newest">جدیدترین</SelectItem>
                                        <SelectItem value="oldest">قدیمی‌ترین</SelectItem>
                                        <SelectItem value="price-desc">بیشترین قیمت</SelectItem>
                                        <SelectItem value="price-asc">کمترین قیمت</SelectItem>
                                    </SelectContent>
                                </Select>
                            </CardHeader>
                            <CardContent>
                                {loading || !isClient ? renderShopSkeletons() : sortedShopItems.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {sortedShopItems.map(item => (
                                        <Card key={item.id} className="flex flex-col relative group overflow-hidden text-center">
                                             <Button 
                                                variant="destructive" 
                                                size="icon" 
                                                className="absolute top-2 end-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                                onClick={() => handleDelete(item.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                            <div className="aspect-square relative w-full bg-muted">
                                                <Image src={item.image} alt={item.name} fill className="object-cover" data-ai-hint="reward item" />
                                            </div>
                                            <div className="p-4 flex flex-col flex-grow">
                                                <h3 className="font-semibold text-lg">{item.name}</h3>
                                                <p className="text-sm text-muted-foreground mt-1 flex-grow">{item.description}</p>
                                                <div className="flex justify-between items-center mt-4">
                                                    <div className="flex flex-col gap-2 w-full">
                                                        {item.pricePoints && (
                                                              <Button size="sm" onClick={() => handleBuy(item, 'points')} disabled={data.points < item.pricePoints}>
                                                                <Star className="me-2 h-4 w-4" />
                                                                خرید با {item.pricePoints.toLocaleString('en-US')} امتیاز
                                                            </Button>
                                                        )}
                                                        {item.priceCoins && (
                                                              <Button size="sm" variant="secondary" className="bg-amber-400/20 text-amber-600 hover:bg-amber-400/30" onClick={() => handleBuy(item, 'coins')} disabled={data.coins < item.priceCoins}>
                                                                <Coins className="me-2 h-4 w-4" />
                                                                خرید با {item.priceCoins.toLocaleString('en-US')} سکه
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-12 text-muted-foreground">
                                        <ShoppingCart className="mx-auto h-12 w-12" />
                                        <p className="mt-4">فروشگاه خالی است. از صفحه تنظیمات آیتم جدید اضافه کنید.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="history">
                        <Card>
                           <CardHeader>
                               <CardTitle>تاریخچه خریدها</CardTitle>
                               <CardDescription className="text-center">لیست جوایزی که تا به حال کسب کرده‌اید.</CardDescription>
                           </CardHeader>
                           <CardContent className="space-y-2">
                               {isClient && purchaseHistory.length > 0 ? (
                                <div className="divide-y divide-border rounded-md border">
                                    {purchaseHistory.map((p: Purchase) => (
                                    <div key={p.id} className="flex items-center justify-between p-3 text-center">
                                        <div className="flex items-center gap-3">
                                            <div className="relative h-12 w-12 rounded-md overflow-hidden bg-muted">
                                            {p.itemImage ? <Image src={p.itemImage} alt={p.itemName} fill className="object-cover"/> : <ShoppingCart className="h-6 w-6 text-muted-foreground m-auto"/>}
                                            </div>
                                            <div>
                                                <p className="font-semibold">{p.itemName || 'آیتم حذف شده'}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {new Date(p.date).toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric'})}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className={cn("text-sm font-medium flex items-center gap-1", p.currency === 'points' ? 'text-primary' : 'text-amber-600')}>
                                                -{p.priceAtPurchase?.toLocaleString('en-US')} 
                                                {p.currency === 'points' ? <Star className="h-4 w-4" /> : <Coins className="h-4 w-4" />}
                                            </div>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deletePurchase(p.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    ))}
                                </div>
                               ) : (
                                <div className="text-center py-12 text-muted-foreground">
                                    <Archive className="mx-auto h-12 w-12" />
                                    <p className="mt-4">هنوز خریدی انجام نشده است.</p>
                                </div>
                               )}
                           </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </main>
        </AppLayout>
    );
}
