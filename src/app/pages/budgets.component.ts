
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DataService } from '../core/data.service';
import { Budget, Transaction, expenseCategories, currentMonth, percentage } from '../core/models';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';

import { PageHeaderComponent } from '../shared/page-header/page-header.component';

@Component({
  selector: 'app-budgets',
  standalone: true,
  imports: [
    PageHeaderComponent,
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule
  ],
  templateUrl: './budgets.component.html',
  styleUrl: './budgets.component.css'
})

export class BudgetsComponent implements OnInit {

  private fb = inject(FormBuilder);
  private data = inject(DataService);

  categories = expenseCategories;

  budgets: Budget[] = [];
  transactions: Transaction[] = [];

  month = this.fb.nonNullable.control(currentMonth());

  editing = '';
  error = '';
  busy = false;

  form = this.fb.nonNullable.group({
    category: ['', Validators.required],
    limit: [0, [Validators.required, Validators.min(0.01)]],
    month: [currentMonth(), Validators.required]
  });

  get visible() {
    return this.budgets.filter(b => b.month === this.month.value);
  }

  get limit() {
    return this.visible.reduce((s, b) => s + b.limit, 0);
  }

  get used() {
    return this.visible.reduce((s, b) => s + this.spending(b), 0);
  }

  spending(b: Budget) {
    return this.transactions
      .filter(t =>
        t.type === 'expense' &&
        t.category === b.category &&
        t.date.startsWith(b.month)
      )
      .reduce((s, t) => s + t.amount, 0);
  }

  pct(b: Budget) {
    return percentage(this.spending(b), b.limit);
  }

  ngOnInit() {
    void this.load();
  }

  async load() {
    try {
      [this.budgets, this.transactions] = await Promise.all([
        this.data.budgets(),
        this.data.transactions()
      ]);
    } catch (e) {
      this.error = 'Could not load budgets.';
    }
  }

  edit(b: Budget) {
    this.editing = b.id || '';

    this.form.setValue({
      category: b.category,
      limit: b.limit,
      month: b.month
    });
  }

  reset() {
    this.editing = '';

    this.form.reset({
      category: '',
      limit: 0,
      month: this.month.value
    });
  }

  async save() {
    this.error = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error = 'Select a category, month and positive limit.';
      return;
    }

    const b = this.form.getRawValue();

    if (this.budgets.some(x =>
      x.id !== this.editing &&
      x.category === b.category &&
      x.month === b.month
    )) {
      this.error = 'A budget already exists for this category and month.';
      return;
    }

    this.busy = true;

    try {
      await this.data.saveBudget({
        ...b,
        ...(this.editing ? { id: this.editing } : {})
      });

      this.month.setValue(b.month);
      this.reset();

      await this.load();

    } catch (e) {
      this.error = 'Could not save budget.';
    } finally {
      this.busy = false;
    }
  }

  async remove(b: Budget) {
    if (!b.id || !confirm('Delete this budget?')) return;

    try {
      await this.data.deleteBudget(b.id);

      if (this.editing === b.id) {
        this.reset();
      }

      await this.load();

    } catch (e) {
      this.error = 'Could not delete budget.';
    }
  }
}
