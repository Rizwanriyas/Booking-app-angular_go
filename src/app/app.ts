import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ChatWidgetComponent } from './components/chat-widget/chat-widget'

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ChatWidgetComponent, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export default class AppComponent {
  private router = inject(Router);

  get showChat(): boolean {
    try {
      const role = localStorage.getItem('role');
      const userId = localStorage.getItem('user_id');
      return !!userId && role !== 'admin';
    } catch (e) {
      return false;
    }
  }

  get isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  get userRole(): string | null {
    return localStorage.getItem('role');
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
