import { Ticket, TicketStatus, Comment, User } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3002/api";

export const getUsers = async (): Promise<User[]> => {
  return apiFetch(`${API_BASE_URL}/users`, {
    headers: getAuthHeaders(),
  });
};

interface CreateUserData {
    username: string;
    name: string;
    email: string;
    role: 'Administrador' | 'Usuário';
    password?: string;
}

interface UpdateUserData {
    name: string;
    email: string;
    role: 'Administrador' | 'Usuário';
    password?: string;
}

export const updateUser = async (userId: string, userData: UpdateUserData): Promise<User> => {
    return apiFetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData),
    });
};

export const deleteUser = async (userId: string): Promise<void> => {
    await apiFetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
    });
};

export const createUser = async (userData: CreateUserData): Promise<User> => {
    return apiFetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(userData),
    });
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('helpdesk_token') || sessionStorage.getItem('helpdesk_token');
  const headers: { [key: string]: string } = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const apiFetch = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(url, options);

  if (response.status === 401 && !url.includes('/auth/login')) {
    localStorage.removeItem('helpdesk_token');
    localStorage.removeItem('helpdesk_user');
    sessionStorage.removeItem('helpdesk_token');
    sessionStorage.removeItem('helpdesk_user');
    
    window.location.href = '/login'; 
    throw new Error('Sua sessão expirou. Por favor, faça o login novamente.');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: `Erro na requisição para ${url}` }));
    throw new Error(errorData.message);
  }

  // Se a resposta for 204 (No Content), não tenta fazer o parse do JSON
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.indexOf("application/json") !== -1) {
    return response.json();
  }
  return null; 
};

export const login = async (username: string, password: string): Promise<{ token: string, user: User }> => {
  return apiFetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
};

export const getTickets = async (limit: number, offset: number): Promise<{ tickets: Ticket[], total: number }> => {
  return apiFetch(`${API_BASE_URL}/tickets?limit=${limit}&offset=${offset}`, { headers: getAuthHeaders() });
};

export const createTicket = async (data: { title: string, description: string, category: string, priority: string }): Promise<Ticket> => {
  return apiFetch(`${API_BASE_URL}/tickets`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

export const updateTicketStatus = async (ticketId: string, newStatus: TicketStatus): Promise<Ticket> => {
  return apiFetch(`${API_BASE_URL}/tickets/${ticketId}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ newStatus }),
  });
};

export const getCommentsForTicket = async (ticketId: string): Promise<Comment[]> => {
  return apiFetch(`${API_BASE_URL}/tickets/${ticketId}/comments`, {
    headers: getAuthHeaders(),
  });
};

export const addCommentToTicket = async (ticketId: string, text: string): Promise<Comment> => {
  return apiFetch(`${API_BASE_URL}/tickets/${ticketId}/comments`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });
};

// --- NOVAS FUNÇÕES DE API ---
export const deleteTicket = async (ticketId: string): Promise<void> => {
  await apiFetch(`${API_BASE_URL}/tickets/${ticketId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

export const pruneTicketsByCount = async (): Promise<{ message: string }> => {
  return apiFetch(`${API_BASE_URL}/tickets/prune/by-count`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

export const pruneTicketsByDate = async (): Promise<{ message: string }> => {
  return apiFetch(`${API_BASE_URL}/tickets/prune/by-date`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
};

export const markTicketAsRead = async (ticketId: string): Promise<void> => {
    await apiFetch(`${API_BASE_URL}/tickets/${ticketId}/mark-read`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
    });
};

export const uploadAvatar = async (file: File): Promise<{ message: string, user: User }> => {
    const formData = new FormData();
    formData.append('avatar', file); // 'avatar' deve ser o mesmo nome do campo esperado pelo multer no backend

    const token = localStorage.getItem('helpdesk_token') || sessionStorage.getItem('helpdesk_token');
    
    const response = await fetch(`${API_BASE_URL}/users/upload-avatar`, {
        method: 'POST',
        headers: {
            // Não defina 'Content-Type', o navegador fará isso automaticamente para multipart/form-data
            'Authorization': `Bearer ${token}`,
        },
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Erro ao fazer upload do avatar' }));
        throw new Error(errorData.message);
    }

    return response.json();
};

export const uploadTicketAttachment = async (ticketId: string, file: File): Promise<{ attachment_url: string }> => {
    const formData = new FormData();
    formData.append('attachment', file);

    const token = localStorage.getItem('helpdesk_token') || sessionStorage.getItem('helpdesk_token');
    
    const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}/upload-attachment`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
        body: formData,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Erro ao fazer upload do anexo' }));
        throw new Error(errorData.message);
    }

    return response.json();
};

export const sendEmailForTicket = async (ticketId: string, message: string): Promise<{ message: string }> => {
  return apiFetch(`${API_BASE_URL}/tickets/${ticketId}/send-email`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ message }),
  });
};