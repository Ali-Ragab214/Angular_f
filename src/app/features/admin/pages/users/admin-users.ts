import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { AdminUsersService } from '../../services/admin-users.service';
import type { AdminUser } from '../../models/admin-user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css',
})
export class AdminUsers {
  private readonly adminUsers = inject(AdminUsersService);
  private readonly destroyRef = inject(DestroyRef);

  readonly users = signal<AdminUser[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly roleUpdateError = signal<string | null>(null);
  readonly updatingUserId = signal<string | null>(null);

  readonly knownRoles = ['user', 'admin', 'author'] as const;

  readonly totalBalance = computed(() =>
    this.users().reduce((sum, u) => sum + (u.balance ?? 0), 0),
  );

  constructor() {
    this.adminUsers
      .getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.users.set(res.users ?? []);
          this.loading.set(false);
          this.loadError.set(null);
        },
        error: () => {
          this.users.set([]);
          this.loading.set(false);
          this.loadError.set(
            'Could not load users. You may need to sign in as an admin.',
          );
        },
      });
  }

  roleOptionsFor(user: AdminUser): string[] {
    const ordered = [...this.knownRoles] as string[];
    if (user.role && !ordered.includes(user.role)) {
      ordered.push(user.role);
    }
    return ordered;
  }

  onRoleChange(event: Event, user: AdminUser): void {
    const select = event.target as HTMLSelectElement;
    const newRole = select.value;
    if (newRole === user.role) return;

    const previous = user.role;
    const userId = user._id;
    this.roleUpdateError.set(null);
    this.updatingUserId.set(userId);

    this.adminUsers.updateUserRole(userId, newRole).subscribe({
      next: (res) => {
        this.users.update((list) =>
          list.map((u) => {
            if (u._id !== userId) return u;
            if (res.user) return { ...u, ...res.user };
            return { ...u, role: newRole };
          }),
        );
        this.updatingUserId.set(null);
      },
      error: () => {
        select.value = previous;
        this.roleUpdateError.set('Could not update role.');
        this.updatingUserId.set(null);
      },
    });
  }

  roleBadgeClass(role: string): Record<string, boolean> {
    const r = role.toLowerCase();
    return {
      'bg-[#111111] text-white border-[#111111]': r === 'admin',
      'bg-[#E8F4FD] text-[#0A4A7A] border-[#0A4A7A]/20': r === 'author',
      'bg-[#F2F2F2] text-[#0A0A0A] border-[#0A0A0A]/10': r !== 'admin' && r !== 'author',
    };
  }
}
