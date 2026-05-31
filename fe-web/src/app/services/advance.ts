export class TextFilterEntity {
  eq: string = null;
  ne: string = null;
  sw: string = null;
  ew: string = null;
  ct: string = null;
  nc: string = null;
  static Types: FilterType[] = [
    {
      Sign: "=",
      Code: "eq",
      Languages: {
        ENG: "Equals",
        VIE: "Bằng"
      }
    },
    {
      Sign: "!=",
      Code: "ne",
      Languages: {
        ENG: "Not equals",
        VIE: "Không bằng"
      }
    },
    {
      Sign: "SW",
      Code: "sw",
      Languages: {
        ENG: "Starts with",
        VIE: "Bắt đầu với"
      }
    },
    {
      Sign: "EW",
      Code: "ew",
      Languages: {
        ENG: "Ends with",
        VIE: "Kết thúc với"
      }
    },
    {
      Sign: "CT",
      Code: "ct",
      Languages: {
        ENG: "Contains",
        VIE: "Chứa"
      }
    },
    {
      Sign: "NC",
      Code: "nc",
      Languages: {
        ENG: "Not contains",
        VIE: "Không chứa"
      }
    },
  ]
  constructor(TextFilter?: any) {
    this.eq = TextFilter !== undefined && TextFilter.eq !== undefined ? TextFilter.eq : null;
    this.ne = TextFilter !== undefined && TextFilter.ne !== undefined ? TextFilter.ne : null;
    this.sw = TextFilter !== undefined && TextFilter.sw !== undefined ? TextFilter.sw : null;
    this.ew = TextFilter !== undefined && TextFilter.ew !== undefined ? TextFilter.ew : null;
    this.ct = TextFilter !== undefined && TextFilter.ct !== undefined ? TextFilter.ct : null;
    this.nc = TextFilter !== undefined && TextFilter.nc !== undefined ? TextFilter.nc : null;
  }
}
export class FilterType {
  Sign: string;
  Code: string;
  Languages: any;
  constructor(FilterType?: any) {
    this.Sign = FilterType !== null && FilterType !== undefined ? FilterType.Sign : null;
    this.Code = FilterType !== null && FilterType !== undefined ? FilterType.Code : null;

  }
}
export class NumberFilterEntity {
  eq: number = null;
  ne: number = null;
  lt: number = null;
  le: number = null;
  gt: number = null;
  ge: number = null;
  static Types: FilterType[] = [
    {
      Sign: "=",
      Code: "eq",
      Languages: {
        ENG: "Equals",
        VIE: "Bằng"
      }
    },
    {
      Sign: "!=",
      Code: "ne",
      Languages: {
        ENG: "Not equals",
        VIE: "Không bằng"
      }
    },
    {
      Sign: "<",
      Code: "lt",
      Languages: {
        ENG: "Less than",
        VIE: "Bắt đầu với"
      }
    },
    {
      Sign: "<=",
      Code: "le",
      Languages: {
        ENG: "Less than or equals",
        VIE: "Nhỏ hơn hoặc bằng"
      }
    },
    {
      Sign: ">",
      Code: "gt",
      Languages: {
        ENG: "Greater than",
        VIE: "Lớn hơn"
      }
    },
    {
      Sign: ">=",
      Code: "ge",
      Languages: {
        ENG: "Greater than or equals",
        VIE: "Lớn hơn hoặc bằng"
      }
    }
  ];
  constructor(NumberFilter?: any) {
    this.eq = NumberFilter !== undefined && NumberFilter.eq !== undefined ? NumberFilter.eq : null;
    this.ge = NumberFilter !== undefined && NumberFilter.ge !== undefined ? NumberFilter.ge : null;
    this.gt = NumberFilter !== undefined && NumberFilter.gt !== undefined ? NumberFilter.gt : null;
    this.le = NumberFilter !== undefined && NumberFilter.le !== undefined ? NumberFilter.le : null;
    this.lt = NumberFilter !== undefined && NumberFilter.lt !== undefined ? NumberFilter.lt : null;
    this.ne = NumberFilter !== undefined && NumberFilter.ne !== undefined ? NumberFilter.ne : null;
  }
}