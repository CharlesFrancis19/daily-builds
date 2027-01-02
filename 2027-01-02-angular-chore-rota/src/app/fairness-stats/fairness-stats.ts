import { Component, inject } from '@angular/core';
import { RotaService } from '../rota.service';

/** Who is carrying how much of the week's load — effort, share and done count. */
@Component({
  selector: 'app-fairness-stats',
  imports: [],
  templateUrl: './fairness-stats.html',
  styleUrl: './fairness-stats.css',
})
export class FairnessStats {
  protected readonly rota = inject(RotaService);
}
