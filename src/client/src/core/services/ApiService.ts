import { AxiosRequestConfig } from 'axios';

import { request, shortenerRequest } from '@core/services';

function get(url: string, params?: any): Promise<any> {
  const config: AxiosRequestConfig = {
    url,
    method: 'GET',
  };

  if (params) { config.params = params; }

  return request(config);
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
  get, post, shortenerGet,
};
