import { api } from "../api-client";
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  UserDto,
} from "@/types/auth";

export const authApi = {
  register: (req: RegisterRequest) =>
    api.post<AuthResponse, RegisterRequest>("/api/auth/register", req, {
      skipUnauthorizedHandler: true,
    }),

  login: (req: LoginRequest) =>
    api.post<AuthResponse, LoginRequest>("/api/auth/login", req, {
      skipUnauthorizedHandler: true,
    }),

  me: () => api.get<UserDto>("/api/auth/me"),
};
