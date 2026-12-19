import type { AxiosRequestConfig } from "axios";
import apiClient from "@/utils/axios";

export default async function httpRequest<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await apiClient(config);
  return response.data as T;
}
