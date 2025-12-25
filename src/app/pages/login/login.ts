import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ChatService } from '../../service/chat';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
})
export class LoginComponent {
  // Must match Go's json:"email" and json:"password"
  loginObj = {
    email: '',
    password: ''
  };

  private authService = inject(AuthService);
  private router = inject(Router);
  private chatService = inject(ChatService)

 onLogin() {
    this.authService.login(this.loginObj).subscribe({
      next: (res: any) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('role', res.user.role); // Store role (admin/user)

        // store user id (support several backend field names)
        const uid = res.user?.id ?? res.user?.user_id ?? res.user?.ID ?? res.user?.uid;
        if (uid !== undefined && uid !== null) {
          localStorage.setItem('user_id', String(uid));
        }

        // Chat connection will be handled by the UI components on init
        // (avoid connecting here to prevent duplicate sockets during navigation)

        if (res.user.role === 'admin') {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/home']);
        }
      },
      error: (err) => {
        console.error('Login failed', err);
        alert('Login failed: ' + err.error.error);
      }
    });
  }
}