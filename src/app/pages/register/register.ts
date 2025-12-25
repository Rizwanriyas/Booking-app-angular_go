import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './register.html',
})
export class RegisterComponent {
  // 1. Rename this to exactly 'registerObj' to match your HTML
 registerObj: any = {
  name: '',      // Must be 'name' to match your Go Struct field
  email: '',
  password: ''
};

  private authService = inject(AuthService);
  
  // 2. Change 'private' to 'public' so the HTML (click) can see it
  public router = inject(Router);

  onRegister() {
    this.authService.register(this.registerObj).subscribe({
      next: (res: any) => {
        alert('Registration Successful!');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        alert('Registration failed');
      }
    });
  }
}