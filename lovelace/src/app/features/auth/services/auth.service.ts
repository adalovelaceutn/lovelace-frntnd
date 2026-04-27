import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, switchMap, tap, throwError } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  AuthResponse,
  AuthUser,
  LoginApiResponse,
  LoginPayload,
  LogoutApiResponse,
  StudentApiResponse,
  RegisterApiResponse,
  RegisterPayload,
  StoredAuthSession,
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly apiBaseUrl = environment.apiUrl;
  private readonly localStorageKey = 'lovelace.auth.local';
  private readonly sessionStorageKey = 'lovelace.auth.session';
  private readonly initialSession = this.restoreSession();

  private readonly currentUserState = signal<AuthUser | null>(this.initialSession?.user ?? null);
  private readonly accessTokenState = signal<string | null>(this.initialSession?.accessToken ?? null);

  readonly currentUser = this.currentUserState.asReadonly();
  readonly isAuthenticated = computed(() => !!this.accessTokenState());

  constructor() {
    if (this.accessTokenState()) {
      this.fetchCurrentUser().subscribe({
        error: () => this.clearSession(),
      });
    }
  }

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http.post<LoginApiResponse>(`${this.apiBaseUrl}/login`, {
      usuario: payload.username.trim(),
      password: payload.password,
    }).pipe(
      map((response) => {
        if (!response.authenticated || !response.access_token) {
          throw new Error(response.message || 'No se pudo iniciar sesión.');
        }

        const username = response.usuario ?? payload.username.trim();
        const user: AuthUser = {
          id: response.user_id ?? undefined,
          username,
          name: username,
          email: username.includes('@') ? username : undefined,
        };

        return {
          success: true,
          message: response.message,
          user,
          accessToken: response.access_token,
          tokenType: response.token_type,
          expiresIn: response.expires_in,
        } satisfies AuthResponse;
      }),
      tap((response) => this.persistSession(response, payload.rememberMe)),
      switchMap((initial) =>
        this.fetchCurrentUser().pipe(
          catchError(() => of(initial)),
        )
      ),
      catchError((error) => this.handleError(error, 'No se pudo iniciar sesión.')),
    );
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<RegisterApiResponse>(`${this.apiBaseUrl}/register`, {
      nombre: payload.nombre,
      apellido: payload.apellido,
      dni: payload.dni,
      fecha_nacimiento: payload.fecha_nacimiento,
      email: payload.email,
      domicilio: payload.domicilio || null,
      telefono: payload.telefono || null,
      user_name: payload.user_name.trim(),
      password: payload.password,
    }).pipe(
      map((response) => {
        const user: AuthUser = {
          id: response.user_id,
          alumnoId: String(response.alumno_id),
          username: response.user_name,
          name: payload.nombre,
          lastName: payload.apellido,
          email: payload.email,
          dni: payload.dni,
          birthDate: payload.fecha_nacimiento,
          address: payload.domicilio || null,
          phone: payload.telefono || null,
        };

        return {
          success: response.registered,
          message: response.message,
          user,
          accessToken: response.access_token ?? undefined,
          tokenType: response.token_type,
          expiresIn: response.expires_in,
        } satisfies AuthResponse;
      }),
      tap((response) => {
        if (response.accessToken) {
          this.persistSession(response, true);
          return;
        }

        this.currentUserState.set(response.user);
      }),
      catchError((error) => this.handleError(error, 'No se pudo registrar la cuenta.')),
    );
  }

  fetchCurrentUser(): Observable<AuthResponse> {
    if (!this.getAccessToken()) {
      return throwError(() => new Error('No hay una sesión activa.'));
    }

    return this.http.get<StudentApiResponse>(`${this.apiBaseUrl}/student`).pipe(
      map((response) => ({
        success: true,
        message: 'Sesión recuperada correctamente.',
        user: {
          id: response.user_id,
          alumnoId: String(response.student_id),
          username: response.user_name,
          name: response.nombre,
          lastName: response.apellido,
          email: response.email,
          dni: response.dni,
          birthDate: response.fecha_nacimiento,
          address: response.domicilio,
          phone: response.telefono,
        },
        accessToken: this.getAccessToken() ?? undefined,
      }) satisfies AuthResponse),
      tap((response) => {
        this.currentUserState.set(response.user);
        this.updateStoredUser(response.user);
      }),
      catchError((error) => this.handleError(error, 'No se pudo recuperar la sesión.')),
    );
  }

  logout(): Observable<string> {
    if (!this.getAccessToken()) {
      this.clearSession();
      return of('Sesión finalizada.');
    }

    return this.http.post<LogoutApiResponse>(`${this.apiBaseUrl}/logout`, {}).pipe(
      map((response) => response.message),
      tap(() => this.clearSession()),
      catchError(() => {
        this.clearSession();
        return of('Sesión finalizada localmente.');
      }),
    );
  }

  getAccessToken(): string | null {
    return this.accessTokenState() ?? this.restoreSession()?.accessToken ?? null;
  }

  private persistSession(response: AuthResponse, rememberMe: boolean): void {
    if (!response.accessToken) {
      return;
    }

    const session: StoredAuthSession = {
      user: response.user,
      accessToken: response.accessToken,
      tokenType: response.tokenType ?? 'bearer',
      expiresIn: response.expiresIn,
    };

    this.writeSession(this.localStorageKey, rememberMe ? session : null);
    this.writeSession(this.sessionStorageKey, rememberMe ? null : session);

    this.currentUserState.set(response.user);
    this.accessTokenState.set(response.accessToken);
  }

  private updateStoredUser(user: AuthUser): void {
    for (const key of [this.localStorageKey, this.sessionStorageKey]) {
      const stored = this.readSession(key);
      if (stored) {
        this.writeSession(key, { ...stored, user });
      }
    }
  }

  private clearSession(): void {
    this.writeSession(this.localStorageKey, null);
    this.writeSession(this.sessionStorageKey, null);
    this.currentUserState.set(null);
    this.accessTokenState.set(null);
  }

  private restoreSession(): StoredAuthSession | null {
    return this.readSession(this.localStorageKey) ?? this.readSession(this.sessionStorageKey);
  }

  private readSession(storageKey: string): StoredAuthSession | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const storage = storageKey === this.localStorageKey ? window.localStorage : window.sessionStorage;
    const raw = storage.getItem(storageKey);

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as StoredAuthSession;
    } catch {
      storage.removeItem(storageKey);
      return null;
    }
  }

  private writeSession(storageKey: string, session: StoredAuthSession | null): void {
    if (typeof window === 'undefined') {
      return;
    }

    const storage = storageKey === this.localStorageKey ? window.localStorage : window.sessionStorage;

    if (!session) {
      storage.removeItem(storageKey);
      return;
    }

    storage.setItem(storageKey, JSON.stringify(session));
  }

  private handleError(error: unknown, fallbackMessage: string): Observable<never> {
    return throwError(() => new Error(this.extractErrorMessage(error) ?? fallbackMessage));
  }

  private extractErrorMessage(error: unknown): string | null {
    if (error instanceof HttpErrorResponse) {
      if (typeof error.error?.detail === 'string') {
        return error.error.detail;
      }

      if (typeof error.error?.message === 'string') {
        return error.error.message;
      }
    }

    if (error instanceof Error) {
      return error.message;
    }

    return null;
  }
}
