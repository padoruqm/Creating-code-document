export class CommonEntity {
  Id?: any;
  Code?: any;
  Name?: string;
  Value?: string;
  // Type?: number; TypeCommon?: CommonEntity;
  // RootPeriod?: number; RootPeriodCommon?: CommonEntity;
  // Period?: number; PeriodCommon?: CommonEntity;
  // Year?: number; YearCommon?: CommonEntity;
  // Status?: number; StatusCommon?: CommonEntity;
  constructor(e?: Partial<CommonEntity>) {
    if (e != undefined && e != null) {
      Object.assign(this, e);
    }
  }
}

export class Common {

  //#region Password
  public static GeneratePassword( length: number = 8 ): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let password = '';
    for ( let i = 0; i < length; i++ ) {
      password += chars.charAt( Math.floor( Math.random() * chars.length ) );
    }
    return password;
  }

  public static GenerateStrongPassword( length: number = 12 ): string {
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const number = '0123456789';
    const special = '!@#$%^&*()_+[]{}<>?';

    const all = lower + upper + number + special;

    let password = [
      lower[ Math.floor( Math.random() * lower.length ) ],
      upper[ Math.floor( Math.random() * upper.length ) ],
      number[ Math.floor( Math.random() * number.length ) ],
      special[ Math.floor( Math.random() * special.length ) ]
    ];

    for ( let i = password.length; i < length; i++ ) {
      password.push( all[ Math.floor( Math.random() * all.length ) ] );
    }

    return password.sort( () => Math.random() - 0.5 ).join( '' );
  }
  //#endregion


  public static generateYears(startYear: number = 1999): CommonEntity[] {
    const currentYear = new Date().getFullYear();
    const listYears: CommonEntity[] = [];
    for (let year = currentYear + 5; year >= startYear; year--) {
      listYears.push({ Id: year, Name: year.toString() } as CommonEntity);
    }
    return listYears;
  }
  public static ListOptionYears: CommonEntity[] = this.generateYears();
  public static ListDefaultUserName: CommonEntity[] = [
    // { Id: 0, Name: 'Tự nhập' } as CommonEntity,
    { Id: 1, Name: 'Mã cán bộ' } as CommonEntity,
    { Id: 2, Name: 'Tên cán bộ (Tên + Họ + Đệm)' } as CommonEntity,
  ];
  public static ListDefaultPassword: CommonEntity[] = [
    // { Id: 0, Name: 'Tự nhập' } as CommonEntity,
    { Id: 1, Name: 'Tự động' } as CommonEntity,
    { Id: 2, Name: 'Quy chuẩn (Abc@#123)' } as CommonEntity,
  ];
  public static ListFamilyMartyr = [
    { Id: true, Name: 'Có' } as CommonEntity,
    { Id: false, Name: 'Không' } as CommonEntity,
  ];
  public static ListSex = [
    { Id: true, Name: 'Nam' } as CommonEntity,
    { Id: false, Name: 'Nữ' } as CommonEntity,
  ];
  public static ListPeriods: CommonEntity[] = [
    { Id: 1, Name: 'Kỳ 1' } as CommonEntity,
    { Id: 2, Name: 'Kỳ 2' } as CommonEntity,
  ];
  public static ListTypeNews: CommonEntity[] = [
    { Id: 1, Name: 'Tin tức nhân sự' },
    { Id: 2, Name: 'Tin tức chính trị' },
    { Id: 3, Name: 'Tin tức tập đoàn' },
    { Id: 4, Name: 'Tin tức giải trí' },
    { Id: 5, Name: 'Tin tức khác' }
  ];

  public static ListTypeContacts: CommonEntity[] = [
    { Id: 1, Name: 'Hỗ trợ kỹ thuật' },
    { Id: 2, Name: 'Tư vấn sản phẩm' },
    { Id: 3, Name: 'Hợp tác kinh doanh' },
    { Id: 4, Name: 'Phản hồi / góp ý' },
    { Id: 5, Name: 'Khác' }
  ];

  //#region HRM Nhân sự

  public static ListHrmContractStatus = [
    { Id: 0, Name: 'Khởi tại' },
    { Id: 1, Name: 'Hiệu lực' },
    { Id: -1, Name: 'Hết hiệu lực' },
  ];

  public static ListUnitLevels: CommonEntity[] = [
    { Id: 1, Name: 'Đơn vị cấp 1' },
    { Id: 2, Name: 'Đơn vị cấp 2' },
    { Id: 3, Name: 'Đơn vị cấp 3' },
    { Id: 4, Name: 'Đơn vị cấp 4' }
  ];
  public static ListOptionDate: CommonEntity[] = [
    { Id: true, Name: 'Kế hoạch theo năm' } as CommonEntity,
    { Id: false, Name: 'Kế hoạch theo tháng' } as CommonEntity,
  ];
  public static ListOptionPrint: CommonEntity[] = [
    { Id: true, Name: 'In dữ liệu ra DOCX' } as CommonEntity,
    { Id: false, Name: 'In dữ liệu ra PDF' } as CommonEntity,
  ];
  public static ListStatus: CommonEntity[] = [
    { Id: 0, Name: 'Đang chờ' } as CommonEntity,
    { Id: 1, Name: 'Đã duyệt' } as CommonEntity,
    { Id: 2, Name: 'Từ chối' } as CommonEntity,
    { Id: 3, Name: 'Đã hủy' } as CommonEntity,
  ];
  public static ListDay: CommonEntity[] = [
    { Id: 0, Name: 'Tất cả' } as CommonEntity,
    { Id: 2, Name: 'Thứ 2' } as CommonEntity,
    { Id: 3, Name: 'Thứ 3' } as CommonEntity,
    { Id: 4, Name: 'Thứ 4' } as CommonEntity,
    { Id: 5, Name: 'Thứ 5' } as CommonEntity,
    { Id: 6, Name: 'Thứ 6' } as CommonEntity,
    { Id: 7, Name: 'Thứ 7' } as CommonEntity,
    { Id: 8, Name: 'Chủ nhật' } as CommonEntity,
  ];
  public static ListQuarter: CommonEntity[] = [
    { Id: 1, Name: 'Quý 1' } as CommonEntity,
    { Id: 2, Name: 'Quý 2' } as CommonEntity,
    { Id: 3, Name: 'Quý 3' } as CommonEntity,
    { Id: 4, Name: 'Quý 4' } as CommonEntity
  ];
  public static ListMonth: CommonEntity[] = [
    { Id: 1, Name: 'Tháng 1' } as CommonEntity,
    { Id: 2, Name: 'Tháng 2' } as CommonEntity,
    { Id: 3, Name: 'Tháng 3' } as CommonEntity,
    { Id: 4, Name: 'Tháng 4' } as CommonEntity,
    { Id: 5, Name: 'Tháng 5' } as CommonEntity,
    { Id: 6, Name: 'Tháng 6' } as CommonEntity,
    { Id: 7, Name: 'Tháng 7' } as CommonEntity,
    { Id: 8, Name: 'Tháng 8' } as CommonEntity,
    { Id: 9, Name: 'Tháng 9' } as CommonEntity,
    { Id: 10, Name: 'Tháng 10' } as CommonEntity,
    { Id: 11, Name: 'Tháng 11' } as CommonEntity,
    { Id: 12, Name: 'Tháng 12' } as CommonEntity,
  ];

  public static ListYears: CommonEntity[] = this.generateYears();

  public static LstPlanPurchaseStatus: CommonEntity[] = [
    { Id: 0, Name: "Tạo mới kế hoạch" } as CommonEntity,
    { Id: 1, Name: "Đã gửi kế hoạch" } as CommonEntity,
    { Id: 2, Name: "Đã tiếp nhận kế hoạch" } as CommonEntity,
  ];
  public static LstPlanPurchase: CommonEntity[] = [
    { Id: 0, Name: "Kế hoạch của tôi" } as CommonEntity,
    { Id: 1, Name: "Tiếp nhận" } as CommonEntity,
  ];
  public static LstRequestPurchaseStatus: CommonEntity[] = [
    { Id: -1, Name: "Đã từ chối" } as CommonEntity,
    { Id: 0, Name: "Tạo mới đề xuất" } as CommonEntity,
    { Id: 1, Name: "Đã gửi đề xuất" } as CommonEntity,
    { Id: 2, Name: "Đã tiếp nhận kế hoạch" } as CommonEntity,
  ];
  public static LstRequestPurchase: CommonEntity[] = [
    { Id: 0, Name: "Đề xuất của tôi" } as CommonEntity,
    { Id: 1, Name: "Tiếp nhận" } as CommonEntity,
  ];
  public static ListRoleLevel: CommonEntity[] = [
    { Id: 0, Name: "" } as CommonEntity,
  ];
  public static ListDataType: CommonEntity[] = [
    { Id: "0", Name: "" } as CommonEntity,
  ];

  public static ListModule: CommonEntity[] = [
    { Id: 1, Name: 'Quản trị dashboard', Meta: { Url: '/dashboard/', Api: '/api/dashboard' } } as CommonEntity,
    { Id: 2, Name: 'Quản trị báo cáo', Meta: { Url: '/report/', Api: '/api/report/Rp' } } as CommonEntity,
    { Id: 3, Name: 'Quản trị hệ thống', Meta: { Url: '/system/', Api: '/api/system/Sys' } } as CommonEntity,
  ];

  public static ListPlanningPeriod: CommonEntity[] = [
    { Id: 20252030, Name: 'Giai đoạn 2025-2030' } as CommonEntity,
    { Id: 20302035, Name: 'Giai đoạn 2030-2035' } as CommonEntity,
    { Id: 20352040, Name: 'Giai đoạn 2035-2040' } as CommonEntity,
    { Id: 20402045, Name: 'Giai đoạn 2040-2045' } as CommonEntity,
    { Id: 20452050, Name: 'Giai đoạn 2045-2050' } as CommonEntity,
    { Id: 20502055, Name: 'Giai đoạn 2050-2055' } as CommonEntity,
  ];
  public static ListTypeQuarterReport: CommonEntity[] = [
    { Id: 1, Name: 'Quý 1' } as CommonEntity,
    { Id: 2, Name: 'Quý 2' } as CommonEntity,
    { Id: 3, Name: 'Quý 3' } as CommonEntity,
    { Id: 4, Name: 'Quý 4' } as CommonEntity
  ];
  public static ListTypeMonthReport: CommonEntity[] = [
    { Id: 1, Name: 'Tháng 1' } as CommonEntity,
    { Id: 2, Name: 'Tháng 2' } as CommonEntity,
    { Id: 3, Name: 'Tháng 3' } as CommonEntity,
    { Id: 4, Name: 'Tháng 4' } as CommonEntity,
    { Id: 5, Name: 'Tháng 5' } as CommonEntity,
    { Id: 6, Name: 'Tháng 6' } as CommonEntity,
    { Id: 7, Name: 'Tháng 7' } as CommonEntity,
    { Id: 8, Name: 'Tháng 8' } as CommonEntity,
    { Id: 9, Name: 'Tháng 9' } as CommonEntity,
    { Id: 10, Name: 'Tháng 10' } as CommonEntity,
    { Id: 11, Name: 'Tháng 11' } as CommonEntity,
    { Id: 12, Name: 'Tháng 12' } as CommonEntity,
  ];
  public static ListTypePeriodRootReportForStatistical: CommonEntity[] = [
    { Id: 0, Name: 'Báo cáo loại khác' } as CommonEntity,
    { Id: 1, Name: 'Báo cáo cả năm' } as CommonEntity,
    { Id: 2, Name: 'Báo cáo quý' } as CommonEntity,
    { Id: 3, Name: 'Báo cáo tháng' } as CommonEntity,
    { Id: 4, Name: '6 tháng đầu năm' } as CommonEntity,
    { Id: 5, Name: '6 tháng cuối năm' } as CommonEntity,
  ];

  public static ListTypePeriodRootReport: CommonEntity[] = [
    { Id: 1, Name: 'Báo cáo cả năm' } as CommonEntity,
    { Id: 2, Name: 'Báo cáo quý' } as CommonEntity,
    { Id: 3, Name: 'Báo cáo tháng' } as CommonEntity,
    { Id: 4, Name: '6 tháng đầu năm' } as CommonEntity,
    { Id: 5, Name: '6 tháng cuối năm' } as CommonEntity,
  ];

  public static ListStatusRootReport: CommonEntity[] = [
    { Id: 0, Name: 'Khởi tạo / Nháp' } as CommonEntity,
    { Id: 1, Name: 'Đã nộp báo cáo' } as CommonEntity,
  ];

  GetCommon(list: CommonEntity[], Id: number) {
    return list.find(item => item.Id === Id);
  }
  constructor(c?: Common) {
    if (c != undefined && c != null) {
      Object.assign(this, c);
    }
  }
}
