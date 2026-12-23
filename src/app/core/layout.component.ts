import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';
@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent { auth=inject(AuthService);private router=inject(Router);today=new Date();menu=[{name:'Dashboard',path:'/dashboard'},{name:'Income',path:'/income'},{name:'Expenses',path:'/expenses'},{name:'Budgets',path:'/budgets'},{name:'Savings Goals',path:'/goals'},{name:'Reports',path:'/reports'}];async logout(){await this.auth.logout();await this.router.navigateByUrl('/login');} }
