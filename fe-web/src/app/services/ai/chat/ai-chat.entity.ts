import { Entity } from "../../entity";
import { FilterEntity } from "../../filter.entity";

export class AiChatSessionEntity extends Entity {
  UserId: string = null;
  GuestKey: string = null;
  Title: string = null;
  AiChatMessages: AiChatMessageEntity[] = [];

  constructor(entity: any = null) {
    super(entity);
  }
}

export class AiChatSessionSearchEntity extends FilterEntity {
  UserId: string = null;
  GuestKey: string = null;

  constructor(entity: any = null) {
    super(entity);
    this.Skip = 0;
    this.Take = 50;
  }
}

export class AiChatMessageEntity extends Entity {
  SessionId: string = null;
  Role: string = null;   // 'user' | 'assistant'
  Content: string = null;
  FileName: string = null;
  FilePath: string = null;
  PromptTokens: number = null;
  CompletionTokens: number = null;
  TotalTokens: number = null;

  constructor(entity: any = null) {
    super(entity);
  }
}

export class AiChatMessageSearchEntity extends FilterEntity {
  SessionId: string = null;
  GuestKey: string = null;

  constructor(entity: any = null) {
    super(entity);
    this.Skip = 0;
    this.Take = 9999;
  }
}

export class AiChatLimitDataEntity {
  LimitType: string = null;
  Limit: number = null;
  Used: number = null;
  Remaining: number = null;
  WindowHours: number = null;
  RetryAfterSeconds: number = null;
  RetryAtUtc: string = null;
  RequiresLogin: boolean = false;
  MaxFileSizeMb: number = null;
  ActualFileSizeBytes: number = null;

  constructor(entity: any = null) {
    Object.assign(this, entity || {});
  }
}
