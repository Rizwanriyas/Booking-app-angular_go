import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BookingService } from '../bookings/booking.service';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.html',
})
export class HomeComponent implements OnInit {
  resources: any[] = [];
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private bookingService = inject(BookingService); // 1. Inject the service

ngOnInit() {
  console.log("Home component initialized, fetching data...");
   
    this.loadResources();
  
}

loadResources() {
  this.http.get<any>('http://localhost:8080/resources').subscribe({
   next: (res) => {
        if (res && res.resources) {
          // 3. Use the spread operator to ensure a fresh reference
          this.resources = [...res.resources]; 
          
          // 4. Force the UI to update
          this.cdr.detectChanges(); 
          
          console.log('UI should update now. Count:', this.resources.length);
        }
    },
    error: (err) => {
      console.error('Fetch error:', err);
    }
  });
}

  bookResource(id: number) {
    // 2. Call the service
    this.bookingService.createBooking(id).subscribe({
      next: (res:any) => {
        console.log('Booking successful:', res);
        alert('Success! You have booked this resource.');
        
        // Optional: Navigate to a bookings list page
        // this.router.navigate(['/my-bookings']);
      },
      error: (err:any) => {
        console.error('Booking error:', err);
        if (err.status === 401) {
          alert('Your session has expired. Please login again.');
          this.router.navigate(['/login']);
        } else {
          alert('Failed to book: ' + (err.error?.error || 'Unknown error'));
        }
      }
    });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}