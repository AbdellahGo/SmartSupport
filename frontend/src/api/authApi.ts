import { apiRequest } from './apiClient';
import type {
  ApiSuccessResponse,
  AuthSessionData,
  LoginPayload,
  RegisterPayload,
} from '../types/api';

export async function fetchCurrentSession(): Promise<AuthSessionData> {
  const response = await apiRequest<ApiSuccessResponse<AuthSessionData>>(
    '/api/users/me',
    {
      method: 'GET',
      skipAuthRedirect: true,
    }
  );
  return response.data;
}

export async function loginWithCredentials(
  payload: LoginPayload
): Promise<AuthSessionData> {
  const response = await apiRequest<ApiSuccessResponse<AuthSessionData>>(
    '/api/auth/login',
    {
      method: 'POST',
      body: payload,
      skipAuthRedirect: true,
    }
  );
  return response.data;
}

export async function registerClientAccount(
  payload: RegisterPayload
): Promise<AuthSessionData> {
  const response = await apiRequest<ApiSuccessResponse<AuthSessionData>>(
    '/api/auth/register',
    {
      method: 'POST',
      body: payload,
      skipAuthRedirect: true,
    }
  );
  return response.data;
}

export async function logoutSession(): Promise<void> {
  await apiRequest<ApiSuccessResponse<{ loggedOut: boolean }>>(
    '/api/auth/logout',
    {
      method: 'POST',
      skipAuthRedirect: true,
    }
  );
}
