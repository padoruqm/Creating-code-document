import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { Subscription } from 'rxjs';
import { ApiResponse } from '../../services/apiresponse';
import { AiChatLimitDataEntity, AiChatMessageEntity, AiChatMessageSearchEntity } from '../../services/ai/chat/ai-chat.entity';
import { AiChatMessageService } from '../../services/ai/chat/ai-chat-message.service';
import { AiChatSessionService } from '../../services/ai/chat/ai-chat-session.service';

export type DocFileType = 'pdf' | 'docx' | 'md' | null;

@Component({
  selector: 'app-home-chat',
  templateUrl: './home-chat.component.html',
  styleUrls: ['./home-chat.component.scss']
})
export class HomeChatComponent implements OnInit, OnDestroy {
  @ViewChild('messageContainer') messageContainer: ElementRef;
  @ViewChild('fileInput') fileInput: ElementRef;

  sessionId: string = null;
  messages: AiChatMessageEntity[] = [];
  isLoading: boolean = false;
  isSending: boolean = false;
  selectedFile: File = null;
  selectedFileName: string = null;
  limitNotice: AiChatLimitDataEntity = null;
  limitMessage: string = '';

  // Loại tài liệu: 0=Markdown, 1=Word, 2=PDF
  documentType: number = 2;

  // Preview modal
  previewVisible: boolean = false;
  previewUrl: SafeResourceUrl = null;
  previewTitle: string = '';
  previewMarkdown: string = '';

  readonly docTypeOptions = [
    { label: 'PDF',      value: 2, faIcon: 'file-pdf',   color: '#e53e3e', bg: '#fff5f5' },
    { label: 'Word',     value: 1, faIcon: 'file-word',  color: '#2b6cb0', bg: '#ebf8ff' },
    { label: 'Markdown', value: 0, faIcon: 'file-lines', color: '#6b7280', bg: '#f3f4f6' },
  ];

  private routeSub: Subscription;

  constructor(
    private route: ActivatedRoute,
    private sessionService: AiChatSessionService,
    private messageService: AiChatMessageService,
    private sanitizer: DomSanitizer,
    private toastr: NzNotificationService
  ) {}

