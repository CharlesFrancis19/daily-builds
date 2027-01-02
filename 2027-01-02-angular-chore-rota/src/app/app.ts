import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FairnessStats } from './fairness-stats/fairness-stats';
import { RotaService } from './rota.service';
import { WeekBoard } from './week-board/week-board';

@Component({
  selector: 'app-root',
  imports: [FormsModule, WeekBoard, FairnessStats],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly rota = inject(RotaService);

  protected newFlatmateName = '';
  protected newChoreName = '';
  protected newChoreEffort = 2;
  protected newChoreTimes = 1;

  protected addFlatmate(): void {
    this.rota.addFlatmate(this.newFlatmateName);
    this.newFlatmateName = '';
  }

  protected addChore(): void {
    this.rota.addChore(this.newChoreName, this.newChoreEffort, this.newChoreTimes);
    this.newChoreName = '';
    this.newChoreEffort = 2;
    this.newChoreTimes = 1;
  }
}
