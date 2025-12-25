import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ResourceService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8080';

  // Only Admin can call this (Ensure your Interceptor is active)
  addResource(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/admin/resources`, data);
  }

  // Everyone can call this
  getResources(): Observable<any> {
    return this.http.get(`${this.baseUrl}/resources`);
  }
  deleteResource(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/resources`)
  }

}