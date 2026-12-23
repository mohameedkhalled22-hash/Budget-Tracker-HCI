
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DataService } from '../core/data.service';
import {
  Transaction, Budget, Goal,
  currentMonth, total, percentage
} from '../core/models';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatDividerModule,
    MatTableModule,
    MatIconModule
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {

  private data = inject(DataService);
  private fb = inject(FormBuilder);

  month = this.fb.nonNullable.control(currentMonth());

  transactions: Transaction[] = [];
  budgets: Budget[] = [];
  goals: Goal[] = [];

  error = '';

  budgetColumns = ['category', 'limit', 'actual', 'variance'];

  get rows() {
    return this.transactions.filter(
      t => t.date.startsWith(this.month.value)
    );
  }

  get income() {
    return total(this.rows, 'income');
  }

  get expenses() {
    return total(this.rows, 'expense');
  }

  get monthlyBudgets() {
    return this.budgets.filter(
      b => b.month === this.month.value
    );
  }

  get categories() {
    const grouped: Record<string, number> = {};

    for (const t of this.rows.filter(t => t.type === 'expense')) {
      grouped[t.category] = (grouped[t.category] || 0) + t.amount;
    }

    return Object.entries(grouped)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);
  }

  get history() {
    const [year, month] = (this.month.value || currentMonth())
      .split('-')
      .map(Number);

    return Array.from({ length: 6 }, (_, i) => {

      const d = new Date(year, month - 1 - 5 + i, 1);

      const key =
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

      const rows = this.transactions.filter(
        t => t.date.startsWith(key)
      );

      return {
        month: d.toLocaleDateString('en', { month: 'short' }),
        income: total(rows, 'income'),
        expenses: total(rows, 'expense')
      };
    });
  }

  height(n: number) {
    const max = Math.max(
      1,
      ...this.history.flatMap(m => [m.income, m.expenses])
    );

    return percentage(n, max) * 0.9;
  }

  pct(n: number, max: number) {
    return percentage(n, max);
  }

  spending(b: Budget) {
    return this.rows
      .filter(t => t.type === 'expense' && t.category === b.category)
      .reduce((s, t) => s + t.amount, 0);
  }

  async ngOnInit() {
    try {
      [
        this.transactions,
        this.budgets,
        this.goals
      ] = await Promise.all([
        this.data.transactions(),
        this.data.budgets(),
        this.data.goals()
      ]);

    } catch (e) {
      this.error = 'Could not load report.';
    }
  }

  download() {

    const rows: (string | number)[][] = [
      ['Monthly financial report', this.month.value],
      ['Income', this.income],
      ['Expenses', this.expenses],
      ['Balance', this.income - this.expenses],
      [],
      ['Category', 'Budget', 'Actual', 'Variance'],

      ...this.monthlyBudgets.map(b => [
        b.category,
        b.limit,
        this.spending(b),
        b.limit - this.spending(b)
      ]),

      [],
      ['Savings goal', 'Saved', 'Target'],

      ...this.goals.map(g => [
        g.name,
        g.saved,
        g.target
      ])
    ];

    const csv = rows.map(r =>
      r.map(v => {

        let s = String(v);

        if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) {
          s = "'" + s;
        }

        return '"' + s.replace(/"/g, '""') + '"';

      }).join(',')
    ).join('\n');

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv;charset=utf-8' })
    );

    const a = document.createElement('a');

    a.href = url;
    a.download = `budget-report-${this.month.value}.csv`;
    a.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
