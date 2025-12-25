import { Component, OnInit, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-profile',
  standalone: true,
  template: `
    <div class="container mt-5">
      <div class="card p-4">
        <h2>My Profile</h2>
        <p><strong>Name:</strong> {{ user?.Name }}</p>
        <p><strong>Email:</strong> {{ user?.Email }}</p>
        <p><strong>Role:</strong> <span class="badge bg-primary">{{ user?.role }}</span></p>
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  private http = inject(HttpClient);
  user: any;

  ngOnInit() {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });

    this.http.get('http://localhost:8080/me', { headers }).subscribe({
      next: (res) => this.user = res,
      error: (err) => console.error(err)
    });
  }
}