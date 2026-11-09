import axios, { type AxiosRequestConfig } from 'axios';

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4008',
});

export const customInstance = <T>(config: AxiosRequestConfig): Promise<T> => {
  const controller = new AbortController();
  const promise = axiosInstance({ ...config, signal: controller.signal }).then(
    (response) => response.data,
  );

  // @ts-expect-error orval attaches `cancel` to the promise for react-query's query cancellation
  promise.cancel = () => controller.abort();

  return promise;
};

export default customInstance;
