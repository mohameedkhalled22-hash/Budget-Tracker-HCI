
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DataService } from '../core/data.service';
import {
  Transaction,
  Budget,
  Goal,
  currentMonth,
  total,
  percentage
} from '../core/models';

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';

import { PageHeaderComponent } from '../shared/page-header/page-header.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    PageHeaderComponent,
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatProgressBarModule,
    MatTableModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})

export class DashboardComponent implements OnInit {

  private data = inject(DataService);

  transactions: Transaction[] = [];
  budgets: Budget[] = [];
  goals: Goal[] = [];

  error = '';

  displayedColumns = [
    'description',
    'category',
    'amount',
    'date'
  ];

  get monthly() {
    return this.transactions.filter(
      t => t.date.startsWith(currentMonth())
    );
  }

  get income() {
    return total(this.monthly, 'income');
  }

  get expenses() {
    return total(this.monthly, 'expense');
  }

  get monthlyBudgets() {
    return this.budgets.filter(
      b => b.month === currentMonth()
    );
  }

  get recent() {
    return [...this.transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }

  spending(b: Budget) {
    return this.monthly
      .filter(
        t => t.type === 'expense' &&
        t.category === b.category
      )
      .reduce((s, t) => s + t.amount, 0);
  }

  pct(b: Budget) {
    return percentage(this.spending(b), b.limit);
  }

  goalPct(g: Goal) {
    return percentage(g.saved, g.target);
  }

  bar(n: number) {
    return percentage(
      n,
      Math.max(this.income, this.expenses, 1)
    ) * 0.75;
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
      this.error = 'Could not load financial data.';
    }
  }
}
