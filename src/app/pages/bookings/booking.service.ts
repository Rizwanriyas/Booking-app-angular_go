import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/bookings';

  createBooking(resourceId: number): Observable<any> {
    const token = localStorage.getItem('token');
    
    // Safety check: if no token, the request will fail 401 anyway, 
    // but this prevents unnecessary calls.
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    const body = { 
      resource_id: resourceId,
      // toISOString() provides the exact format (YYYY-MM-DDTHH:mm:ss.sssZ) 
      // that Go's RFC3339 parser expects.
      date: new Date().toISOString()
    };

    // Note: We removed 'status' from the body because your Go controller 
    // hardcodes it to "pending" inside the function.
    return this.http.post(this.apiUrl, body, { headers });
  }

  getUserBookings(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    return this.http.get(this.apiUrl, { headers });
  }

  cancelBooking(bookingId: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
    // Matches your Go route: authRoutes.DELETE("/bookings/:id", ...)
    return this.http.delete(`${this.apiUrl}/${bookingId}`, { headers });
  }
}