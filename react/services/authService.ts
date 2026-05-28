export interface User {
    username: string;
    name: string;
}

const API_BASE_URL = 'http://localhost:8080/api/auth';

// In a real application, you would handle JWTs or session cookies.
// This implementation assumes the Spring Boot backend manages sessions via cookies.

export const login = async (username: string, password: string): Promise<User> => {
    const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
    });

    if (response.ok) {
        return response.json();
    } else {
        // Try to parse error message from backend, otherwise throw generic error
        let errorMessage = 'Invalid username or password';
        try {
            const errorBody = await response.json();
            if (errorBody.message) {
                errorMessage = errorBody.message;
            }
        } catch (e) {
            // Ignore if error body is not json
        }
        throw new Error(errorMessage);
    }
};

export const logout = async (): Promise<void> => {
    try {
        await fetch(`${API_BASE_URL}/logout`, {
            method: 'POST',
        });
        // We don't need to check the response.
        // The session will be cleared on the frontend regardless.
    } catch (error) {
        // Also ignore network errors for logout, as the goal is to clear the frontend session.
        console.error("Logout API call failed, proceeding with client-side logout.", error);
    }
};
