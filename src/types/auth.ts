export interface LoginResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    permissions: string[];
    permissionIds: number[];
  };
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}