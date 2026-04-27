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
  "nombre": string,
  "apellido": string,
  "dni": string,
  "fecha_nacimiento": string,
  "email": string,
  "domicilio": string,
  "telefono": string,
  "user_name": string,
  "password": string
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
  "authenticated": true,
  "usuario": string,
  "user_id": string,
  "message": string,
  "access_token": string,
  "token_type": "bearer",
  "expires_in": 0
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

export interface StudentApiResponse {
  student_id: number;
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
