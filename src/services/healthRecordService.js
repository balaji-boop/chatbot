import axios from 'axios';

const API_BASE_URL = 'http://localhost:5002/api';

class HealthRecordService {
  constructor() {
    // Token is retrieved dynamically
  }

  setupAxiosDefaults() {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }

  // Get all health records (optional: filter by patientId)
  async getHealthRecords(patientId = null) {
    try {
      this.setupAxiosDefaults();
      const url = patientId
        ? `${API_BASE_URL}/health-records?patientId=${patientId}`
        : `${API_BASE_URL}/health-records`;
      const response = await axios.get(url);
      return { success: true, healthRecords: response.data.healthRecords };
    } catch (error) {
      console.error('Get health records error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch health records'
      };
    }
  }

  // Create a new health record
  async createHealthRecord(recordData) {
    try {
      this.setupAxiosDefaults();
      const response = await axios.post(`${API_BASE_URL}/health-records`, recordData);
      return { success: true, healthRecord: response.data.healthRecord };
    } catch (error) {
      console.error('Create health record error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create health record'
      };
    }
  }

  // Update a health record
  async updateHealthRecord(recordId, recordData) {
    try {
      this.setupAxiosDefaults();
      const response = await axios.put(`${API_BASE_URL}/health-records/${recordId}`, recordData);
      return { success: true, healthRecord: response.data.healthRecord };
    } catch (error) {
      console.error('Update health record error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update health record'
      };
    }
  }

  // Delete a health record
  async deleteHealthRecord(recordId) {
    try {
      this.setupAxiosDefaults();
      await axios.delete(`${API_BASE_URL}/health-records/${recordId}`);
      return { success: true };
    } catch (error) {
      console.error('Delete health record error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete health record'
      };
    }
  }

  // Verify account password for sensitive actions
  async verifyAccountPassword(email, password) {
    try {
      // We can reuse the login endpoint to verify credentials
      // This avoids creating a new dedicated endpoint just for verification
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email,
        password
      });
      
      if (response.data.token) {
        return { success: true };
      }
      return { success: false, error: 'Invalid password' };
    } catch (error) {
      console.error('Password verification error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Password verification failed' 
      };
    }
  }
}

const healthRecordService = new HealthRecordService();
export default healthRecordService;

