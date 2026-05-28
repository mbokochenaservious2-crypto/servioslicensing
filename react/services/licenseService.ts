import { License } from '../types';

const API_BASE_URL = 'http://localhost:8080/api/licenses';

// A helper function to handle API responses and errors
async function handleResponse<T>(response: Response): Promise<T> {
    if (response.ok) {
        if (response.status === 204) { // No Content
            return Promise.resolve({} as T);
        }
        return response.json();
    } else {
        const errorText = await response.text();
        let errorMessage = `API Error: ${response.status} ${response.statusText}`;
        try {
            const errorJson = JSON.parse(errorText);
            errorMessage = errorJson.message || errorJson.error || errorMessage;
        } catch (e) {
            // The error response was not JSON, use the raw text if available
            if (errorText) {
                errorMessage = errorText;
            }
        }
        throw new Error(errorMessage);
    }
}


export const getLicenses = async (): Promise<License[]> => {
    const response = await fetch(API_BASE_URL);
    return handleResponse<License[]>(response);
};

export const getLicenseById = async (id: string): Promise<License | undefined> => {
    const response = await fetch(`${API_BASE_URL}/${id}`);
    return handleResponse<License>(response);
};

export const addLicense = async (license: Omit<License, 'id'>): Promise<License> => {
    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(license),
    });
    return handleResponse<License>(response);
};

export const updateLicense = async (updatedLicense: License): Promise<License> => {
    const response = await fetch(`${API_BASE_URL}/${updatedLicense.id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedLicense),
    });
    return handleResponse<License>(response);
};

export const deleteLicense = async (id: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
    });
    await handleResponse(response);
};

export const sendExpiryNotifications = async (): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/send-expiry-notifications`, {
        method: 'POST',
    });
    return handleResponse<{ message: string }>(response);
};

export const adjustFees = async (percentage: number): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/adjust-fees`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ percentage }),
    });
    return handleResponse<{ message: string }>(response);
};
