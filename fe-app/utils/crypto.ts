import CryptoJS from 'crypto-js';
import { Config } from '@/constants/config';

/**
 * Mã hoá AES-256-CBC password trước khi gửi lên BE.
 * Khớp với GenerationJwtToken.EncryptAES() / DecryptAES() trong Cdg.Core.
 *
 * Key = Config.AES_KEY (32 bytes)
 * IV  = Config.AES_IV  (16 bytes)
 */
export function encryptPassword(plainText: string): string {
  const key = CryptoJS.enc.Utf8.parse(Config.AES_KEY);
  const iv  = CryptoJS.enc.Utf8.parse(Config.AES_IV);

  const encrypted = CryptoJS.AES.encrypt(plainText, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  // BE dùng Convert.FromBase64String → phải trả về base64
  return encrypted.toString(); // CryptoJS mặc định base64
}

/**
 * Sinh UUID v4 ngẫu nhiên — dùng làm GuestKey.
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
