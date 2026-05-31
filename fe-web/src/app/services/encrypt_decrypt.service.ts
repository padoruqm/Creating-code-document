import { Inject, Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
import { AppConfig, AppConfiguration } from './configuration';

@Injectable({
  providedIn: 'root'
})
export class EncryptDecryptService {

  private key;
  private iv;
  constructor(@Inject(AppConfig) private readonly appConfig: AppConfiguration,) {
    this.key = CryptoJS.enc.Utf8.parse(appConfig.EncryptKey);
    this.iv = CryptoJS.enc.Utf8.parse(appConfig.EncryptIV);
  }
  // Methods for the encrypt and decrypt Using AES
  encryptUsingAES256(text): any {
    var encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(text), this.key, {
      keySize: 128 / 8,
      iv: this.iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    return encrypted.toString();
  }
  decryptUsingAES256(decString) {
    var decrypted = CryptoJS.AES.decrypt(decString, this.key, {
      keySize: 128 / 8,
      iv: this.iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
  }
}
