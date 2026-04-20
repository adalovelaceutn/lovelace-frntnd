export interface AuthUser {
  id?: string;
  alumnoId?: string;
  username: string;
  name: string;
  lastName?: string;
  email?: string;
  dni?: string;
  birthDate?: string;
  address?: string | null;
  phone?: string | null;
}

export interface LoginPayload {
  username: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  dni: string;
  birthDate: string;
  email: string;
  address: string;
  phone: string;
  username: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: AuthUser;
  accessToken?: string;
  tokenType?: string;
  expiresIn?: number | null;
}

export interface LoginApiResponse {
  authenticated: boolean;
  usuario: string | null;
  user_id: string | null;
  message: string;
  access_token: string | null;
  token_type: string;
  expires_in: number | null;
}

export interface RegisterApiResponse {
  registered: boolean;
  alumno_id: string;
  user_id: string;
  user_name: string;
  message: string;
  access_token: string | null;
  token_type: string;
  expires_in: number | null;
}

export interface MeApiResponse {
  alumno_id: string;
  user_id: string;
  user_name: string;
  nombre: string;
  apellido: string;
  dni: string;
  fecha_nacimiento: string;
  email: string;
  domicilio: string | null;
  telefono: string | null;
}

export interface LogoutApiResponse {
  logged_out: boolean;
  message: string;
}

export interface StoredAuthSession {
  user: AuthUser;
  accessToken: string;
  tokenType: string;
  expiresIn?: number | null;
}
