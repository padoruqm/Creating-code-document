import { BehaviorSubject } from 'rxjs';
import { Injectable } from '@angular/core';

@Injectable()
export class SharedService {
  currentTreeKeySelected: string;
  currentPage: number;
  _currentPage = new BehaviorSubject<number>(0);

  yearVal: number;
  _yearVal = new BehaviorSubject<number>(0);

  constructor() {
    this.currentTreeKeySelected;
    this._currentPage.next(this.currentPage);
    this.yearVal;
    this._yearVal.next(this.yearVal);
  }
  updateYearVal(val) {
    this.yearVal = val;
    this._yearVal.next(this.yearVal);
  }
  RemoveMark(str) {
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
    str = str.replace(/ì|í|ị|ỉ|ĩ|ị/g, 'i');
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
    str = str.replace(/đ/g, 'd');
    str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, 'A');
    str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, 'E');
    str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, 'I');
    str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, 'O');
    str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, 'U');
    str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, 'Y');
    str = str.replace(/Đ/g, 'D');
    str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, ''); // huyền, sắc, hỏi, ngã, nặng
    str = str.replace(/\u02C6|\u0306|\u031B/g, ''); // mũ â (ê), mũ ă, mũ ơ (ư)
    return str;
  }
  validateEmail_DG(email: string) {
    var mailformat = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    var check = mailformat.test(email);
    if (email.match(mailformat)) {
      return true;
    }
    else {
      return false;
    }
  }
  validateIdNumber(id: string): string | null {
    const value = String(id || '');
    if (!value) return 'Số CCCD không được để trống';
    if (!/^[0-9]{9,12}$/.test(value)) {
      return 'Số CCCD phải đúng từ 9 đến 12 chữ số';
    }
    return null;
  }
  validateEmail(email: string): string | null {
    const value = String(email || '').trim().toLowerCase();
    if (!value) return null//'Email không được để trống';
    const regex =
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    if (!regex.test(value)) {
      return 'Email không hợp lệ';
    }
    return null;
  }
  validatePhone(phone: string): string | null {
    const value = (phone || '').trim();
    if (!value) return null;
    // Nếu muốn bắt buộc nhập: return "Số điện thoại không được để trống";
    // Bỏ toàn bộ space, dấu chấm, dấu gạch
    let cleaned = value.replace(/[\s\.\-]/g, '');
    // Chuẩn hóa +84xxxx → 0xxxx
    if (cleaned.startsWith('+84')) {
      cleaned = '0' + cleaned.substring(3);
    }
    // Regex số Việt Nam: 10 số, bắt đầu bằng 0
    const regex = /^0\d{9,10}$/;
    if (!regex.test(cleaned)) {
      return 'Số điện thoại không hợp lệ';
    }
    return null;
  }
  
}
