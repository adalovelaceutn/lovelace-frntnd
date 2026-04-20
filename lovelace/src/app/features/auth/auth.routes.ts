import { Routes } from '@angular/router';

import { LoginPageComponent } from './pages/login/login-page';
import { RegisterPageComponent } from './pages/register/register-page';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
  {
    path: 'login',
    component: LoginPageComponent,
    title: 'Iniciar sesión',
  },
  {
    path: 'register',
    component: RegisterPageComponent,
    title: 'Crear cuenta',
  },
];
