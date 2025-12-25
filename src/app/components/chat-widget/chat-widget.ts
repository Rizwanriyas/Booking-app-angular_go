import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../service/chat';
import { ChatPayload } from '../../payload/chat.payload';


@Component({
  selector: 'app-chat-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-widget.html',
  styleUrls: ['./chat-widget.css']
})
export class ChatWidgetComponent implements OnInit {
  private chatService = inject(ChatService);
  private cdr = inject(ChangeDetectorRef);

  userId!: number;
  isOpen = false;
  newMessage = '';
  messages: any[] = [];
  unreadCount = 0;

  ngOnInit() {
    this.userId = Number(localStorage.getItem('user_id'));
    this.chatService.connect();

    this.chatService.messages$.subscribe(msg => {
      // Only show messages relevant to this user
      if (msg.sender_id === this.userId || msg.receiver_id === this.userId) {
        // dedupe optimistic message: if we have a temp message with same content recent, replace it
        const now = Date.now();
        const tempIdx = this.messages.findIndex(m => m.temp && m.content === msg.content && ((now - new Date(m.time).getTime()) < 10000));
        if (tempIdx !== -1) {
          // replace temp with server message
          this.messages[tempIdx] = { ...msg, isMe: msg.sender_id === this.userId };
        } else {
          this.messages.push({ ...msg, isMe: msg.sender_id === this.userId });
        }
        // increment unread if widget is closed
        if (!this.isOpen) {
          this.unreadCount++;
        }
        this.cdr.detectChanges();
      }
    });
  }

  send() {
    if (!this.newMessage.trim()) return;

    const payload: ChatPayload = {
      receiver_id: 1, // Admin ID
      content: this.newMessage,
      is_admin: false
    };

    
    // show immediately in UI with a temporary marker to avoid duplicates when server echoes
    const tempId = 'tmp-' + Date.now();
    this.messages.push({
      temp: true,
      tempId,
      content: this.newMessage,
      isMe: true,
      time: new Date()
    });

    this.chatService.sendMessage(payload);
    this.newMessage = '';
  }

  toggleOpen() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.unreadCount = 0;
      this.cdr.detectChanges();
    }
  }
}
