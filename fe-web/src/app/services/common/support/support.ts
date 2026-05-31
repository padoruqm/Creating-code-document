export class Supports {

  constructor(c?: Supports) {
    if (c !== undefined && c !== null) {
      Object.assign(this, c);
    }
  }
}
