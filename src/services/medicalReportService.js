import axios from 'axios';

const API_BASE_URL = 'http://localhost:5002/api';

class MedicalReportService {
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

  // Get all medical reports (optional: filter by patientId)
  async getMedicalReports(patientId = null) {
    try {
      this.setupAxiosDefaults();
      let url = `${API_BASE_URL}/medical-reports`;
      
      if (patientId) {
        url += `?patientId=${patientId}`;
      }
      
      const response = await axios.get(url);
      return { success: true, medicalReports: response.data.medicalReports };
    } catch (error) {
      console.error('Get medical reports error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch medical reports'
      };
    }
  }

  // Create a new medical report
  async createMedicalReport(reportData) {
    try {
      this.setupAxiosDefaults();
      const response = await axios.post(`${API_BASE_URL}/medical-reports`, reportData);
      return { success: true, medicalReport: response.data.medicalReport };
    } catch (error) {
      console.error('Create medical report error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create medical report'
      };
    }
  }

  // Update a medical report
  async updateMedicalReport(reportId, reportData) {
    try {
      this.setupAxiosDefaults();
      const response = await axios.put(`${API_BASE_URL}/medical-reports/${reportId}`, reportData);
      return { success: true, medicalReport: response.data.medicalReport };
    } catch (error) {
      console.error('Update medical report error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update medical report'
      };
    }
  }

  // Delete a medical report
  async deleteMedicalReport(reportId) {
    try {
      this.setupAxiosDefaults();
      await axios.delete(`${API_BASE_URL}/medical-reports/${reportId}`);
      return { success: true };
    } catch (error) {
      console.error('Delete medical report error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete medical report'
      };
    }
  }

  // Get report password status
  async getReportPasswordStatus() {
    try {
      this.setupAxiosDefaults();
      const response = await axios.get(`${API_BASE_URL}/medical-reports/password`);
      return { success: true, hasPassword: response.data.hasPassword };
    } catch (error) {
      console.error('Get report password status error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to check password status'
      };
    }
  }

  // Set report password
  async setReportPassword(password) {
    try {
      this.setupAxiosDefaults();
      await axios.post(`${API_BASE_URL}/medical-reports/password`, { password });
      return { success: true };
    } catch (error) {
      console.error('Set report password error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to set report password'
      };
    }
  }
}

const medicalReportService = new MedicalReportService();
export default medicalReportService;

