// Date utility functions for safe date handling
export class DateUtils {
  /**
   * Safely creates a Date object and validates it
   */
  static createSafeDate(dateInput: string | Date | number): Date | null {
    try {
      const date = new Date(dateInput);
      return isNaN(date.getTime()) ? null : date;
    } catch (error) {
      console.warn('Invalid date input:', dateInput, error);
      return null;
    }
  }

  /**
   * Safely formats a date to ISO string
   */
  static toISOString(dateInput: string | Date | number): string | null {
    const date = this.createSafeDate(dateInput);
    return date ? date.toISOString() : null;
  }

  /**
   * Safely formats a date to locale date string
   */
  static toLocaleDateString(dateInput: string | Date | number): string {
    const date = this.createSafeDate(dateInput);
    return date ? date.toLocaleDateString() : 'Invalid Date';
  }

  /**
   * Safely formats a date to locale string
   */
  static toLocaleString(dateInput: string | Date | number): string {
    const date = this.createSafeDate(dateInput);
    return date ? date.toLocaleString() : 'Invalid Date';
  }

  /**
   * Safely gets the time value of a date
   */
  static getTime(dateInput: string | Date | number): number | null {
    const date = this.createSafeDate(dateInput);
    return date ? date.getTime() : null;
  }

  /**
   * Safely compares two dates
   */
  static compareDates(date1: string | Date | number, date2: string | Date | number): number {
    const time1 = this.getTime(date1);
    const time2 = this.getTime(date2);
    
    if (time1 === null && time2 === null) return 0;
    if (time1 === null) return 1; // Put invalid dates at the end
    if (time2 === null) return -1;
    
    return time1 - time2;
  }

  /**
   * Safely filters dates within a range
   */
  static isDateInRange(dateInput: string | Date | number, startDate: Date, endDate: Date): boolean {
    const date = this.createSafeDate(dateInput);
    if (!date) return false;
    
    return date >= startDate && date <= endDate;
  }

  /**
   * Safely gets month string (YYYY-MM format)
   */
  static getMonthString(dateInput: string | Date | number): string | null {
    const isoString = this.toISOString(dateInput);
    return isoString ? isoString.slice(0, 7) : null;
  }

  /**
   * Safely gets date string (YYYY-MM-DD format)
   */
  static getDateString(dateInput: string | Date | number): string | null {
    const isoString = this.toISOString(dateInput);
    return isoString ? isoString.slice(0, 10) : null;
  }

  /**
   * Gets the effective business date based on current time
   * After 12 PM, business date rolls over to yesterday
   * This is useful for sales reporting where business day ends at noon
   */
  static getEffectiveBusinessDate(): string {
    const now = new Date();
    const currentHour = now.getHours();
    
    // If it's after 12 PM (noon), use yesterday as business date
    if (currentHour >= 12) {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      return yesterday.toISOString().split('T')[0];
    }
    
    // If it's before 12 PM, use today as business date
    return now.toISOString().split('T')[0];
  }

  /**
   * Gets the effective business date for a specific date
   * After 12 PM, business date rolls over to the previous day
   */
  static getEffectiveBusinessDateForDate(dateInput: string | Date | number): string {
    const date = this.createSafeDate(dateInput);
    if (!date) return this.getEffectiveBusinessDate();
    
    const hour = date.getHours();
    
    // If it's after 12 PM (noon), use previous day as business date
    if (hour >= 12) {
      const previousDay = new Date(date);
      previousDay.setDate(previousDay.getDate() - 1);
      return previousDay.toISOString().split('T')[0];
    }
    
    // If it's before 12 PM, use same day as business date
    return date.toISOString().split('T')[0];
  }

  /**
   * Checks if current time is in the afternoon (after 12 PM)
   */
  static isAfternoon(): boolean {
    const now = new Date();
    return now.getHours() >= 12;
  }

  /**
   * Gets the business day label (Today/Yesterday) based on effective business date
   */
  static getBusinessDayLabel(): string {
    const effectiveDate = this.getEffectiveBusinessDate();
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    if (effectiveDate === today) {
      return 'Today';
    } else if (effectiveDate === yesterday) {
      return 'Yesterday';
    } else {
      return 'Business Day';
    }
  }
}

export default DateUtils;
