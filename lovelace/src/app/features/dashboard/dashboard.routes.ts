import { Routes } from '@angular/router';

import { LearningChatWorkspacePageComponent } from '../learning-chat/pages/learning-chat-workspace/learning-chat-workspace';
import { DashboardHomePageComponent } from './pages/dashboard-home/dashboard-home';
import { DashboardShellPageComponent } from './pages/dashboard-shell/dashboard-shell';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    component: DashboardShellPageComponent,
    children: [
      {
        path: '',
        component: DashboardHomePageComponent,
        title: 'Lovelace – Dashboard',
      },
      {
        path: 'chat',
        component: LearningChatWorkspacePageComponent,
        title: 'Lovelace – Learning Chat',
      },
    ],
  },
];
