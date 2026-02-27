/**
 * DateRange Value Object
 *
 * Represents an inclusive date range for reporting purposes.
 * Immutable.
 */
export class DateRange {
  private readonly _start: Date;
  private readonly _end: Date;

  private constructor(start: Date, end: Date) {
    this._start = start;
    this._end = end;
  }

  static create(start: Date, end: Date): DateRange {
    if (start > end) {
      throw new Error('DateRange start must be before or equal to end');
    }
    return new DateRange(new Date(start), new Date(end));
  }

  /**
   * Creates a DateRange covering an entire month.
   * @param year Full year (e.g. 2026)
   * @param month 1-indexed month (1 = January, 12 = December)
   */
  static forMonth(year: number, month: number): DateRange {
    const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const end = new Date(year, month, 0, 23, 59, 59, 999);
    return new DateRange(start, end);
  }

  get start(): Date {
    return new Date(this._start);
  }

  get end(): Date {
    return new Date(this._end);
  }

  contains(date: Date): boolean {
    return date >= this._start && date <= this._end;
  }

  overlaps(other: DateRange): boolean {
    return this._start <= other._end && this._end >= other._start;
  }

  equals(other: DateRange): boolean {
    return (
      this._start.getTime() === other._start.getTime() &&
      this._end.getTime() === other._end.getTime()
    );
  }

  toString(): string {
    return `${this._start.toISOString()} - ${this._end.toISOString()}`;
  }
}
