import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, PercentPipe } from '@angular/common';

import { AuthService } from '../../../auth/services/auth.service';
import { DashboardService } from '../../services/dashboard.service';
import { StudentProfileMetadata, StudentProfileResponse } from '../../models/student-profile.model';

/** SVG layout constants — kolb values are proportions in [0, 1] */
const CX = 120;
const CY = 110;
const RADIUS = 75;

function norm(v: number): number {
  return Math.min(Math.max(v, 0), 1);
}

@Component({
  selector: 'app-learning-identity-panel',
  imports: [CommonModule, PercentPipe],
  templateUrl: './learning-identity-panel.html',
  styleUrl: './learning-identity-panel.css',
})
export class LearningIdentityPanelComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly dashboardService = inject(DashboardService);

  readonly profile = signal<StudentProfileResponse | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  /** Polygon points string for the data shape */
  readonly radarPoints = computed(() => {
    const k = this.profile()?.metadata?.kolb_profile;
    if (!k) return `${CX},${CY} ${CX},${CY} ${CX},${CY} ${CX},${CY}`;

    const ax = { x: CX,                      y: CY - norm(k.activo)     * RADIUS };
    const pr = { x: CX + norm(k.pragmatico) * RADIUS, y: CY };
    const re = { x: CX,                      y: CY + norm(k.reflexivo)  * RADIUS };
    const te = { x: CX - norm(k.teorico)    * RADIUS, y: CY };

    return `${ax.x},${ax.y} ${pr.x},${pr.y} ${re.x},${re.y} ${te.x},${te.y}`;
  });

  /** Individual dot positions with label/value */
  readonly radarDots = computed(() => {
    const k = this.profile()?.metadata?.kolb_profile;
    if (!k) return [];

    return [
      { x: CX,                      y: CY - norm(k.activo)     * RADIUS, label: 'Activo',    value: k.activo },
      { x: CX + norm(k.pragmatico) * RADIUS, y: CY,                     label: 'Pragmático', value: k.pragmatico },
      { x: CX,                      y: CY + norm(k.reflexivo)  * RADIUS, label: 'Reflexivo',  value: k.reflexivo },
      { x: CX - norm(k.teorico)    * RADIUS, y: CY,                     label: 'Teórico',    value: k.teorico },
    ];
  });

  readonly preferencia = computed(() => this.profile()?.preferencia_principal ?? null);

  readonly evidenciaTexto = computed(() => {
    const ev = this.profile()?.evidencia;
    return ev && ev.length > 0 ? ev[0].texto : null;
  });

  readonly profileBuilt = computed(() => this.profile()?.profile_built ?? false);

  /** Grid ring radii (25 %, 50 %, 75 %, 100 %) */
  readonly gridRings = [RADIUS * 0.25, RADIUS * 0.5, RADIUS * 0.75, RADIUS];
  readonly cx = CX;
  readonly cy = CY;

  ngOnInit(): void {
    const studentId = this.auth.currentUser()?.alumnoId;
    if (!studentId) {
      this.error.set('No se encontró el identificador del estudiante.');
      this.loading.set(false);
      return;
    }

    this.dashboardService.getStudentProfile(studentId).subscribe({
      next: (data) => {
        this.profile.set(data);
        this.loading.set(false);
        console.log('Perfil de aprendizaje cargado:', data);
      },
      error: () => {
        this.error.set('No se pudo cargar tu perfil de aprendizaje.');
        this.loading.set(false);
      },
    });
  }
}
