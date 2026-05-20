export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export class ApiClient {
  constructor(baseUrl, userId = 'u_001') {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.userId = userId;
    this.apiBase = `${this.baseUrl}/api/v1`;
  }

  async request(method, path, body) {
    const url = `${this.apiBase}${path}`;
    const headers = {
      'X-User-Id': this.userId,
      'Content-Type': 'application/json',
    };

    const options = { method, headers };
    if (body !== undefined && body !== null) {
      options.body = JSON.stringify(body);
    }

    let response;
    try {
      response = await fetch(url, options);
    } catch (err) {
      throw new ApiError(0, 'NETWORK_ERROR', `Network error: ${err.message}`);
    }

    if (!response.ok) {
      let errorData = {};
      try {
        errorData = await response.json();
      } catch (_) {}
      const code = errorData.code || 'API_ERROR';
      const message = errorData.message || `Request failed with status ${response.status}`;
      throw new ApiError(response.status, code, message);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return null;
    }

    return response.json();
  }

  // User methods
  getCurrentUser() {
    return this.request('GET', '/users/me');
  }

  getUsers() {
    return this.request('GET', '/users');
  }

  // Group methods
  getGroups() {
    return this.request('GET', '/groups');
  }

  createGroup(data) {
    return this.request('POST', '/groups', data);
  }

  getGroup(id) {
    return this.request('GET', `/groups/${id}`);
  }

  // Member methods
  getMembers(groupId) {
    return this.request('GET', `/groups/${groupId}/members`);
  }

  addMember(groupId, userId) {
    return this.request('POST', `/groups/${groupId}/members`, { member_id: userId });
  }

  removeMember(groupId, userId) {
    return this.request('DELETE', `/groups/${groupId}/members/${userId}`);
  }

  deleteGroup(groupId) {
    return this.request('DELETE', `/groups/${groupId}`);
  }

  // Expense methods
  getExpenses(groupId) {
    return this.request('GET', `/groups/${groupId}/expenses`);
  }

  createExpense(groupId, data) {
    return this.request('POST', `/groups/${groupId}/expenses`, data);
  }

  deleteExpense(groupId, expId) {
    return this.request('DELETE', `/groups/${groupId}/expenses/${expId}`);
  }

  // Balance methods
  getBalances(groupId) {
    return this.request('GET', `/groups/${groupId}/balances`);
  }

  // Settlement methods
  createSettlement(groupId, data) {
    return this.request('POST', `/groups/${groupId}/settlements`, data);
  }

  // Dashboard
  getDashboardBalances() {
    return this.request('GET', '/dashboard/balances');
  }
}

export default ApiClient;
