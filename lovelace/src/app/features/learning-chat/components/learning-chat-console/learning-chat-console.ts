import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

import {
  LearningChatContentCard,
  LearningChatMessage,
  LearningChatSuggestion,
} from '../../models/learning-chat.model';
import { LearningChatService } from '../../services/learning-chat.service';

const STARTER_SUGGESTIONS: LearningChatSuggestion[] = [
  {
    label: 'Explicame con un ejemplo',
    prompt: 'Explicame este tema con un ejemplo concreto y un lenguaje simple.',
  },
  {
    label: 'Dame un ejercicio guiado',
    prompt: 'Proponeme un ejercicio corto y guiame paso a paso sin resolverlo por completo.',
  },
  {
    label: 'Chequea mi respuesta',
    prompt: 'Voy a intentar resolverlo. Cuando te escriba, revisa mi razonamiento y marcame solo el siguiente ajuste.',
  },
];

const STARTER_CONTENT: LearningChatContentCard[] = [
  {
    title: 'Objetivo de trabajo',
    description: 'Usa la consola para pedir una explicacion, practicar un ejercicio o validar una respuesta antes de avanzar.',
    tag: 'Sesion',
  },
  {
    title: 'Modo de apoyo',
    description: 'El agente puede darte pistas progresivas, ejemplos y feedback correctivo segun tu nivel de autonomia.',
    tag: 'Andamiaje',
  },
];

@Component({
  selector: 'app-learning-chat-console',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './learning-chat-console.html',
  styleUrl: './learning-chat-console.css',
})
export class LearningChatConsoleComponent {
  private readonly fb = inject(FormBuilder);
  private readonly learningChatService = inject(LearningChatService);

  readonly title = input('Consola de Trabajo');
  readonly subtitle = input('Dialogo guiado con el agente y contenido contextual para sostener la sesion.');
  readonly showContextCards = input(true);

  readonly loading = signal(false);
  readonly feedback = signal('');
  readonly suggestions = signal<LearningChatSuggestion[]>(STARTER_SUGGESTIONS);
  readonly contentCards = signal<LearningChatContentCard[]>(STARTER_CONTENT);
  readonly autonomyScore = signal(62);
  readonly messages = signal<LearningChatMessage[]>([
    this.createMessage(
      'assistant',
      'Soy tu consola de trabajo. Podes pedirme una explicacion, un ejercicio guiado o feedback sobre una respuesta propia.',
    ),
  ]);

  readonly form = this.fb.nonNullable.group({
    prompt: ['', [Validators.required, Validators.minLength(4)]],
  });

  readonly promptLength = computed(() => this.form.controls.prompt.value.trim().length);

  sendPrompt(prefilledPrompt?: string): void {
    const prompt = (prefilledPrompt ?? this.form.controls.prompt.getRawValue()).trim();

    if (prompt.length < 4 || this.loading()) {
      this.form.controls.prompt.markAsTouched();
      return;
    }

    const userMessage = this.createMessage('user', prompt);
    const nextHistory = [...this.messages(), userMessage];

    this.messages.set(nextHistory);
    this.feedback.set('');
    this.form.reset();
    this.loading.set(true);

    this.learningChatService.sendMessage(prompt, nextHistory)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (exchange) => {
          this.messages.update((messages) => [
            ...messages,
            this.createMessage('assistant', exchange.assistantMessage),
          ]);

          if (exchange.suggestions.length > 0) {
            this.suggestions.set(exchange.suggestions);
          }

          if (exchange.contentCards.length > 0) {
            this.contentCards.set(exchange.contentCards);
          }

          if (exchange.autonomyScore !== null) {
            this.autonomyScore.set(exchange.autonomyScore);
          }
        },
        error: (error: Error) => {
          this.feedback.set(error.message);
        },
      });
  }

  useSuggestion(suggestion: LearningChatSuggestion): void {
    this.form.controls.prompt.setValue(suggestion.prompt);
    this.sendPrompt(suggestion.prompt);
  }

  onEnter(event: Event): void {
    const keyboard = event as KeyboardEvent;
    if (!keyboard.shiftKey) {
      event.preventDefault();
      this.sendPrompt();
    }
  }

  trackByMessageId(_: number, message: LearningChatMessage): string {
    return message.id;
  }

  trackBySuggestion(_: number, suggestion: LearningChatSuggestion): string {
    return suggestion.label;
  }

  trackByCard(_: number, card: LearningChatContentCard): string {
    return `${card.tag}:${card.title}`;
  }

  private createMessage(role: LearningChatMessage['role'], text: string): LearningChatMessage {
    return {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`,
      role,
      text,
      timestamp: new Date().toISOString(),
    };
  }
}