  ngOnInit(): void {
    this.routeSub = this.route.queryParams.subscribe(params => {
      this.sessionId = params['sessionId'] || null;
      this.ClearLimitNotice();
      if (this.sessionId) {
        this.LoadMessages();
      } else {
        this.messages = [];
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  LoadMessages(): void {
    if (!this.sessionId) return;
    this.isLoading = true;
    const search = new AiChatMessageSearchEntity();
    search.SessionId = this.sessionId;
    if (!this.isLoggedIn) {
      search.GuestKey = this.sessionService.GetOrCreateGuestKey();
    }

    this.messageService.GetMessages(search).subscribe((res: ApiResponse) => {
      this.isLoading = false;
      if (!res.IsError) {
        this.messages = res.Data || [];
        this.ScrollToBottom();
      } else if (!this.ApplyLimitNotice(res)) {
        this.toastr.error('', res.Message);
      }
    });
  }

  OnFileSelected(event: any): void {
    const file: File = event.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.py')) {
      this.toastr.warning('', 'Chỉ hỗ trợ file .py');
      this.fileInput.nativeElement.value = '';
      return;
    }
    this.selectedFile = file;
    this.selectedFileName = file.name;
  }

  GenerateDocument(): void {
    if (!this.sessionId) {
      this.toastr.warning('', 'Vui lòng chọn hoặc tạo cuộc trò chuyện mới.');
      return;
    }
    if (!this.selectedFile) {
      this.toastr.warning('', 'Vui lòng chọn file .py cần tạo tài liệu.');
      return;
    }

    this.isSending = true;
    const guestKey = this.isLoggedIn ? undefined : this.sessionService.GetOrCreateGuestKey();
    this.messageService
      .SendFileMessage(this.sessionId, this.selectedFile, this.documentType, guestKey)
      .subscribe((res: ApiResponse) => {
        this.isSending = false;

        if (!res.IsError && res.Data) {
          this.ClearLimitNotice();
          this.ClearFile();
          const userMsg      = Object.assign(new AiChatMessageEntity(), res.Data.UserMessage);
          const assistantMsg = Object.assign(new AiChatMessageEntity(), res.Data.AssistantMessage);
          this.messages = [...this.messages, userMsg, assistantMsg];
          this.ScrollToBottom();

          if (res.Data.SessionTitle && this.sessionId) {
            this.sessionService.titleUpdated$.next({
              sessionId: this.sessionId,
              title: res.Data.SessionTitle
            });
          }
        } else if (!this.ApplyLimitNotice(res)) {
          this.ClearFile();
          this.toastr.error('', res.Message || 'Có lỗi xảy ra khi xử lý file.');
        }
      });
  }

  ClearFile(): void {
    this.selectedFile = null;
    this.selectedFileName = null;
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }
  }

  // Document helpers

  GetDocType(msg: AiChatMessageEntity): DocFileType {
    const name = (msg.FileName || '').toLowerCase();
    if (name.endsWith('.pdf'))  return 'pdf';
    if (name.endsWith('.docx')) return 'docx';
    if (name.endsWith('.md'))   return 'md';
    return null;
  }

  GetDocIcon(msg: AiChatMessageEntity): string {
    const t = this.GetDocType(msg);
    if (t === 'pdf')  return 'file-pdf';
    if (t === 'docx') return 'file-word';
    return 'file-lines';
  }

  GetDocColor(msg: AiChatMessageEntity): string {
    const t = this.GetDocType(msg);
    if (t === 'pdf')  return '#e53e3e';
    if (t === 'docx') return '#2b6cb0';
    return '#6b7280';
  }

  async ShowPreview(msg: AiChatMessageEntity): Promise<void> {
    if (!msg.FilePath) return;
    const type = this.GetDocType(msg);

    this.previewMarkdown = '';
    this.previewUrl = null;
    this.previewTitle = msg.FileName || 'Preview';

    if (type === 'md') {
      try {
        const response = await fetch(msg.FilePath);
        if (!response.ok) {
          throw new Error(`Preview failed: ${response.status}`);
        }

        this.previewMarkdown = await response.text();
        this.previewVisible = true;
      } catch {
        this.toastr.error('', 'Không thể xem trước file Markdown.');
      }
      return;
    }

    let rawUrl = msg.FilePath;
    if (type === 'docx') {
      rawUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(msg.FilePath)}`;
    }

    this.previewUrl   = this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl);
    this.previewVisible = true;
  }

  async DownloadFile(msg: AiChatMessageEntity): Promise<void> {
    if (!msg.FilePath) return;

    try {
      const response = await fetch(msg.FilePath);
      if (!response.ok) {
        throw new Error(`Download failed: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = msg.FileName || 'document';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      window.open(msg.FilePath, '_blank');
    }
  }

  ClosePreview(): void {
    this.previewVisible = false;
    this.previewUrl     = null;
    this.previewMarkdown = '';
  }

  // Utils

  ScrollToBottom(): void {
    setTimeout(() => {
      if (this.messageContainer?.nativeElement) {
        this.messageContainer.nativeElement.scrollTop =
          this.messageContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }

  ApplyLimitNotice(res: ApiResponse): boolean {
    if (res?.Code !== 429) {
      return false;
    }

    this.limitNotice = new AiChatLimitDataEntity(res.Data);
    this.limitMessage = res.Message || 'Bạn đã đạt giới hạn sử dụng.';
    return true;
  }

  ClearLimitNotice(): void {
    this.limitNotice = null;
    this.limitMessage = '';
  }

  GetLimitTypeLabel(limitType?: string): string {
    switch (limitType) {
      case 'upload':
        return 'upload file';
      case 'token':
        return 'token AI';
      case 'file_size':
        return 'dung lượng file';
      default:
        return 'sử dụng';
    }
  }

  get isLoggedIn(): boolean { return !!this.sessionService.currentUserValue; }
  get currentUser()          { return this.sessionService.currentUserValue; }
  get hasConversation(): boolean { return this.messages.length > 0 || this.isSending; }
}
