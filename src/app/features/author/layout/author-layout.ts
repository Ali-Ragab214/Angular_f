import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-author-layout',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './author-layout.html',
  styleUrl: './author-layout.css',
})
export class AuthorLayout {}
