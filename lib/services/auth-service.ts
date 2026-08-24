/* Authentication service barrel: stable domain API composed from one-endpoint modules. */
import { currentAdminEndpoint } from "./auth/current-admin-endpoint";
import { loginEndpoint } from "./auth/login-endpoint";
import { logoutEndpoint } from "./auth/logout-endpoint";
export const authService = { login: loginEndpoint, logout: logoutEndpoint, current: currentAdminEndpoint };
