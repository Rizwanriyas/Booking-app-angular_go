import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { ChatPayload } from '../../payload/chat.payload';

@Injectable({ providedIn: 'root' })
export class AdminChatService {
  private socket?: WebSocket;
  private messageSubject = new Subject<any>();
  public messages$ = this.messageSubject.asObservable();

  connect() {
    const token = localStorage.getItem('token');

    if (!token) {
      console.error('No token found! Cannot connect WebSocket.');
      return;
    }

    if (this.socket && this.socket.readyState !== WebSocket.CLOSED) {
      return;
    }

    this.socket = new WebSocket(`ws://localhost:8080/ws?token=${token}`);

    this.socket.onopen = () => {
      console.log('Admin Chat Connected');
    };
    this.socket.onmessage = (event) => {
      try {
        const raw = JSON.parse(event.data);
        const msg = {
          sender_id: raw.sender_id ?? raw.senderId ?? raw.from ?? raw.user_id,
          receiver_id: raw.receiver_id ?? raw.receiverId ?? raw.to,
          content: raw.content ?? raw.message ?? raw.body,
          is_admin: raw.is_admin ?? raw.isAdmin ?? !!raw.admin,
          created_at: raw.created_at ?? raw.createdAt ?? raw.time,
          sender_name: raw.sender_name ?? raw.senderName ?? raw.name,
          raw
        };
        this.messageSubject.next(msg);
      } catch (e) {
        console.error('Failed to parse Admin WS message', e, event.data);
      }
    };
    this.socket.onerror = (err) => console.error('Admin WebSocket error', err);
    this.socket.onclose = (event) => {
      console.warn('Admin Chat Disconnected', event.code, event.reason);
      try { (window as any).__adminChatSocket = undefined; } catch(e){}
      this.socket = undefined as any;
    };
  }

  sendMessage(payload: ChatPayload) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.warn('Admin WebSocket not connected. ReadyState=', this.socket?.readyState);
      return;
    }
    try {
      this.socket.send(JSON.stringify(payload));
    } catch (e) {
      console.error('Failed to send Admin WS message', e, payload);
    }
  }
}
  