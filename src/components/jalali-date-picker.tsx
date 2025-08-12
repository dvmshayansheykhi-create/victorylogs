
"use client";

import * as React from "react"
import { format as formatDate } from "date-fns-jalali"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { JalaliCalendar } from "./jalali-calendar";
import { toGregorian, toJalaali } from "@/lib/jalali";


interface JalaliDatePickerProps {
  value?: Date | string;
  onChange: (date?: Date) => void;
  placeholder?: string;
}

export function JalaliDatePicker({ value, onChange, placeholder }: JalaliDatePickerProps) {
    const [popoverOpen, setPopoverOpen] = React.useState(false);

    const selectedDate = value ? new Date(value) : undefined;

    const handleSelect = (newDate: Date) => {
        onChange(newDate);
        setPopoverOpen(false);
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const text = e.target.value;
        const parts = text.split('/');
        if (parts.length === 3) {
            const [year, month, day] = parts.map(Number);
            if (!isNaN(year) && !isNaN(month) && !isNaN(day) && year > 1300 && month > 0 && month <= 12 && day > 0 && day <= 31) {
                 try {
                    const { gy, gm, gd } = toGregorian(year, month, day);
                    const newValidDate = new Date(Date.UTC(gy, gm - 1, gd));
                    if (newValidDate && !isNaN(newValidDate.getTime())) {
                       onChange(newValidDate);
                    } else {
                       onChange(undefined);
                    }
                 } catch (error) {
                    onChange(undefined);
                 }
            } else {
                 onChange(undefined);
            }
        } else if(text === "") {
             onChange(undefined);
        }
    };
    
    // Format the date for display, correctly handling the UTC date.
    const displayValue = selectedDate 
        ? formatDate(selectedDate, "yyyy/MM/dd", { useUTC: true })
        : "";

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
          <div className="relative">
             <CalendarIcon className="absolute end-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
             <Input
                type="text"
                placeholder={placeholder || "yyyy/MM/dd"}
                value={displayValue}
                onChange={handleInputChange}
                className={cn(
                    "w-full justify-start text-left font-normal pe-8",
                    !selectedDate && "text-muted-foreground"
                )}
            />
          </div>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <JalaliCalendar
            selected={selectedDate}
            onSelect={handleSelect}
        />
      </PopoverContent>
    </Popover>
  )
}
