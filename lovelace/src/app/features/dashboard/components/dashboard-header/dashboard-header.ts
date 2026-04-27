import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-dashboard-header',
  imports: [],
  templateUrl: './dashboard-header.html',
  styleUrl: './dashboard-header.css',
})
export class DashboardHeaderComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly displayName = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return '';
    const parts = [user.name, user.lastName].filter(Boolean);
    return parts.length ? parts.join(' ') : user.username;
  });

  readonly avatarInitials = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return '';
    const first = user.name?.[0] ?? user.username[0] ?? '';
    const last = user.lastName?.[0] ?? '';
    return (first + last).toUpperCase();
  });

  logout(): void {
    this.authService.logout().subscribe({
      complete: () => this.router.navigate(['/login']),
    });
  }
}
