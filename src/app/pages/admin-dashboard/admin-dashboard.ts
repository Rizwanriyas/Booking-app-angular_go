import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { AdminChatService } from './admin-dashboard-service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule], // <-- Add CommonModule & FormsModule
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboardComponent implements OnInit {
  newResource = { title: '', description: '' };
  resources: any[] = [];
  
  activeChats: any[] = [];
  selectedUserId: number | null = null;
  selectedUserName = '';
  messages: any[] = [];
  replyText = '';

  private http = inject(HttpClient);
  private chatService = inject(AdminChatService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  ngOnInit() {
    this.loadResources();
    this.chatService.connect();

    this.chatService.messages$.subscribe((msg: any) => {
      const senderId = msg.sender_id ?? msg.senderId ?? msg.raw?.sender_id ?? msg.raw?.from ?? msg.raw?.user_id ?? msg.raw?.sender?.id ?? msg.raw?.user?.id ?? null;
      const content = msg.content ?? msg.message ?? msg.body ?? msg.raw?.content ?? msg.raw?.message ?? '';
      const isAdminFlag = !!(msg.is_admin ?? msg.isAdmin ?? msg.raw?.is_admin ?? msg.raw?.isAdmin ?? false);

      // Show message in open conversation if it belongs to the selected user or is from admin (system)
      if (senderId === this.selectedUserId || senderId === 1) {
        // dedupe optimistic reply: find temp message with same content recently sent
        const now = Date.now();
        const tempIdx = this.messages.findIndex(m => m.temp && m.content === content && ((now - new Date(m.time).getTime()) < 10000));
        const serverMsg = {
          content,
          isAdmin: isAdminFlag,
          time: new Date(msg.created_at || msg.createdAt || msg.raw?.created_at || Date.now())
        };
        if (tempIdx !== -1) {
          this.messages[tempIdx] = serverMsg;
        } else {
          this.messages.push(serverMsg);
        }
        this.cdr.detectChanges();
      }

      // Add/refresh active chat entry for messages coming from users
      if (senderId && !this.activeChats.find(u => u.id === senderId)) {
        this.activeChats.push({
          id: senderId,
          name: msg.sender_name ?? msg.senderName ?? msg.raw?.sender_name ?? msg.raw?.senderName ?? `User #${senderId}`,
          lastMessage: content,
          unread: true,
        });
      }
    });
  }

  loadResources() {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };
    this.http.get<any>('http://localhost:8080/resources', { headers }).subscribe({
      next: (res) => this.resources = res.resources || [],
      error: (err) => console.error(err),
    });
  }

  onCreate() {
    if (!this.newResource.title || !this.newResource.description) return;

    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };
    this.http.post('http://localhost:8080/admin/resources', this.newResource, { headers }).subscribe({
      next: () => {
        alert('Resource created!');
        this.loadResources();
        this.newResource = { title: '', description: '' };
      },
      error: (err) => {
        console.error(err);
        alert('Failed to create resource');
      }
    });
  }

  selectUser(user: any) {
    this.selectedUserId = user.id;
    this.selectedUserName = user.name;
    user.unread = false;

    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    this.http.get<any>(`http://localhost:8080/chat/${user.id}`, { headers }).subscribe({
      next: (res) => {
        this.messages = res.map((m: any) => ({
          content: m.content,
          isAdmin: m.is_admin,
          time: new Date(m.created_at || Date.now())
        }));
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  sendReply() {
    if (!this.replyText || !this.selectedUserId) return;

    const payload = {
      content: this.replyText,
      receiver_id: this.selectedUserId,
      is_admin: true
    };

    this.chatService.sendMessage(payload);
    const tempId = 'tmp-' + Date.now();
    this.messages.push({
      temp: true,
      tempId,
      content: this.replyText,
      isAdmin: true,
      time: new Date()
    });
    this.replyText = '';
    this.cdr.detectChanges();
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
