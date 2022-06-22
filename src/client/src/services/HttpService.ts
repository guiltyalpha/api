import axios from 'axios';

const client = axios.create({
  baseURL: process.env.REACT_APP_API_HOST,
});

const shortenerClient = axios.create({
  baseURL: process.env.REACT_APP_SHORTENER_HOST,
});

const onSuccess = function(response: any) {
  // eslint-disable-next-line no-console
  console.debug('Request Successful!', response);
  return response.data;
};

const onError = function(error: any) {
  console.error('Request Failed:', error.config);

  if (error.response) {
    console.error('Status:',  error.response.status);
    console.error('Data:',    error.response.data);
    console.error('Headers:', error.response.headers);
  } else {
    console.error('Error Message:', error.message);
  }

  return Promise.reject(error.response || error.message);
};

export function request(options: any) {
  return client(options)
    .then(onSuccess)
    .catch(onError);
};

export function shortenerRequest(options: any) {
  return shortenerClient(options)
    .then(onSuccess)
    .catch(onError);
};
