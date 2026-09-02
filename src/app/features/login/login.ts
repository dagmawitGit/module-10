import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';
  message = '';

  async login() {
    try {
      await this.authService.login({
        username: this.username,
        password: this.password
      });

      this.message = 'Login successful!';

      await this.router.navigate(['/dashboard']);
    } catch (error) {
      this.message = 'Login failed. Check your username and password.';
      console.error(error);
    }
  }
}