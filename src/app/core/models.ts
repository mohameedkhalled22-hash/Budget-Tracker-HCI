export interface Transaction { id?: string; description: string; category: string; amount: number; date: string; type: 'income' | 'expense'; recurring: boolean; }
export interface Budget { id?: string; category: string; limit: number; month: string; }
export interface Goal { id?: string; name: string; target: number; saved: number; date: string; }
export const expenseCategories = ['Food', 'Transport', 'Rent', 'Shopping', 'Bills', 'Education', 'Other'];
export const incomeCategories = ['Salary', 'Freelance', 'Allowance', 'Other'];
export function today(): string { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export function currentMonth(): string { return today().slice(0,7); }
export function total(items: Transaction[], type: 'income' | 'expense'): number { return items.filter(t => t.type === type).reduce((s,t)=>s+t.amount,0); }
export function percentage(value: number, max: number): number { return max > 0 ? Math.min(100, Math.max(0, value / max * 100)) : 0; }
