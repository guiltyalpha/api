import axios from 'axios'

const client = axios.create({
  baseURL: process.env.REACT_APP_API_HOST,
});

console.log(process.env.REACT_APP_API_HOST);

const request = function(options: any) {
  const onSuccess = function(response: any) {
    console.debug('Request Successful!', response);
    return response.data;
  }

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
  }

  return client(options)
    .then(onSuccess)
    .catch(onError);
}

export default request;
