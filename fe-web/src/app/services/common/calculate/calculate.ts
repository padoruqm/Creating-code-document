export class Calculates {
  constructor(c?: Calculates) {
    if (c !== undefined && c !== null) {
      Object.assign(this, c);
    }
  }
}
