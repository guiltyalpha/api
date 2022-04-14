import { AxiosRequestConfig } from 'axios';

import { request } from '@core/services';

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

export default {
  get, post,
};
