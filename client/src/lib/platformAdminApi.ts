import axios from "axios";
import { getPlatformAdminToken } from "@/lib/platformAdminAuth";

// Separate axios instance from the academy `api` — same backend, but its
// interceptor reads the platform-admin-specific token so the two auth
// systems never mix on the wire.
const platformAdminApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

platformAdminApi.interceptors.request.use((config) => {
  const token = getPlatformAdminToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default platformAdminApi;
