import { Component } from '@angular/core';

import { LearningChatCanvasComponent } from '../../components/learning-chat-canvas/learning-chat-canvas';
import { LearningChatConsoleComponent } from '../../components/learning-chat-console/learning-chat-console';

@Component({
  selector: 'app-learning-chat-workspace-page',
  imports: [LearningChatConsoleComponent, LearningChatCanvasComponent],
  templateUrl: './learning-chat-workspace.html',
  styleUrl: './learning-chat-workspace.css',
})
export class LearningChatWorkspacePageComponent {}