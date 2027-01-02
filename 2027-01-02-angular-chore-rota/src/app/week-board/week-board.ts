import { Component, computed, inject } from '@angular/core';
import { Assignment, DAY_NAMES_FULL } from '../models';
import { RotaService } from '../rota.service';

/** The week at a glance: one column per day, tick jobs off as they get done. */
@Component({
  selector: 'app-week-board',
  imports: [],
  templateUrl: './week-board.html',
  styleUrl: './week-board.css',
})
export class WeekBoard {
  protected readonly rota = inject(RotaService);
  protected readonly dayNames = DAY_NAMES_FULL;

  protected readonly byDay = computed(() => {
    const days: Assignment[][] = DAY_NAMES_FULL.map(() => []);
    for (const a of this.rota.assignments()) {
      days[a.dayIndex].push(a);
    }
    return days;
  });
}
