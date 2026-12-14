import type { Category, CostHistory, ReminderItem, Tip, Vehicle } from '../types';
import categoriesJson from './categories.json';
import costsJson from './costs.json';
import remindersJson from './reminders.json';
import tipsJson from './tips.json';
import vehicleJson from './vehicle.json';

// JSON is typed as plain strings; the casts narrow ids/categories to their unions.
export const vehicle: Vehicle = vehicleJson;
export const categories = categoriesJson as Category[];
export const reminders = remindersJson as ReminderItem[];
export const tips: Tip[] = tipsJson;
export const costHistory: CostHistory = costsJson;
