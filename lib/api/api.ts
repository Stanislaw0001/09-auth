import axios from 'axios';

const baseURL = process.env.API_URL + '/api';

export const api = axios.create({
    baseURL,
    withCredentials: true,
});