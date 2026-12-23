import {
  Routes,
  CanActivateFn,
  Router
} from '@angular/router';

import { inject } from '@angular/core';
import { filter, map, take } from 'rxjs';

import { AuthService } from './core/auth.service';
import { LayoutComponent } from './core/layout.component';

import { AuthComponent } from './pages/auth.component';
import { DashboardComponent } from './pages/dashboard.component';
import { TransactionsComponent } from './pages/transactions.component';
import { BudgetsComponent } from './pages/budgets.component';
import { GoalsComponent } from './pages/goals.component';
import { ReportsComponent } from './pages/reports.component';


const guard: CanActivateFn = () => {

  const a = inject(AuthService);
  const r = inject(Router);

  return a.user.pipe(
    filter(u => u !== undefined),
    take(1),
    map(u => u ? true : r.createUrlTree(['/login']))
  );

};


export const routes: Routes = [

  {
    path: 'login',
    component: AuthComponent
  },

  {
    path: 'register',
    component: AuthComponent,
    data: { register: true }
  },

  {
    path: '',
    component: LayoutComponent,
    canActivate: [guard],

    children: [

      {
        path: 'dashboard',
        component: DashboardComponent
      },

      {
        path: 'income',
        component: TransactionsComponent,
        data: { type: 'income' }
      },

      {
        path: 'expenses',
        component: TransactionsComponent,
        data: { type: 'expense' }
      },

      {
        path: 'budgets',
        component: BudgetsComponent
      },

      {
        path: 'goals',
        component: GoalsComponent
      },

      {
        path: 'reports',
        component: ReportsComponent
      },

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }

    ]
  },

  {
    path: '**',
    redirectTo: 'dashboard'
  }

];