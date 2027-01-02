export interface Flatmate {
  id: string;
  name: string;
}

export interface Chore {
  id: string;
  name: string;
  /** Effort points, 1 (quick) to 5 (big job). Used to balance the load. */
  effort: number;
  /** How many times this chore happens each week, 1 to 7. */
  timesPerWeek: number;
}

export interface Assignment {
  id: string;
  choreId: string;
  flatmateId: string;
  /** 0 = Monday ... 6 = Sunday. */
  dayIndex: number;
  done: boolean;
}

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DAY_NAMES_FULL = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
