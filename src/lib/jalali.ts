
"use client";
// This is a simplified implementation of Jalali date conversion.
// Based on the logic from jalaali-js library.

function div(a: number, b: number) {
  return Math.floor(a / b)
}

function mod(a: number, b: number) {
  return a - Math.floor(a / b) * b
}

const G_DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const J_DAYS_IN_MONTH = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29]

export function toJalaali(gy: number, gm: number, gd: number) {
  let g_day_no = G_DAYS_IN_MONTH.slice(0, gm - 1).reduce((acc, days) => acc + days, 0) + gd;
  let jy = gy - 621;
  const isGregorianLeap = gy % 4 === 0 && (gy % 100 !== 0 || gy % 400 === 0);
  const isJalaliLeap = (jy - 1) % 4 === 3;

  if (isGregorianLeap && gm > 2) {
    g_day_no++;
  }

  let j_day_of_year;
  if (g_day_no > 79) {
    j_day_of_year = g_day_no - 79;
    if (j_day_of_year <= 186) {
      // It's in the first 6 months of the Jalali year
    } else {
      // After the first 6 months
    }
  } else {
    if (isJalaliLeap) {
        jy--;
        j_day_of_year = g_day_no + 287;
    } else {
        jy--;
        j_day_of_year = g_day_no + 286;
    }
  }

  let jm = 1;
  while (jm <= 12 && j_day_of_year > J_DAYS_IN_MONTH[jm - 1]) {
    j_day_of_year -= J_DAYS_IN_MONTH[jm - 1];
    jm++;
  }
  
  if (jm === 12 && j_day_of_year > 29 && !isLeapJalaali(jy)) {
      j_day_of_year = 29;
  }

  const jd = j_day_of_year;
  return { jy, jm, jd };
}

export function toGregorian(jy: number, jm: number, jd: number) {
  let gy = jy + 621
  const j_day_of_year =
    J_DAYS_IN_MONTH.slice(0, jm - 1).reduce((acc, days) => acc + days, 0) + jd
  const j_leap = isLeapJalaali(jy)
  
  const marchDay = j_leap ? 20 : 21;

  let g_day_of_year = j_day_of_year + 79;
  
  const g_leap = gy % 4 === 0 && (gy % 100 !== 0 || gy % 400 === 0);

  if(g_leap) {
    if(g_day_of_year > 366) {
        g_day_of_year -= 366;
        gy++;
    }
  } else {
     if(g_day_of_year > 365) {
        g_day_of_year -= 365;
        gy++;
    }
  }


  let gm = 1
  while (gm <= 12 && g_day_of_year > G_DAYS_IN_MONTH[gm - 1] + (gm === 2 && g_leap ? 1 : 0)) {
    g_day_of_year -= G_DAYS_IN_MONTH[gm - 1] + (gm === 2 && g_leap ? 1 : 0)
    gm += 1
  }

  const gd = g_day_of_year
  return { gy, gm, gd }
}

export function isLeapJalaali(jy: number) {
    return jy % 33 % 4 - 1 == Math.floor(jy % 33 * 0.05)
}

export function jalaaliMonthLength(jy: number, jm: number) {
  if (jm <= 6) return 31
  if (jm <= 11) return 30
  if (isLeapJalaali(jy)) return 30
  return 29
}

export const JALALI_MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];

export const JALALI_WEEKDAY_NAMES = [
  'ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'
];

export const GREGORIAN_WEEKDAY_NAMES_PERSIAN = [
    'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'
];
