import axios from 'axios';

const API_BASE_URL = 'http://localhost:5002/api';

class DailyEntryService {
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

  // Get all daily entries (optional: filter by patientId, startDate, endDate)
  async getDailyEntries(patientId = null, startDate = null, endDate = null) {
    try {
      this.setupAxiosDefaults();
      let url = `${API_BASE_URL}/daily-entries`;
      const params = new URLSearchParams();
      
      if (patientId) params.append('patientId', patientId);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await axios.get(url);
      return { success: true, dailyEntries: response.data.dailyEntries };
    } catch (error) {
      console.error('Get daily entries error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch daily entries'
      };
    }
  }

  // Create a new daily entry
  async createDailyEntry(entryData) {
    try {
      this.setupAxiosDefaults();
      const response = await axios.post(`${API_BASE_URL}/daily-entries`, entryData);
      return { success: true, dailyEntry: response.data.dailyEntry };
    } catch (error) {
      console.error('Create daily entry error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to create daily entry'
      };
    }
  }

  // Update a daily entry
  async updateDailyEntry(entryId, entryData) {
    try {
      this.setupAxiosDefaults();
      const response = await axios.put(`${API_BASE_URL}/daily-entries/${entryId}`, entryData);
      return { success: true, dailyEntry: response.data.dailyEntry };
    } catch (error) {
      console.error('Update daily entry error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to update daily entry'
      };
    }
  }

  // Delete a daily entry
  async deleteDailyEntry(entryId) {
    try {
      this.setupAxiosDefaults();
      await axios.delete(`${API_BASE_URL}/daily-entries/${entryId}`);
      return { success: true };
    } catch (error) {
      console.error('Delete daily entry error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete daily entry'
      };
    }
  }
}

const dailyEntryService = new DailyEntryService();
export default dailyEntryService;

