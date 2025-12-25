import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { RegisterComponent } from './pages/register/register';
import { HomeComponent } from './pages/home/home';
import { MyBookingsComponent } from './pages/my-bookings/my-bookings'; // 1. Import new component
import { authGuard } from './auth/auth.guard';
import { ProfileComponent } from './pages/profile/profile.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  
  // User Routes
  { 
    path: 'home', 
    component: HomeComponent, 
    canActivate: [authGuard] 
  }, 
  { 
    path: 'my-bookings', // 2. Add the path for viewing bookings
    component: MyBookingsComponent,
    canActivate: [authGuard] 
  },
{ path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  // Admin Routes
  { 
    path: 'admin-dashboard', 
    component: AdminDashboardComponent,
    canActivate: [authGuard] 
  },

  // Redirection Logic
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' } 
];