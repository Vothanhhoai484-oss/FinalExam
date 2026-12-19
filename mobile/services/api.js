import * as SecureStore from 'expo-secure-store';

export const API_URL = 'https://cyberwash2077.onrender.com/api';

const TOKEN_KEY = 'cyberwash_token';

export const saveToken = token =>
    SecureStore.setItemAsync(TOKEN_KEY, token);

export const getToken = () =>
    SecureStore.getItemAsync(TOKEN_KEY);

export const removeToken = () =>
    SecureStore.deleteItemAsync(TOKEN_KEY);

export async function api(endpoint, method = 'GET', body) {
    const token = await getToken();

    const url = API_URL + endpoint;

    console.log('API REQUEST:', method, url);

    const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json'
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 15000);

    try {
        const response = await fetch(url, {
            method,
            headers,
            signal: controller.signal,
            ...(body !== undefined
                ? { body: JSON.stringify(body) }
                : {})
        });

        console.log('API STATUS:', response.status);

        const result = await response.json();

        if (!response.ok || result.success === false) {
            const error = new Error(
                result.message || 'Yêu cầu thất bại'
            );

            error.status = response.status;

            throw error;
        }

        return result;

    } catch (error) {
        console.log('API ERROR:', endpoint, error.message);

        if (error.status) {
            throw error;
        }

        throw new Error(
            'Lỗi kết nối tại ' + endpoint + ': ' + error.message
        );

    } finally {
        clearTimeout(timeout);
    }
}