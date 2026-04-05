import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard {
  /** Placeholder figures for UI only */
  readonly totalBalance = 48_250.75;
  readonly userCount = 1284;
  readonly publishedPosts = 312;
  readonly pendingReview = 14;
}
