import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { DashboardHeaderComponent } from '../../components/dashboard-header/dashboard-header';
import { DashboardSidebarComponent } from '../../components/dashboard-sidebar/dashboard-sidebar';

@Component({
  selector: 'app-dashboard-shell-page',
  imports: [RouterOutlet, DashboardHeaderComponent, DashboardSidebarComponent],
  templateUrl: './dashboard-shell.html',
  styleUrl: './dashboard-shell.css',
})
export class DashboardShellPageComponent {}