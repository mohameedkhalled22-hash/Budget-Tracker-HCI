
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DataService } from '../core/data.service';
import { Goal, percentage } from '../core/models';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';

import { PageHeaderComponent } from '../shared/page-header/page-header.component';

@Component({
  selector: 'app-goals',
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

    
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],

  templateUrl: './goals.component.html',

  styleUrl: './goals.component.css'
})

export class GoalsComponent implements OnInit {

  private data = inject(DataService);
  private fb = inject(FormBuilder);

  goals: Goal[] = [];

  editing = '';
  adding = '';
  error = '';
  busy = false;

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    target: [0, [Validators.required, Validators.min(0.01)]],
    saved: [0, [Validators.required, Validators.min(0)]],
    date: ['']
  });

  
  datePicker = this.fb.control<Date | null>(null);

  
  contribution = this.fb.nonNullable.group({
    amount: [0, [Validators.required, Validators.min(0.01)]]
  });

  
  get saved() {
    return this.goals.reduce((s, g) => s + g.saved, 0);
  }

  
  get target() {
    return this.goals.reduce((s, g) => s + g.target, 0);
  }

  
  pct(g: Goal) {
    return percentage(g.saved, g.target);
  }

  
  ngOnInit() {
    void this.load();
  }

  
  async load() {
    try {
      this.goals = await this.data.goals();
    } catch (e) {
      this.error = 'Could not load goals.';
    }
  }

  
  updateDate(date: Date | null) {
    this.form.controls.date.setValue(
      date ? this.formatDate(date) : ''
    );
  }

  
  private formatDate(date: Date): string {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1)
      .padStart(2, '0');

    const day = String(date.getDate())
      .padStart(2, '0');

    return `${year}-${month}-${day}`;
  }


  private parseDate(value: string | null | undefined): Date | null {

    if (!value) {
      return null;
    }

    const [year, month, day] = value.split('-').map(Number);

    if (!year || !month || !day) {
      return null;
    }

    const date = new Date(year, month - 1, day);

    return Number.isNaN(date.getTime()) ? null : date;
  }

  edit(g: Goal) {

    this.editing = g.id || '';

    this.form.setValue({
      name: g.name,
      target: g.target,
      saved: g.saved,
      date: g.date || ''
    });

    this.datePicker.setValue(
      this.parseDate(g.date)
    );
  }

  
  reset() {

    this.editing = '';

    this.form.reset({
      name: '',
      target: 0,
      saved: 0,
      date: ''
    });

    this.datePicker.setValue(null);
  }

  
  async save() {

    this.error = '';

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      this.error =
        'Enter a name, positive target and nonnegative savings.';

      return;
    }

    this.busy = true;

    try {

      await this.data.saveGoal({

        ...this.form.getRawValue(),

        ...(this.editing ? { id: this.editing } : {})

      });

      this.reset();

      await this.load();

    } catch (e) {

      this.error = 'Could not save goal.';

    } finally {

      this.busy = false;

    }
  }

  
  add(g: Goal) {

    this.adding = g.id || '';

    this.contribution.reset({
      amount: 0
    });
  }

  // Deposit Savings
  async deposit(g: Goal) {

    this.error = '';

    if (this.contribution.invalid) {

      this.contribution.markAllAsTouched();

      this.error = 'Enter a positive contribution.';

      return;
    }

    this.busy = true;

    try {

      await this.data.saveGoal({

        ...g,

        saved: g.saved +
          this.contribution.getRawValue().amount

      });

      this.adding = '';

      await this.load();

    } catch (e) {

      this.error = 'Could not add savings.';

    } finally {

      this.busy = false;

    }
  }

  
  async remove(g: Goal) {

    if (!g.id || !confirm('Delete this goal?')) {
      return;
    }

    try {

      await this.data.deleteGoal(g.id);

      if (this.editing === g.id) {
        this.reset();
      }

      await this.load();

    } catch (e) {

      this.error = 'Could not delete goal.';

    }
  }

}
