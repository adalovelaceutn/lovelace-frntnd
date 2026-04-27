import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';

import { LEARNING_CHAT_API_PATH } from '../../../core/config/api.config';
import { AuthService } from '../../auth/services/auth.service';
import { environment } from '../../../../environments/environment';
import {
  LearningChatContentCard,
  LearningChatExchange,
  LearningChatHistoryEntry,
  LearningChatMessage,
  LearningChatRequest,
  LearningChatSuggestion,
} from '../models/learning-chat.model';

@Injectable({
  providedIn: 'root'
})
export class LearningChatService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);

  private readonly endpoint = `${environment.apiUrl}${LEARNING_CHAT_API_PATH}`;

  sendMessage(message: string, history: LearningChatMessage[]): Observable<LearningChatExchange> {
    const payload: LearningChatRequest = {
      student_id: this.authService.currentUser()?.alumnoId ?? '',
      message: message.trim(),
      history: this.toHistory(history.slice(0, -1)),
    };

    return this.http.post<unknown>(this.endpoint, payload).pipe(
      map((response) => this.normalizeResponse(response)),
      catchError((error) => this.handleError(error)),
    );
  }

  private toHistory(history: LearningChatMessage[]): LearningChatHistoryEntry[] {
    return history
      .filter((message): message is LearningChatMessage & { role: 'assistant' | 'user' } => message.role !== 'system')
      .map((message) => ({
        role: message.role,
        content: message.text,
      }));
  }

  private normalizeResponse(response: unknown): LearningChatExchange {
    return {
      assistantMessage: this.extractAssistantMessage(response)
        ?? 'Recibi tu mensaje, pero la API no devolvio una respuesta interpretable.',
      suggestions: this.extractSuggestions(response),
      contentCards: this.extractContentCards(response),
      autonomyScore: this.extractAutonomyScore(response),
    };
  }

  private extractAssistantMessage(response: unknown): string | null {
    const candidates = [
      this.readStringField(response, 'message'),
      this.readStringField(response, 'reply'),
      this.readStringField(response, 'response'),
      this.readStringField(response, 'answer'),
      this.readNestedStringField(response, 'assistant', 'message'),
      this.readNestedStringField(response, 'assistant', 'content'),
      this.readNestedStringField(response, 'data', 'message'),
      this.readNestedStringField(response, 'data', 'reply'),
      this.readNestedStringField(response, 'result', 'message'),
      this.readNestedStringField(response, 'result', 'content'),
      this.readStringField(response, 'content'),
      this.readStringField(response, 'text'),
    ];

    return candidates.find((candidate) => !!candidate?.trim())?.trim() ?? null;
  }

  private extractSuggestions(response: unknown): LearningChatSuggestion[] {
    const candidates = [
      this.readArrayField(response, 'suggestions'),
      this.readArrayField(response, 'quickReplies'),
      this.readArrayField(response, 'quick_replies'),
      this.readArrayField(response, 'followUps'),
      this.readArrayField(response, 'follow_ups'),
    ];

    const rawSuggestions = candidates.find((candidate) => candidate.length > 0) ?? [];

    return rawSuggestions
      .map((entry) => this.normalizeSuggestion(entry))
      .filter((entry): entry is LearningChatSuggestion => entry !== null)
      .slice(0, 4);
  }

  private extractContentCards(response: unknown): LearningChatContentCard[] {
    const candidates = [
      this.readArrayField(response, 'content'),
      this.readArrayField(response, 'cards'),
      this.readArrayField(response, 'resources'),
      this.readArrayField(response, 'artifacts'),
      this.readArrayField(response, 'highlights'),
    ];

    const rawCards = candidates.find((candidate) => candidate.length > 0) ?? [];

    return rawCards
      .map((entry) => this.normalizeCard(entry))
      .filter((entry): entry is LearningChatContentCard => entry !== null)
      .slice(0, 3);
  }

  private extractAutonomyScore(response: unknown): number | null {
    const candidates = [
      this.readNumberField(response, 'autonomyScore'),
      this.readNumberField(response, 'autonomy_score'),
      this.readNestedNumberField(response, 'metadata', 'autonomyScore'),
      this.readNestedNumberField(response, 'metadata', 'autonomy_score'),
    ];

    return candidates.find((candidate) => candidate !== null) ?? null;
  }

  private normalizeSuggestion(entry: unknown): LearningChatSuggestion | null {
    if (typeof entry === 'string' && entry.trim()) {
      return {
        label: entry.trim(),
        prompt: entry.trim(),
      };
    }

    if (!this.isRecord(entry)) {
      return null;
    }

    const label = this.readStringField(entry, 'label')
      ?? this.readStringField(entry, 'title')
      ?? this.readStringField(entry, 'text')
      ?? this.readStringField(entry, 'prompt');

    const prompt = this.readStringField(entry, 'prompt')
      ?? this.readStringField(entry, 'value')
      ?? label;

    if (!label?.trim() || !prompt?.trim()) {
      return null;
    }

    return {
      label: label.trim(),
      prompt: prompt.trim(),
    };
  }

  private normalizeCard(entry: unknown): LearningChatContentCard | null {
    if (typeof entry === 'string' && entry.trim()) {
      return {
        title: entry.trim(),
        description: 'Contenido sugerido por el agente para continuar la sesion.',
        tag: 'Sugerencia',
      };
    }

    if (!this.isRecord(entry)) {
      return null;
    }

    const title = this.readStringField(entry, 'title')
      ?? this.readStringField(entry, 'name')
      ?? this.readStringField(entry, 'heading');

    const description = this.readStringField(entry, 'description')
      ?? this.readStringField(entry, 'summary')
      ?? this.readStringField(entry, 'content')
      ?? this.readStringField(entry, 'text');

    const tag = this.readStringField(entry, 'tag')
      ?? this.readStringField(entry, 'type')
      ?? this.readStringField(entry, 'kind')
      ?? 'Recurso';

    if (!title?.trim() || !description?.trim()) {
      return null;
    }

    return {
      title: title.trim(),
      description: description.trim(),
      tag: tag.trim(),
    };
  }

  private readStringField(value: unknown, key: string): string | null {
    if (!this.isRecord(value)) {
      return null;
    }

    const candidate = value[key];
    return typeof candidate === 'string' ? candidate : null;
  }

  private readNumberField(value: unknown, key: string): number | null {
    if (!this.isRecord(value)) {
      return null;
    }

    const candidate = value[key];
    return typeof candidate === 'number' ? Math.max(0, Math.min(100, candidate)) : null;
  }

  private readNestedStringField(value: unknown, parentKey: string, childKey: string): string | null {
    if (!this.isRecord(value)) {
      return null;
    }

    return this.readStringField(value[parentKey], childKey);
  }

  private readNestedNumberField(value: unknown, parentKey: string, childKey: string): number | null {
    if (!this.isRecord(value)) {
      return null;
    }

    return this.readNumberField(value[parentKey], childKey);
  }

  private readArrayField(value: unknown, key: string): unknown[] {
    if (!this.isRecord(value)) {
      return [];
    }

    const candidate = value[key];
    return Array.isArray(candidate) ? candidate : [];
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  private handleError(error: unknown): Observable<never> {
    const fallbackMessage = `No se pudo conectar la consola con ${this.endpoint}. Ajusta la ruta si tu backend publica el chat en otro endpoint.`;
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