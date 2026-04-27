import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { StudentProfileResponse } from '../models/student-profile.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiUrl;

  getStudentProfile(studentId: string): Observable<StudentProfileResponse> {
    return this.http.post<StudentProfileResponse>(`${this.apiBaseUrl}/profile`, {
      student_id: studentId,
    });
  }
}
