import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-1c846586`;

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin' | 'super_admin';
}

interface Session {
  id: string;
  access_token: string;
  expires_at: string;
}

interface AuthResponse {
  user: User;
  session: Session;
}

class ApiService {
  private accessToken: string | null = null;
  private currentUser: User | null = null;

  constructor() {
    // تحميل الجلسة المحفوظة عند البدء
    this.loadStoredSession();
  }

  private loadStoredSession() {
    try {
      const token = localStorage.getItem('access_token');
      const user = localStorage.getItem('current_user');
      
      if (token && user) {
        this.accessToken = token;
        this.currentUser = JSON.parse(user);
      }
    } catch (error) {
      console.error('Error loading stored session:', error);
      this.clearStoredSession();
    }
  }

  private saveSession(authResponse: AuthResponse) {
    this.accessToken = authResponse.session.access_token;
    this.currentUser = authResponse.user;
    
    localStorage.setItem('access_token', this.accessToken);
    localStorage.setItem('current_user', JSON.stringify(this.currentUser));
  }

  private clearStoredSession() {
    this.accessToken = null;
    this.currentUser = null;
    
    localStorage.removeItem('access_token');
    localStorage.removeItem('current_user');
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  isAuthenticated(): boolean {
    return !!this.accessToken && !!this.currentUser;
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'admin' || this.currentUser?.role === 'super_admin';
  }

  private getHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.accessToken) {
      headers.Authorization = `Bearer ${this.accessToken}`;
    } else {
      headers.Authorization = `Bearer ${publicAnonKey}`;
    }

    return headers;
  }

  private async handleResponse(response: Response) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      
      // إذا كانت الجلسة منتهية الصلاحية، قم بمسحها
      if (response.status === 401) {
        this.clearStoredSession();
      }
      
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }
    return await response.json();
  }

  // تهيئة التطبيق
  async initialize() {
    try {
      const response = await fetch(`${API_BASE_URL}/init`, {
        method: 'GET',
        headers: this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      console.error('Initialization error:', error);
      throw error;
    }
  }

  // تسجيل مستخدم جديد
  async register(email: string, password: string, name: string, phone?: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ email, password, name, phone }),
      });
      
      const result = await this.handleResponse(response);
      this.saveSession(result);
      
      return result;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  // تسجيل الدخول
  async login(email: string, password: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ email, password }),
      });
      
      const result = await this.handleResponse(response);
      this.saveSession(result);
      
      return result;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // التحقق من صحة الجلسة
  async verifySession() {
    try {
      if (!this.accessToken) {
        return null;
      }

      const response = await fetch(`${API_BASE_URL}/auth/session`, {
        method: 'GET',
        headers: this.getHeaders(),
      });
      
      const result = await this.handleResponse(response);
      
      // تحديث بيانات المستخدم الحالي
      this.currentUser = result.user;
      localStorage.setItem('current_user', JSON.stringify(this.currentUser));
      
      return result;
    } catch (error) {
      console.error('Session verification error:', error);
      this.clearStoredSession();
      return null;
    }
  }

  // تسجيل الخروج
  async logout() {
    try {
      if (this.accessToken) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: this.getHeaders(),
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearStoredSession();
    }
  }

  // إنشاء مدير جديد (للمدراء فقط)
  async createAdmin(email: string, password: string, name: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/create-admin`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ email, password, name }),
      });
      return await this.handleResponse(response);
    } catch (error) {
      console.error('Create admin error:', error);
      throw error;
    }
  }

  // إدارة السيارات
  async getCars() {
    try {
      const response = await fetch(`${API_BASE_URL}/cars`, {
        method: 'GET',
        headers: this.getHeaders(),
      });
      const result = await this.handleResponse(response);
      return result.cars || [];
    } catch (error) {
      console.error('Error fetching cars:', error);
      throw error;
    }
  }

  async getCar(id: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/cars/${id}`, {
        method: 'GET',
        headers: this.getHeaders(),
      });
      const result = await this.handleResponse(response);
      return result.car;
    } catch (error) {
      console.error('Error fetching car:', error);
      throw error;
    }
  }

  async searchCars(query: string) {
    try {
      const encodedQuery = encodeURIComponent(query);
      const response = await fetch(`${API_BASE_URL}/cars/search/${encodedQuery}`, {
        method: 'GET',
        headers: this.getHeaders(),
      });
      const result = await this.handleResponse(response);
      return result.cars || [];
    } catch (error) {
      console.error('Error searching cars:', error);
      throw error;
    }
  }

  async createCar(carData: any) {
    try {
      const response = await fetch(`${API_BASE_URL}/cars`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(carData),
      });
      const result = await this.handleResponse(response);
      return result.car;
    } catch (error) {
      console.error('Error creating car:', error);
      throw error;
    }
  }

  async updateCar(id: string, carData: any) {
    try {
      const response = await fetch(`${API_BASE_URL}/cars/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(carData),
      });
      const result = await this.handleResponse(response);
      return result.car;
    } catch (error) {
      console.error('Error updating car:', error);
      throw error;
    }
  }

  async deleteCar(id: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/cars/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      console.error('Error deleting car:', error);
      throw error;
    }
  }

  // تحميل الصور
  async uploadImage(file: File) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const headers: Record<string, string> = {};
      if (this.accessToken) {
        headers.Authorization = `Bearer ${this.accessToken}`;
      } else {
        headers.Authorization = `Bearer ${publicAnonKey}`;
      }

      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        headers,
        body: formData,
      });

      return await this.handleResponse(response);
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  async deleteImage(fileName: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/upload/${fileName}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  }

  // الإحصائيات
  async getStats() {
    try {
      const response = await fetch(`${API_BASE_URL}/stats`, {
        method: 'GET',
        headers: this.getHeaders(),
      });
      const result = await this.handleResponse(response);
      return result.stats;
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  }
}

export const apiService = new ApiService();
export type { User, Session, AuthResponse };