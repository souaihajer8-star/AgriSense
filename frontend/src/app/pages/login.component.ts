import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../core/api.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `<section class="login-card"><div class="eyebrow">AGRISENSE ACCOUNT</div><h2>Sign in</h2><p>Use your AgriSense account to access protected data.</p>
  <form (ngSubmit)="submit()"><label>Email</label><input name="email" type="email" [(ngModel)]="email" required placeholder="admin@example.com"><label>Password</label><input name="password" type="password" [(ngModel)]="password" required placeholder="Password"><button class="primary-btn" [disabled]="loading">{{loading ? 'Signing in…' : 'Sign in'}}</button></form>
  <p class="error" *ngIf="error">{{error}}</p></section>`
})
export class LoginComponent {
  private api=inject(ApiService); private router=inject(Router);
  email=''; password=''; loading=false; error='';
  submit(): void {
    this.loading=true; this.error='';
    this.api.login(this.email,this.password).subscribe({
      next: result => {
        const token=result.access_token || result.accessToken || result.token;
        if (!token) { this.error='Login response did not contain a recognized token field. Check the backend response.'; this.loading=false; return; }
        localStorage.setItem('agrisense_token',token);
        this.loading=false; this.router.navigateByUrl('/');
      },
      error: err => { this.error=err.error?.message || 'Login failed. Check your email and password.'; this.loading=false; }
    });
  }
}