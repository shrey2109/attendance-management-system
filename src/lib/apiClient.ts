// API client with automatic token handling

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class ApiClient {
  private getAuthHeaders(): HeadersInit {
    return {
      "Content-Type": "application/json",
    };
  }

  async get<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(endpoint, {
        method: "GET",
        headers: this.getAuthHeaders(),
        credentials: "include",
      });
      if (!response.ok && response.status === 401) {
        localStorage.removeItem("user");
        window.location.href = "/login";
        throw new Error("Unauthorized");
      }
      return await response.json();
    } catch (error) {
      console.error("API GET Error:", error);
      throw error;
    }
  }

  async post<T = any>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: this.getAuthHeaders(),
        credentials: "include",
        body: data ? JSON.stringify(data) : undefined,
      });
      if (!response.ok && response.status === 401) {
        localStorage.removeItem("user");
        window.location.href = "/login";
        throw new Error("Unauthorized");
      }
      return await response.json();
    } catch (error) {
      console.error("API POST Error:", error);
      throw error;
    }
  }

  async put<T = any>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(endpoint, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        credentials: "include",
        body: data ? JSON.stringify(data) : undefined,
      });
      if (!response.ok && response.status === 401) {
        localStorage.removeItem("user");
        window.location.href = "/login";
        throw new Error("Unauthorized");
      }
      return await response.json();
    } catch (error) {
      console.error("API PUT Error:", error);
      throw error;
    }
  }

  async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: this.getAuthHeaders(),
        credentials: "include",
      });
      if (!response.ok && response.status === 401) {
        localStorage.removeItem("user");
        window.location.href = "/login";
        throw new Error("Unauthorized");
      }
      return await response.json();
    } catch (error) {
      console.error("API DELETE Error:", error);
      throw error;
    }
  }
}

export const apiClient = new ApiClient();
