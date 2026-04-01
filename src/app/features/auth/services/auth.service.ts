import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  login(data: { email: string; password: string }) {
    return this.http.post('http://localhost:4000/account/login', data);
  }
  register(data: { firstName: string; email: string; password: string; role: string }) {
    return this.http.post('http://localhost:4000/account/register', data);
  }
}
