import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { BookingService } from './../bookings/booking.service';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-bookings.html'
})
export class MyBookingsComponent implements OnInit {
  private http = inject(HttpClient);
  private bookingService = inject(BookingService);
  private cdr = inject(ChangeDetectorRef); // 2. Inject it here!
  bookings: any[] = [];

  ngOnInit() {
    this.loadMyBookings();
  }

  loadMyBookings() {
  this.bookingService.getUserBookings().subscribe({
    next: (res: any) => {
      console.log('Data from Go:', res);
      
      // Look for the "bookings" key inside the response
      // API may return either { bookings: [...] } or directly an array [...]
      if (Array.isArray(res)) {
        this.bookings = res;
      } else if (res && Array.isArray(res.bookings)) {
        this.bookings = res.bookings;
      } else {
        this.bookings = [];
      }
      
      // Force manual detection if using Standalone
      this.cdr.detectChanges(); 
    },
    error: (err: any) => console.error(err)
  });
}

cancel(id: number) {
  if (confirm('Are you sure you want to cancel this booking?')) {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });

    this.http.delete(`http://localhost:8080/bookings/${id}`, { headers }).subscribe({
      next: () => {
        alert('Booking cancelled successfully');
        this.loadMyBookings(); // Refresh the list from the server
      },
      error: (err:any) => alert('Error: ' + err.error.error)
    });
  }
}
}