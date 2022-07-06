import { AxiosRequestConfig } from 'axios';

import { request, shortenerRequest } from '@services';

function get(url: string, params?: any): Promise<any> {
  const config: AxiosRequestConfig = {
    url,
    method: 'GET',
  };

  if (params) { config.params = params; }

  return request(config);
}

function put(url: string, data?: any): Promise<any> {
  return request({
    url,
    method: 'PUT',
    data,
  });
}

function post(url: string, data: any) {
  return request({
    url: url,
    method: 'POST',
    data,
  });
}

function shortenerGet(url: string, params?: any): Promise<any> {
  const config: AxiosRequestConfig = {
    url,
    method: 'GET',
  };

  if (params) { config.params = params; }

  return shortenerRequest(config);
}

export default {
  get, post, put, shortenerGet,
};
