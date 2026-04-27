export interface KolbProfile {
  activo: number;
  reflexivo: number;
  teorico: number;
  pragmatico: number;
}

export interface ProfileEvidencia {
  texto: string;
  origen: string;
  timestamp: string;
}

export interface StudentProfileMetadata {
  profile_built: boolean;
  alumno_id: string;
  updated_at: string;
  kolb_profile: KolbProfile;
  preferencia_principal: string;
  evidencia: ProfileEvidencia[];
}

export interface StudentProfileResponse {
  student_id: string;
  profile_built: boolean;
  activo: number;
  reflexivo: number;
  teorico: number;
  pragmatico: number;
  preferencia_principal: string;
  evidencia: ProfileEvidencia[];
  metadata: StudentProfileMetadata;
}
