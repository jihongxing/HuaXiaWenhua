declare module 'lunar-javascript' {
  export class Solar {
    static fromDate(date: Date): Solar;
    static fromYmd(year: number, month: number, day: number): Solar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getLunar(): Lunar;
  }

  export class Lunar {
    static fromYmd(year: number, month: number, day: number): Lunar;
    static fromDate(date: Date): Lunar;
    getSolar(): Solar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getJieQi(): string | null;
  }

  export class SolarTerm {
    static getJieQi(year: number): JieQi[];
    getName(): string;
    getSolar(): Solar;
  }

  export interface JieQi {
    getName(): string;
    getSolar(): Solar;
  }
}
