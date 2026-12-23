
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { DataService } from '../core/data.service';
import {
  Transaction,
  expenseCategories,
  incomeCategories,
  today,
  currentMonth,
  total
} from '../core/models';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

import { PageHeaderComponent } from '../shared/page-header/page-header.component';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [
    PageHeaderComponent,
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTableModule
  ],
  templateUrl: './transactions.component.html',
  styleUrl: './transactions.component.css'
})

export class TransactionsComponent implements OnInit {

  private fb = inject(FormBuilder);
  private data = inject(DataService);
  private route = inject(ActivatedRoute);

  income = this.route.snapshot.data['type'] === 'income';

  get type(): 'income' | 'expense' {
    return this.income ? 'income' : 'expense';
  }

  get categories() {
    return this.income ? incomeCategories : expenseCategories;
  }

  displayedColumns = ['description', 'amount', 'date', 'actions'];

  rows: Transaction[] = [];
  editing = '';
  error = '';
  busy = false;

  categoryFilter = this.fb.nonNullable.control('');

  form = this.fb.nonNullable.group({
    description: ['', Validators.required],
    category: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(.01)]],
    date: [today(), Validators.required],
    recurring: [false]
  });

  get filtered() {
    return this.rows.filter(
      t => !this.categoryFilter.value ||
      t.category === this.categoryFilter.value
    );
  }

  get monthlyTotal() {
    return total(
      this.rows.filter(t => t.date.startsWith(currentMonth())),
      this.type
    );
  }

  ngOnInit() {
    void this.load();
  }

  async load() {
    try {
      this.rows = (await this.data.transactions())
        .filter(t => t.type === this.type)
        .sort((a, b) => b.date.localeCompare(a.date));
    } catch (e) {
      this.error = 'Could not load transactions.';
    }
  }

  edit(row: Transaction) {
    this.editing = row.id || '';

    this.form.setValue({
      description: row.description,
      category: row.category,
      amount: row.amount,
      date: row.date,
      recurring: row.recurring
    });
  }

  reset() {
    this.editing = '';

    this.form.reset({
      description: '',
      category: '',
      amount: 0,
      date: today(),
      recurring: false
    });
  }

  async save() {
    this.error = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error = 'Complete all fields with a positive amount.';
      return;
    }

    this.busy = true;

    try {
      await this.data.saveTransaction({
        ...this.form.getRawValue(),
        type: this.type,
        ...(this.editing ? { id: this.editing } : {})
      });

      this.reset();
      await this.load();

    } catch (e) {
      this.error = 'Could not save this record.';

    } finally {
      this.busy = false;
    }
  }

  async remove(row: Transaction) {
    if (!row.id || !confirm('Delete this record?')) return;

    try {
      await this.data.deleteTransaction(row.id);

      if (this.editing === row.id) {
        this.reset();
      }

      await this.load();

    } catch (e) {
      this.error = 'Could not delete this record.';
    }
  }
}
