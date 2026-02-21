import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Divider,
  Avatar,
  Paper,
  InputAdornment,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  HealthAndSafety as HealthIcon,
  CalendarToday as CalendarIcon,
  LocalHospital as HospitalIcon,
  Medication as MedicationIcon,
  Warning as WarningIcon,
  Description as ReportIcon,
  Lock as LockIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import healthRecordService from '../services/healthRecordService';
import patientService from '../services/patientService';
import medicalReportService from '../services/medicalReportService';

function HealthRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatientId, setSelectedPatientId] = useState(null);

  const [reports, setReports] = useState([]);
  const [reportPassword, setReportPassword] = useState(''); // Password for reports
  const [openDialog, setOpenDialog] = useState(false);
  const [openReportDialog, setOpenReportDialog] = useState(false);
  const [openPasswordDialog, setOpenPasswordDialog] = useState(false);
  const [openChangePasswordDialog, setOpenChangePasswordDialog] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({
    type: 'symptom',
    title: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    severity: 'low',
    medications: '',
    notes: '',
    doctor: '',
    followUp: ''
  });

  const [reportFormData, setReportFormData] = useState({
    title: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    file: null,
    fileName: '',
  });

  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Load health records and selected profile
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Get selected profile
        const profileResult = await patientService.getSelectedProfile();
        if (profileResult.success) {
          const profile = profileResult.selectedProfile;
          if (profile.profileType === 'patient' && profile.patientId) {
            setSelectedPatientId(profile.patientId);
          } else {
            setSelectedPatientId(null); // Self profile
          }
        }

        // Load health records (filtered by selected patient if any)
        const patientId = profileResult.success && profileResult.selectedProfile.profileType === 'patient' 
          ? profileResult.selectedProfile.patientId 
          : null;
        
        const recordsResult = await healthRecordService.getHealthRecords(patientId);
        if (recordsResult.success) {
          // Convert medications from string to array if needed
          const formattedRecords = recordsResult.healthRecords.map(record => ({
            ...record,
            medications: record.medications 
              ? (typeof record.medications === 'string' 
                  ? record.medications.split(',').map(m => m.trim()).filter(m => m.length > 0)
                  : record.medications)
              : []
          }));
          setRecords(formattedRecords);
        } else {
          toast.error(recordsResult.error || 'Failed to load health records');
        }

        // Load medical reports for this profile
        const reportsResult = await medicalReportService.getMedicalReports(patientId);
        if (reportsResult.success) {
          setReports(reportsResult.medicalReports || []);
        } else {
          toast.error(reportsResult.error || 'Failed to load medical reports');
        }
      } catch (error) {
        console.error('Error loading health records:', error);
        toast.error('Failed to load health records');
      } finally {
        setLoading(false);
      }
    };

    loadData();

    // Listen for profile changes
    const handleProfileChange = () => {
      loadData();
    };
    window.addEventListener('profileChanged', handleProfileChange);

    return () => {
      window.removeEventListener('profileChanged', handleProfileChange);
    };
  }, []);

  // Initialize report password
  useEffect(() => {
    const loadReportPassword = async () => {
      // First check if password exists in database
      const passwordStatus = await medicalReportService.getReportPasswordStatus();
      if (!passwordStatus.success || !passwordStatus.hasPassword) {
        // Set default password if not exists
        const defaultPassword = 'health2024';
        setReportPassword(defaultPassword);
        // Optionally set it in database (we'll keep localStorage as fallback for now)
        localStorage.setItem('reportPassword', defaultPassword);
      } else {
        // Load from localStorage for now (in production, would need to verify from server)
        const savedPassword = localStorage.getItem('reportPassword');
        if (savedPassword) {
          setReportPassword(savedPassword);
        } else {
          const defaultPassword = 'health2024';
          setReportPassword(defaultPassword);
          localStorage.setItem('reportPassword', defaultPassword);
        }
      }
    };
    loadReportPassword();
  }, []);

  const handleOpenDialog = (record = null) => {
    try {
      if (record) {
        setEditingRecord(record);
        setFormData({
          ...record,
          medications: Array.isArray(record.medications) ? record.medications.join(', ') : record.medications || ''
        });
      } else {
        setEditingRecord(null);
        setFormData({
          type: 'symptom',
          title: '',
          description: '',
          date: format(new Date(), 'yyyy-MM-dd'),
          severity: 'low',
          medications: '',
          notes: '',
          doctor: '',
          followUp: ''
        });
      }
      setOpenDialog(true);
    } catch (error) {
      console.error('Error opening dialog:', error);
      toast.error('Failed to open form. Please try again.');
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingRecord(null);
  };

  const handleSubmit = async () => {
    try {
      // Validate required fields
      if (!formData.title || !formData.type || !formData.date) {
        toast.error('Please fill in all required fields (Title, Type, and Date)');
        return;
      }

      // Validate date
      if (!formData.date) {
        toast.error('Please select a valid date');
        return;
      }

      // Validate follow-up date if provided
      if (formData.followUp && new Date(formData.followUp) < new Date(formData.date)) {
        toast.error('Follow-up date cannot be before the record date');
        return;
      }

      const recordData = {
        title: formData.title,
        type: formData.type || 'symptom',
        description: formData.description || '',
        date: formData.date,
        severity: formData.severity || 'low',
        medications: formData.medications ? formData.medications : '',
        notes: formData.notes || '',
        doctor: formData.doctor || '',
        followUp: formData.followUp || '',
        patientId: selectedPatientId || null
      };

      if (editingRecord) {
        // Update existing record
        const result = await healthRecordService.updateHealthRecord(editingRecord.id, recordData);
        if (result.success) {
          const updatedRecord = {
            ...result.healthRecord,
            medications: result.healthRecord.medications
              ? (typeof result.healthRecord.medications === 'string'
                  ? result.healthRecord.medications.split(',').map(m => m.trim()).filter(m => m.length > 0)
                  : result.healthRecord.medications)
              : []
          };
          setRecords(prev => prev.map(r => r.id === editingRecord.id ? updatedRecord : r));
          toast.success('Health record updated successfully');
          handleCloseDialog();
        } else {
          toast.error(result.error || 'Failed to update health record');
        }
      } else {
        // Create new record
        const result = await healthRecordService.createHealthRecord(recordData);
        if (result.success) {
          const newRecord = {
            ...result.healthRecord,
            medications: result.healthRecord.medications
              ? (typeof result.healthRecord.medications === 'string'
                  ? result.healthRecord.medications.split(',').map(m => m.trim()).filter(m => m.length > 0)
                  : result.healthRecord.medications)
              : []
          };
          setRecords(prev => [newRecord, ...prev]);
          toast.success('Health record added successfully');
          handleCloseDialog();
        } else {
          toast.error(result.error || 'Failed to create health record');
        }
      }
    } catch (error) {
      console.error('Error submitting health record:', error);
      toast.error('Failed to save health record. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    try {
      if (!id) {
        toast.error('Invalid record ID');
        return;
      }

      const recordToDelete = records.find(r => r.id === id);
      if (!recordToDelete) {
        toast.error('Record not found');
        return;
      }

      // Confirm deletion for important records
      if (recordToDelete.severity === 'high') {
        if (!window.confirm('This is a high-severity record. Are you sure you want to delete it?')) {
          return;
        }
      }

      const result = await healthRecordService.deleteHealthRecord(id);
      if (result.success) {
        setRecords(prev => prev.filter(r => r.id !== id));
        toast.success('Health record deleted successfully');
      } else {
        toast.error(result.error || 'Failed to delete health record');
      }
    } catch (error) {
      console.error('Error deleting health record:', error);
      toast.error('Failed to delete health record. Please try again.');
    }
  };

  const handleOpenReportDialog = () => {
    setReportFormData({
      title: '',
      description: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      file: null,
      fileName: '',
    });
    setOpenReportDialog(true);
  };

  const handleCloseReportDialog = () => {
    setOpenReportDialog(false);
    setReportFormData({
      title: '',
      description: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      file: null,
      fileName: '',
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReportFormData({
        ...reportFormData,
        file: file,
        fileName: file.name,
      });
    }
  };

  const handleSubmitReport = async () => {
    if (!reportFormData.title || !reportFormData.file) {
      toast.error('Please provide a title and select a file');
      return;
    }

    try {
      // Convert file to base64 for storage
      const reader = new FileReader();
      reader.onloadend = async () => {
        const patientId = selectedPatientId;
        
        const reportData = {
          title: reportFormData.title,
          description: reportFormData.description || '',
          date: reportFormData.date,
          fileName: reportFormData.fileName,
          fileData: reader.result, // Base64 encoded file
          fileType: reportFormData.file.type,
          patientId: patientId || null
        };

        const result = await medicalReportService.createMedicalReport(reportData);
        
        if (result.success) {
          // Reload reports
          const reportsResult = await medicalReportService.getMedicalReports(patientId);
          if (reportsResult.success) {
            setReports(reportsResult.medicalReports || []);
          }
          toast.success('Medical report added successfully');
          handleCloseReportDialog();
        } else {
          toast.error(result.error || 'Failed to save medical report');
        }
      };
      reader.readAsDataURL(reportFormData.file);
    } catch (error) {
      console.error('Error submitting medical report:', error);
      toast.error('Failed to save medical report. Please try again.');
    }
  };

  const handleViewReport = (report) => {
    setSelectedReport(report);
    setPasswordInput('');
    setOpenPasswordDialog(true);
  };

  const handlePasswordSubmit = async () => {
    try {
      // Use authService to verify the account password
      // We need the current user's email to verify the password
      const currentUser = JSON.parse(localStorage.getItem('user'));
      if (!currentUser || !currentUser.email) {
        toast.error('User session invalid. Please login again.');
        return;
      }

      const result = await healthRecordService.verifyAccountPassword(currentUser.email, passwordInput);
      
      if (result.success) {
        setOpenPasswordDialog(false);
        // Open file in new window
        const link = document.createElement('a');
        link.href = selectedReport.fileData;
        link.download = selectedReport.fileName;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('Report accessed successfully');
        setPasswordInput('');
        setSelectedReport(null);
      } else {
        toast.error('Incorrect password');
        setPasswordInput('');
      }
    } catch (error) {
       console.error('Password verification error:', error);
       toast.error('Verification failed. Please try again.');
    }
  };

  const handleDeleteReport = async (id) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        const result = await medicalReportService.deleteMedicalReport(id);
        if (result.success) {
          // Reload reports
          const patientId = selectedPatientId;
          const reportsResult = await medicalReportService.getMedicalReports(patientId);
          if (reportsResult.success) {
            setReports(reportsResult.medicalReports || []);
          }
          toast.success('Report deleted successfully');
        } else {
          toast.error(result.error || 'Failed to delete report');
        }
      } catch (error) {
        console.error('Error deleting report:', error);
        toast.error('Failed to delete report. Please try again.');
      }
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 4) {
      toast.error('Password must be at least 4 characters long');
      return;
    }
    
    try {
      const result = await medicalReportService.setReportPassword(newPassword);
      if (result.success) {
        setReportPassword(newPassword);
        localStorage.setItem('reportPassword', newPassword);
        toast.success('Password changed successfully');
        setOpenChangePasswordDialog(false);
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error(result.error || 'Failed to change password');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error('Failed to change password. Please try again.');
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'symptom': return <HealthIcon />;
      case 'medication': return <MedicationIcon />;
      case 'appointment': return <HospitalIcon />;
      case 'report': return <ReportIcon />;
      default: return <HealthIcon />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'symptom': return 'error';
      case 'medication': return 'primary';
      case 'appointment': return 'success';
      case 'report': return 'info';
      default: return 'default';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'error';
      case 'moderate': return 'warning';
      case 'low': return 'success';
      default: return 'default';
    }
  };

  const filteredRecords = records.filter(record => {
    try {
      const matchesType = filterType === 'all' || record.type === filterType;
      
      // Safe search with null/undefined checks
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm || (
        (record.title && record.title.toLowerCase().includes(searchLower)) ||
        (record.description && record.description.toLowerCase().includes(searchLower)) ||
        (record.doctor && record.doctor.toLowerCase().includes(searchLower)) ||
        (record.notes && record.notes.toLowerCase().includes(searchLower)) ||
        (record.medications && Array.isArray(record.medications) && 
         record.medications.some(med => med.toLowerCase().includes(searchLower)))
      );
      
      return matchesType && matchesSearch;
    } catch (error) {
      console.error('Error filtering record:', error, record);
      return false; // Exclude problematic records from display
    }
  });

  const upcomingFollowUps = records.filter(record => {
    if (!record.followUp) return false;
    const followUpDate = new Date(record.followUp);
    const today = new Date();
    const diffTime = followUpDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7;
  });

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Health Records
      </Typography>

      {/* Quick Stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'error.main' }}>
                  <HealthIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {records.filter(r => r.type === 'symptom').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Symptoms
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <MedicationIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {records.filter(r => r.type === 'medication').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Medications
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <HospitalIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {records.filter(r => r.type === 'appointment').length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Appointments
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <CalendarIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {upcomingFollowUps.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Upcoming Follow-ups
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main' }}>
                  <ReportIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {reports.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Medical Reports
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Upcoming Follow-ups Alert */}
      {upcomingFollowUps.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }} icon={<WarningIcon />}>
          You have {upcomingFollowUps.length} upcoming follow-up(s) this week. 
          Please check your appointments.
        </Alert>
      )}

      {/* Controls */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
          sx={{ borderRadius: 2 }}
        >
          Add Record
        </Button>
        <Button
          variant="contained"
          color="info"
          startIcon={<ReportIcon />}
          onClick={handleOpenReportDialog}
          sx={{ borderRadius: 2 }}
        >
          Add Report
        </Button>
        
        <TextField
          placeholder="Search records..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          size="small"
          sx={{ minWidth: 200 }}
        />
        
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Filter by Type</InputLabel>
          <Select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            label="Filter by Type"
          >
            <MenuItem value="all">All Records</MenuItem>
            <MenuItem value="symptom">Symptoms</MenuItem>
            <MenuItem value="medication">Medications</MenuItem>
            <MenuItem value="appointment">Appointments</MenuItem>
            <MenuItem value="report">Reports</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Reports Section */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Medical Reports
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<LockIcon />}
              onClick={() => setOpenChangePasswordDialog(true)}
            >
              Change Password
            </Button>
          </Box>
          {reports.length > 0 ? (
            <Grid container spacing={2}>
              {reports.map((report) => (
                <Grid item xs={12} md={6} key={report.id}>
                  <Paper sx={{ p: 2, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'info.main' }}>
                        <ReportIcon />
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                          {report.title}
                        </Typography>
                        {report.description && (
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {report.description}
                          </Typography>
                        )}
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                          📅 {format(new Date(report.date), 'MMM dd, yyyy')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                          📄 {report.fileName}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<LockIcon />}
                            onClick={() => handleViewReport(report)}
                          >
                            View (Password Required)
                          </Button>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteReport(report.id)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                No medical reports yet. Add your first report to get started.
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleOpenReportDialog}
                sx={{ borderRadius: 2 }}
              >
                Add Your First Report
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Records List */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Health Records
              </Typography>
              
              <AnimatePresence>
                {filteredRecords.map((record) => (
                  <motion.div
                    key={record.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Paper sx={{ p: 2, mb: 2, borderRadius: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                        <Avatar sx={{ bgcolor: `${getTypeColor(record.type)}.main` }}>
                          {getTypeIcon(record.type)}
                        </Avatar>
                        
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                              {record.title}
                            </Typography>
                            <Chip 
                              label={record.type} 
                              color={getTypeColor(record.type)}
                              size="small"
                            />
                            <Chip 
                              label={record.severity} 
                              color={getSeverityColor(record.severity)}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                          
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {record.description || 'No description provided'}
                          </Typography>
                          
                          <Box sx={{ display: 'flex', gap: 2, mb: 1, flexWrap: 'wrap' }}>
                            <Typography variant="caption" color="text.secondary">
                              📅 {record.date ? format(new Date(record.date), 'MMM dd, yyyy') : 'No date'}
                            </Typography>
                            {record.doctor && (
                              <Typography variant="caption" color="text.secondary">
                                👨‍⚕️ {record.doctor}
                              </Typography>
                            )}
                            {record.followUp && (
                              <Typography variant="caption" color="text.secondary">
                                📋 Follow-up: {format(new Date(record.followUp), 'MMM dd, yyyy')}
                              </Typography>
                            )}
                          </Box>
                          
                          {record.medications && record.medications.length > 0 && (
                            <Box sx={{ mb: 1 }}>
                              <Typography variant="caption" color="text.secondary">
                                💊 Medications: {Array.isArray(record.medications) ? record.medications.join(', ') : record.medications}
                              </Typography>
                            </Box>
                          )}
                          
                          {record.notes && (
                            <Typography variant="caption" color="text.secondary">
                              📝 {record.notes}
                            </Typography>
                          )}
                        </Box>
                        
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton 
                            size="small" 
                            onClick={() => handleOpenDialog(record)}
                            color="primary"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            onClick={() => handleDelete(record.id)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>
                    </Paper>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {filteredRecords.length === 0 && (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  {records.length === 0 ? (
                    <Box>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                        No health records found. Add your first record to get started.
                      </Typography>
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenDialog()}
                        sx={{ borderRadius: 2 }}
                      >
                        Add Your First Record
                      </Button>
                    </Box>
                  ) : (
                    <Box>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                        No records match your current search or filter criteria.
                      </Typography>
                      <Button
                        variant="outlined"
                        onClick={() => {
                          setSearchTerm('');
                          setFilterType('all');
                        }}
                        sx={{ borderRadius: 2 }}
                      >
                        Clear Filters
                      </Button>
                    </Box>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Quick Actions
              </Typography>
              
              <List dense>
                <ListItem 
                  button 
                  onClick={() => handleOpenDialog({ 
                    type: 'symptom',
                    title: '',
                    description: '',
                    date: format(new Date(), 'yyyy-MM-dd'),
                    severity: 'low',
                    medications: '',
                    notes: '',
                    doctor: '',
                    followUp: ''
                  })}
                  sx={{ borderRadius: 1, mb: 1 }}
                >
                  <ListItemIcon>
                    <HealthIcon color="error" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Add Symptom"
                    secondary="Record a new symptom"
                  />
                </ListItem>
                <ListItem 
                  button 
                  onClick={() => handleOpenDialog({ 
                    type: 'medication',
                    title: '',
                    description: '',
                    date: format(new Date(), 'yyyy-MM-dd'),
                    severity: 'low',
                    medications: '',
                    notes: '',
                    doctor: '',
                    followUp: ''
                  })}
                  sx={{ borderRadius: 1, mb: 1 }}
                >
                  <ListItemIcon>
                    <MedicationIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Add Medication"
                    secondary="Record a new medication"
                  />
                </ListItem>
                <ListItem 
                  button 
                  onClick={() => handleOpenDialog({ 
                    type: 'appointment',
                    title: '',
                    description: '',
                    date: format(new Date(), 'yyyy-MM-dd'),
                    severity: 'low',
                    medications: '',
                    notes: '',
                    doctor: '',
                    followUp: ''
                  })}
                  sx={{ borderRadius: 1, mb: 1 }}
                >
                  <ListItemIcon>
                    <HospitalIcon color="success" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Add Appointment"
                    secondary="Schedule a new appointment"
                  />
                </ListItem>
                <ListItem 
                  button 
                  onClick={handleOpenReportDialog}
                  sx={{ borderRadius: 1, mb: 1 }}
                >
                  <ListItemIcon>
                    <ReportIcon color="info" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Add Medical Report"
                    secondary="Upload a medical report file"
                  />
                </ListItem>
              </List>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Recent Activity
              </Typography>
              
              <List dense>
                {records.slice(0, 3).map((record) => (
                  <ListItem key={record.id}>
                    <ListItemText 
                      primary={record.title}
                      secondary={format(new Date(record.date), 'MMM dd, yyyy')}
                    />
                    <Chip 
                      label={record.type} 
                      size="small"
                      color={getTypeColor(record.type)}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingRecord ? 'Edit Health Record' : 'Add New Health Record'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Record Type</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  label="Record Type"
                >
                  <MenuItem value="symptom">Symptom</MenuItem>
                  <MenuItem value="medication">Medication</MenuItem>
                  <MenuItem value="appointment">Appointment</MenuItem>
                  <MenuItem value="report">Report</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Severity</InputLabel>
                <Select
                  value={formData.severity}
                  onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                  label="Severity"
                >
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="moderate">Moderate</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                multiline
                rows={3}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Follow-up Date"
                type="date"
                value={formData.followUp}
                onChange={(e) => setFormData({ ...formData, followUp: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Doctor/Healthcare Provider"
                value={formData.doctor}
                onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Medications (comma-separated)"
                value={formData.medications}
                onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
                placeholder="e.g., Ibuprofen, Aspirin"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingRecord ? 'Update' : 'Add'} Record
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Report Dialog */}
      <Dialog open={openReportDialog} onClose={handleCloseReportDialog} maxWidth="md" fullWidth>
        <DialogTitle>Add Medical Report</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Report Title"
                value={reportFormData.title}
                onChange={(e) => setReportFormData({ ...reportFormData, title: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={reportFormData.description}
                onChange={(e) => setReportFormData({ ...reportFormData, description: e.target.value })}
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Date"
                type="date"
                value={reportFormData.date}
                onChange={(e) => setReportFormData({ ...reportFormData, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                sx={{ height: '56px', mt: 0 }}
              >
                {reportFormData.fileName || 'Upload Medical Report File'}
                <input
                  type="file"
                  hidden
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
              </Button>
              {reportFormData.fileName && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Selected: {reportFormData.fileName}
                </Typography>
              )}
            </Grid>
            <Grid item xs={12}>
              <Alert severity="info">
                Medical reports are password protected. You'll need to enter the password to view them.
              </Alert>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseReportDialog}>Cancel</Button>
          <Button onClick={handleSubmitReport} variant="contained" disabled={!reportFormData.title || !reportFormData.file}>
            Add Report
          </Button>
        </DialogActions>
      </Dialog>

      {/* Password Dialog */}
      <Dialog open={openPasswordDialog} onClose={() => setOpenPasswordDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LockIcon />
            Password Required
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            This medical report is password protected. Please enter the password to access it.
          </Typography>
          <TextField
            fullWidth
            type="password"
            label="Password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon />
                </InputAdornment>
              ),
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handlePasswordSubmit();
              }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setOpenPasswordDialog(false);
            setPasswordInput('');
            setSelectedReport(null);
          }}>
            Cancel
          </Button>
          <Button onClick={handlePasswordSubmit} variant="contained">
            Access Report
          </Button>
        </DialogActions>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={openChangePasswordDialog} onClose={() => setOpenChangePasswordDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LockIcon />
            Change Report Password
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Set a new password for accessing medical reports. This password will be required to view any report.
          </Typography>
          <TextField
            fullWidth
            type="password"
            label="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
            helperText="Minimum 4 characters"
          />
          <TextField
            fullWidth
            type="password"
            label="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon />
                </InputAdornment>
              ),
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleChangePassword();
              }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setOpenChangePasswordDialog(false);
            setNewPassword('');
            setConfirmPassword('');
          }}>
            Cancel
          </Button>
          <Button onClick={handleChangePassword} variant="contained">
            Change Password
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default HealthRecords;
