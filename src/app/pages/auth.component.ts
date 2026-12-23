
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule
  ],

  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})

export class AuthComponent {

  private fb = inject(FormBuilder);

  private router = inject(Router);

  auth = inject(AuthService);

  register =
    inject(ActivatedRoute).snapshot.data['register'] === true;

  busy = false;

  error = '';

  form = this.fb.nonNullable.group({

    name: [
      '',
      this.register ? [Validators.required] : []
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(6)
      ]
    ],

    confirm: ['']

  });

  async submit() {

    this.error = '';

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      this.error = 'Please check the form.';

      return;

    }

    const v = this.form.getRawValue();

    if (this.register && v.password !== v.confirm) {

      this.error = 'Passwords do not match.';

      return;

    }

    this.busy = true;

    try {

      if (this.register) {

        await this.auth.register(
          v.name,
          v.email,
          v.password
        );

      } else {

        await this.auth.login(
          v.email,
          v.password
        );

      }

      await this.router.navigateByUrl('/dashboard');

    } catch (e) {

      this.error =
        'Unable to sign in or register. Check your details and Firebase setup.';

    } finally {

      this.busy = false;

    }

  }

}
