
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import {
  toJalaali,
  toGregorian,
  jalaaliMonthLength,
  JALALI_MONTH_NAMES,
  JALALI_WEEKDAY_NAMES,
} from '@/lib/jalali';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';
import { JALALI_HOLIDAYS_1403, JALALI_HOLIDAYS_1404, JALALI_HOLIDAYS_1405 } from '@/lib/constants';

interface JalaliCalendarProps {
  selected?: Date;
  onSelect: (date: Date) => void;
  tasks?: Task[];
}

export function JalaliCalendar({ selected, onSelect, tasks = [] }: JalaliCalendarProps) {
  const [currentView, setCurrentView] = useState(selected || new Date());
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
      if(selected) {
          setCurrentView(selected);
      }
  }, [selected]);

  const currentJalali = toJalaali(
    currentView.getFullYear(),
    currentView.getMonth() + 1,
    currentView.getDate()
  );

  const { jy, jm } = currentJalali;
  
  const disablePrev = jy <= 1404 && jm === 1;
  const disableNext = jy >= 1405 && jm === 12;

  const handlePrevMonth = () => {
      if(disablePrev) return;
    setCurrentView((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    if(disableNext) return;
    setCurrentView((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };

  const handleDayClick = (day: number) => {
    const { gy, gm, gd } = toGregorian(jy, jm, day);
    // Use UTC to prevent timezone shifts that can cause off-by-one day errors.
    const newSelectedDate = new Date(Date.UTC(gy, gm - 1, gd));
    onSelect(newSelectedDate);
  };
  
  const handleGoToToday = () => {
      const today = new Date();
      onSelect(today);
      setCurrentView(today);
  }

  const monthLength = jalaaliMonthLength(jy, jm);
  const firstDayOfMonthGregorian = toGregorian(jy, jm, 1);
  const firstDayOfMonthDate = new Date(
    firstDayOfMonthGregorian.gy,
    firstDayOfMonthGregorian.gm - 1,
    firstDayOfMonthGregorian.gd
  );
  const startDayOfWeek = (firstDayOfMonthDate.getDay() + 1) % 7; // 0 for Saturday

  const days = Array.from({ length: monthLength }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: startDayOfWeek });

  const holidaysForYear = 
      jy === 1403 ? JALALI_HOLIDAYS_1403 :
      jy === 1404 ? JALALI_HOLIDAYS_1404 :
      jy === 1405 ? JALALI_HOLIDAYS_1405 : {};

  const officialHolidaysForMonth = (holidaysForYear as any)[jm] || [];

  if (!isClient) {
      return <div className="p-1 h-[340px]"></div>; // or a skeleton loader
  }

  return (
    <div className="p-1">
      <div className="flex justify-between items-center mb-4">
        <Button variant="ghost" size="icon" onClick={handlePrevMonth} disabled={disablePrev}>
          <ChevronRight className="h-5 w-5" />
        </Button>
        <div className="text-center">
            <div className="text-lg font-semibold">
              {JALALI_MONTH_NAMES[jm - 1]} {jy}
            </div>
             <Button variant="link" className="text-sm text-primary h-auto p-0" onClick={handleGoToToday}>
                امروز
            </Button>
        </div>
        <Button variant="ghost" size="icon" onClick={handleNextMonth} disabled={disableNext}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
      </div>
      <div className="grid grid-cols-7 border-t border-s border-border">
        {JALALI_WEEKDAY_NAMES.map((day) => (
          <div key={day} className="text-center text-sm font-medium text-muted-foreground p-2 border-b border-e border-border">
            {day}
          </div>
        ))}
        {emptyDays.map((_, i) => (
          <div key={`empty-${i}`} className="border-b border-e border-border" />
        ))}
        {days.map((day) => {
          const gDateToday = new Date();
          const todayJalali = toJalaali(gDateToday.getFullYear(), gDateToday.getMonth() + 1, gDateToday.getDate());
          const isToday = jy === todayJalali.jy && jm === todayJalali.jm && day === todayJalali.jd;
          
          const isSelected = selected &&
            jy === toJalaali(selected.getUTCFullYear(), selected.getUTCMonth() + 1, selected.getUTCDate()).jy &&
            jm === toJalaali(selected.getUTCFullYear(), selected.getUTCMonth() + 1, selected.getUTCDate()).jm &&
            day === toJalaali(selected.getUTCFullYear(), selected.getUTCMonth() + 1, selected.getUTCDate()).jd;
            
          const gDate = toGregorian(jy, jm, day);
          const date = new Date(Date.UTC(gDate.gy, gDate.gm - 1, gDate.gd));
          const dayOfWeek = date.getUTCDay();
          // In UTC, Sunday is 0, ... Saturday is 6. Let's say Friday is the weekend.
          // Day map: 0:Sun, 1:Mon, 2:Tue, 3:Wed, 4:Thu, 5:Fri, 6:Sat
          // Persian map: 0:Sat, 1:Sun, ... 5:Thu, 6:Fri -> Our startDayOfWeek is based on this
          // The getDay() on a Gregorian date gives Sunday as 0. Our Persian week starts on Saturday.
          // Correct mapping from Gregorian getDay(): (d+1)%7. So Sat is 0. Friday is 6.
          const isWeekend = ((date.getUTCDay() + 1) % 7) === 6; // Friday
          const isOfficialHoliday = officialHolidaysForMonth.includes(day);

          return (
             <div
                key={day}
                className={cn(
                    "flex items-center justify-center h-12 text-base border-b border-e border-border cursor-pointer transition-colors",
                    "hover:bg-accent hover:text-accent-foreground",
                    isSelected && "bg-primary text-primary-foreground hover:bg-primary/90",
                    isOfficialHoliday && !isSelected && "bg-blue-900/50 hover:bg-blue-900/60",
                    (isWeekend || isOfficialHoliday) && !isSelected && "text-red-500",
                    isToday && !isSelected && "border-2 border-primary"
                )}
                onClick={() => handleDayClick(day)}
              >
                <span>{day.toLocaleString('en-US')}</span>
              </div>
          );
        })}
      </div>
    </div>
  );
}
