const getAdminApiBaseUrl = () => {
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `http://${window.location.hostname}:5000/api`;
  }
  return 'http://localhost:5000/api';
};

const API_BASE_URL = getAdminApiBaseUrl();

export interface AdminUser {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: string;
  department?: string;
  avatar?: string;
  status?: string;
  lastLogin?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token?: string;
  admin?: AdminUser;
  error?: string;
}

export const getStoredToken = (): string | null => {
  return localStorage.getItem('sell_admin_token');
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem('sell_admin_token', token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem('sell_admin_token');
  localStorage.removeItem('sell_admin_user');
};

export const getStoredUser = (): AdminUser | null => {
  const userStr = localStorage.getItem('sell_admin_user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
};

export const setStoredUser = (user: AdminUser): void => {
  localStorage.setItem('sell_admin_user', JSON.stringify(user));
};

/**
 * Authenticate Admin User via Node/Express Backend
 */
export async function loginAdminApi(email: string, password: string): Promise<LoginResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok && data.success && data.token) {
      setAuthToken(data.token);
      if (data.admin) {
        setStoredUser(data.admin);
      }
    }

    return data;
  } catch (error: any) {
    console.error('API Connection Error:', error);
    return {
      success: false,
      message: 'Unable to connect to backend server at http://localhost:5000. Ensure Node backend is running.',
      error: error.message,
    };
  }
}

/**
 * Verify session and get profile of logged in admin
 */
export async function fetchAdminProfileApi(): Promise<LoginResponse> {
  const token = getStoredToken();
  if (!token) {
    return { success: false, message: 'No auth token found' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    return data;
  } catch (error: any) {
    return {
      success: false,
      message: 'Failed to verify session token with backend',
      error: error.message,
    };
  }
}

export async function changeAdminPasswordApi(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
  const token = getStoredToken();
  try {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    return await response.json();
  } catch (error: any) {
    return { success: false, message: error.message || 'Server connection error' };
  }
}

export async function logoutAdminApi(): Promise<{ success: boolean; message: string }> {
  const token = getStoredToken();
  if (!token) return { success: true, message: 'Already logged out' };

  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    
    // Always remove token client-side regardless of backend success
    removeAuthToken();
    
    return await response.json();
  } catch (error) {
    removeAuthToken();
    return { success: true, message: 'Logged out locally (backend unreachable)' };
  }
}

// === Sellers API ===
export async function fetchSellersApi(page = 1, limit = 10, search = '', status = 'ALL') {
  const token = getStoredToken();
  const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
  if (search) params.append('search', search);
  if (status && status !== 'ALL') params.append('status', status);
  const response = await fetch(`${API_BASE_URL}/admin/sellers?${params.toString()}`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function fetchSellerByIdApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateSellerApi(id: string, data: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function deleteSellerApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateSellerKYCApi(id: string, documentType: string, status: string, documentData?: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}/kyc`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ documentType, status, documentData }),
  });
  return response.json();
}

export async function sendAadhaarOTPApi(id: string, aadhaarNumber: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}/kyc/aadhaar/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ aadhaarNumber }),
  });
  return response.json();
}

export async function verifyAadhaarOTPApi(id: string, clientId: string, otp: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/sellers/${id}/kyc/aadhaar/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ clientId, otp }),
  });
  return response.json();
}

// === Metadata API ===
export async function fetchMetadataApi(type?: string, page = 1, limit = 10, search = '') {
  const token = getStoredToken();
  const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
  if (type) params.append('type', type);
  if (search) params.append('search', search);
  const response = await fetch(`${API_BASE_URL}/metadata/all?${params.toString()}`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function createMetadataApi(metadataData: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/metadata`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(metadataData),
  });
  return response.json();
}

export async function updateMetadataApi(id: string, metadataData: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/metadata/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(metadataData),
  });
  return response.json();
}

export async function deleteMetadataApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/metadata/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

// === Artworks API ===
export async function getAdminArtworksApi(search?: string, category?: string, status?: string) {
  const token = getStoredToken();
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category && category !== 'ALL') params.append('category', category);
  if (status && status !== 'ALL') params.append('status', status);

  const response = await fetch(`${API_BASE_URL}/admin/artworks?${params.toString()}`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateArtworkApi(id: string, data: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/artworks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function deleteArtworkApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/artworks/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateArtworkStatusApi(id: string, status: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/artworks/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  return response.json();
}

export async function assignReviewerApi(id: string, reviewerId: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/artworks/${id}/assign-reviewer`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ reviewerId }),
  });
  return response.json();
}

// === Reviewers API ===
export async function getAllReviewersApi() {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/reviewer-auth/all`, { headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function updateReviewerStatusApi(id: string, status: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/reviewers/${id}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  return response.json();
}

export async function deleteReviewerApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/reviewers/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
  return response.json();
}

export async function getAssignmentsHistoryApi() {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/admin/assignments-history`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.json();
}

// === App Content API (About Zivo & Help Support) ===
export async function fetchAboutContentApi() {
  const response = await fetch(`${API_BASE_URL}/content/about`);
  return response.json();
}

export async function saveAboutContentApi(aboutData: any) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/about`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(aboutData),
  });
  return response.json();
}

export async function fetchHelpContentApi() {
  const response = await fetch(`${API_BASE_URL}/content/help`);
  return response.json();
}

export async function saveHelpFaqApi(faqData: { id?: string; category?: string; target?: string; q: string; a: string }) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/faq`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(faqData),
  });
  return response.json();
}

export async function deleteHelpFaqApi(faqId: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/faq/${faqId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function saveHelpContactApi(contactData: { email: string; phone: string; hours: string; responseTime: string }) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(contactData),
  });
  return response.json();
}

export async function fetchSupportTicketsApi() {
  const response = await fetch(`${API_BASE_URL}/content/help/tickets`);
  return response.json();
}

export async function updateTicketStatusApi(ticketId: string, status?: string, replyText?: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/ticket/${ticketId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status, replyText }),
  });
  return response.json();
}

export async function deleteTicketApi(ticketId: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/help/ticket/${ticketId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function fetchNotificationsApi(target?: string) {
  const query = target ? `?target=${encodeURIComponent(target)}` : '';
  const response = await fetch(`${API_BASE_URL}/content/notifications${query}`);
  return response.json();
}

export async function sendBroadcastNotificationApi(data: { title: string; message: string; target: string; type?: string }) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/notifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function deleteNotificationApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/content/notifications/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function createTaxDocumentApi(data: { title: string; pdfUrl: string; fileSize?: string; category?: string; sellerId?: string | null }) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/tax-documents/admin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function fetchAdminTaxDocumentsApi() {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/tax-documents/admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}

export async function deleteTaxDocumentApi(id: string) {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE_URL}/tax-documents/admin/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.json();
}


