import { InjectionToken } from '@angular/core';

export class AppConfiguration {
  production: boolean;
  AppName: string;
  AppVersion: string;
  ORGANIZATION_KEY: string;
  USERDATA_KEY: string;
  TOKEN_KEY: string;
  isMockEnabled: boolean;
  ApiUrl: string;
  ApiPrintUrl: string;
  SupersetUrl: string;
  SupersetDashboardPath: string;
  SupersetEmbeddedDashboardId: string;
  EncryptKey: string;
  EncryptIV: string;
  Corporation: string;
  Name: string;
  Acronym: string;
  EnglishName: string;
  EnglishAcronym: string;
  Address: string;
  Phone: string;
  Fax: string;
  Email: string;
  Person: string;
  License: string;
  Website: string;
  Facebook: string;
  Tiktok: string;
  YouTube: string;
  constructor(e?: AppConfiguration) {
    if (e != undefined && e != null) {
      Object.assign(this, e);
    }
  }
}

export const AppConfig = new InjectionToken<AppConfiguration>('@@appConfiguration');
