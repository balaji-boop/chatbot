import axios from 'axios';

const API_BASE_URL = 'http://localhost:5002/api';

class PatientService {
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

  // Get all patients for current user
  async getPatients() {
    try {
      this.setupAxiosDefaults();
      const response = await axios.get(`${API_BASE_URL}/patients`);
      return { success: true, patients: response.data.patients };
    } catch (error) {
      console.error('Get patients error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch patients'
      };
    }
  }

  // Create a new patient
  async createPatient(patientData) {
    try {
      this.setupAxiosDefaults();
      const response = await axios.post(`${API_BASE_URL}/patients`, patientData);
      return { success: true, patient: response.data.patient };
    } catch (error) {
      console.error('Create patient error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create patient'
      };
    }
  }

  // Update a patient
  async updatePatient(patientId, patientData) {
    try {
      this.setupAxiosDefaults();
      const response = await axios.put(`${API_BASE_URL}/patients/${patientId}`, patientData);
      return { success: true, patient: response.data.patient };
    } catch (error) {
      console.error('Update patient error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update patient'
      };
    }
  }

  // Delete a patient
  async deletePatient(patientId) {
    try {
      this.setupAxiosDefaults();
      await axios.delete(`${API_BASE_URL}/patients/${patientId}`);
      return { success: true };
    } catch (error) {
      console.error('Delete patient error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete patient'
      };
    }
  }

  // Get selected profile
  async getSelectedProfile() {
    try {
      this.setupAxiosDefaults();
      const response = await axios.get(`${API_BASE_URL}/selected-profile`);
      return { success: true, selectedProfile: response.data };
    } catch (error) {
      console.error('Get selected profile error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to get selected profile'
      };
    }
  }

  // Set selected profile
  async setSelectedProfile(profileType, patientId = null) {
    try {
      this.setupAxiosDefaults();
      const response = await axios.post(`${API_BASE_URL}/selected-profile`, {
        profileType,
        patientId
      });
      return { success: true, selectedProfile: response.data.selectedProfile };
    } catch (error) {
      console.error('Set selected profile error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to set selected profile'
      };
    }
  }
}

const patientService = new PatientService();
export default patientService;

