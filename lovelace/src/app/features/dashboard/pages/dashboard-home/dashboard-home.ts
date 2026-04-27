import { Component } from '@angular/core';

import { KnowledgeMapPanelComponent } from '../../components/knowledge-map-panel/knowledge-map-panel';
import { LearningIdentityPanelComponent } from '../../components/learning-identity-panel/learning-identity-panel';
import { ChatConsolePanelComponent } from '../../components/chat-console-panel/chat-console-panel';
import { AcademicStatusPanelComponent } from '../../components/academic-status-panel/academic-status-panel';

@Component({
  selector: 'app-dashboard-home',
  imports: [
    KnowledgeMapPanelComponent,
    LearningIdentityPanelComponent,
    ChatConsolePanelComponent,
    AcademicStatusPanelComponent,
  ],
  templateUrl: './dashboard-home.html',
  styleUrl: './dashboard-home.css',
})
export class DashboardHomePageComponent {}
