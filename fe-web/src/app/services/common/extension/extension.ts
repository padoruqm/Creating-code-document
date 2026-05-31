export class Extensions {

  constructor(c?: Extensions) {
    if (c !== undefined && c !== null) {
      Object.assign(this, c);
    }
  }
}
