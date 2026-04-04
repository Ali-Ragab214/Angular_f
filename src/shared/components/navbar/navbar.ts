import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../app/features/auth/services/auth.service';
import { AuthUser } from '../../../app/features/auth/models/auth-response.model';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private router = inject(Router);
  auth = inject(AuthService);

  isMenuOpen = false;

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu() {
    this.isMenuOpen = false;
  }

  userInitial(u: AuthUser): string {
    const fromName = u.firstName?.trim().charAt(0);
    if (fromName) return fromName.toUpperCase();
    const fromEmail = u.email?.trim().charAt(0);
    return fromEmail ? fromEmail.toUpperCase() : '?';
  }

  displayName(u: AuthUser): string {
    if (u.firstName?.trim()) return u.firstName.trim();
    const local = u.email?.split('@')[0];
    return local || u.email || 'Account';
  }

  logout() {
    this.auth.logout();
    this.closeMenu();
    void this.router.navigateByUrl('/');
  }
}
