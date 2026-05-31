export class Constants {

  constructor(c?: Constants) {
    if (c !== undefined && c !== null) {
      Object.assign(this, c);
    }
  }
}
