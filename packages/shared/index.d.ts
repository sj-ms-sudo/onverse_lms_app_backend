export type Role = 'student' | 'admin';
export interface Me { id: string; email: string; role: Role; paid: boolean }
export interface AuthResponse { token: string }
