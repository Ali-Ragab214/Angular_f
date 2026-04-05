import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-plans-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './plans-page.html',
  styleUrl: './plans-page.css',
})
export class PlansPage {}
