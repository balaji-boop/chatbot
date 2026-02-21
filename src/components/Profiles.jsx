import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Paper,
  Container,
} from '@mui/material';
import {
  Person as PersonIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowForward as ArrowForwardIcon,
  FamilyRestroom as FamilyIcon,
  Favorite as FavoriteIcon,
  LocalHospital as HospitalIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import patientService from '../services/patientService';

function Profiles() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    relationship: '',
    dateOfBirth: '',
    gender: '',
    notes: '',
  });
  const [currentProfile, setCurrentProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load patients from API
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Load patients
        const patientsResult = await patientService.getPatients();
        if (patientsResult.success) {
          setPatients(patientsResult.patients || []);
        } else {
          toast.error(patientsResult.error || 'Failed to load patients');
        }

        // Load currently selected profile
        const profileResult = await patientService.getSelectedProfile();
        if (profileResult.success) {
          const profile = profileResult.selectedProfile;
          if (profile.profileType === 'self') {
            setCurrentProfile({ id: 'self', name: user?.firstName || 'You' });
          } else if (profile.profileType === 'patient' && profile.patientId) {
            // Find patient in the list
            const patient = patientsResult.patients?.find(p => p.id === profile.patientId);
            if (patient) {
              setCurrentProfile(patient);
            }
          }
        }
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadData();
    }
  }, [user?.id]); // Only reload if user ID changes

  const handleOpenAddDialog = () => {
    setFormData({
      name: '',
      relationship: '',
      dateOfBirth: '',
      gender: '',
      notes: '',
    });
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
    setFormData({
      name: '',
      relationship: '',
      dateOfBirth: '',
      gender: '',
      notes: '',
    });
  };

  const handleOpenEditDialog = (patient) => {
    setEditingPatient(patient);
    setFormData({
      name: patient.name,
      relationship: patient.relationship,
      dateOfBirth: patient.dateOfBirth || '',
      gender: patient.gender || '',
      notes: patient.notes || '',
    });
    setOpenEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setOpenEditDialog(false);
    setEditingPatient(null);
    setFormData({
      name: '',
      relationship: '',
      dateOfBirth: '',
      gender: '',
      notes: '',
    });
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.relationship) {
      toast.error('Please fill in name and relationship');
      return;
    }

    try {
      if (editingPatient) {
        // Update existing patient
        const result = await patientService.updatePatient(editingPatient.id, formData);
        if (result.success) {
          setPatients(patients.map(p => p.id === editingPatient.id ? result.patient : p));
          toast.success('Patient updated successfully');
          handleCloseEditDialog();
        } else {
          toast.error(result.error || 'Failed to update patient');
        }
      } else {
        // Add new patient
        const result = await patientService.createPatient(formData);
        if (result.success) {
          setPatients([...patients, result.patient]);
          toast.success('Patient added successfully');
          handleCloseAddDialog();
        } else {
          toast.error(result.error || 'Failed to create patient');
        }
      }
    } catch (error) {
      console.error('Error saving patient:', error);
      toast.error('Failed to save patient');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient profile?')) {
      try {
        const result = await patientService.deletePatient(id);
        if (result.success) {
          setPatients(patients.filter(p => p.id !== id));
          toast.success('Patient deleted successfully');
          
          // If deleted patient was selected, reset to self
          if (currentProfile?.id === id) {
            await handleSelectProfile(null);
          }
        } else {
          toast.error(result.error || 'Failed to delete patient');
        }
      } catch (error) {
        console.error('Error deleting patient:', error);
        toast.error('Failed to delete patient');
      }
    }
  };

  const handleSelectProfile = async (patient = null) => {
    try {
      // Check if passcode is set for this profile
      const authService = (await import('../services/authService')).default;
      const profileType = patient ? 'patient' : 'self';
      const patientId = patient ? patient.id : null;
      
      const passcodeStatus = await authService.checkPasscodeStatus(profileType, patientId);
      
      // First, set the profile selection
      if (patient) {
        // Set patient profile
        const result = await patientService.setSelectedProfile('patient', patient.id);
        if (!result.success) {
          toast.error(result.error || 'Failed to switch profile');
          return;
        }
        setCurrentProfile(patient);
        localStorage.setItem('selectedPatient', JSON.stringify(patient));
      } else {
        // Set self profile
        const result = await patientService.setSelectedProfile('self', null);
        if (!result.success) {
          toast.error(result.error || 'Failed to switch profile');
          return;
        }
        const selfProfile = { id: 'self', name: user?.firstName || 'You' };
        setCurrentProfile(selfProfile);
        localStorage.setItem('selectedPatient', JSON.stringify(selfProfile));
      }
      
      // Dispatch custom event to notify other components
      window.dispatchEvent(new Event('profileChanged'));
      
      if (!passcodeStatus.success || !passcodeStatus.hasPasscode) {
        // No passcode set, redirect to passcode setup
        const profileName = patient ? patient.name : (user?.firstName || 'You');
        navigate(`/setup-passcode?profileType=${profileType}&patientId=${patientId || ''}&profileName=${encodeURIComponent(profileName)}`, {
          state: { profileType, patientId, profileName }
        });
        return;
      }
      
      // Passcode exists, redirect to verification
      const profileName = patient ? patient.name : (user?.firstName || 'You');
      navigate(`/verify-passcode?profileType=${profileType}&patientId=${patientId || ''}&profileName=${encodeURIComponent(profileName)}`, {
        state: { profileType, patientId, profileName }
      });
    } catch (error) {
      console.error('Error switching profile:', error);
      toast.error('Failed to switch profile');
    }
  };

  const getRelationshipColor = (relationship) => {
    const colors = {
      'Family Member': 'primary',
      'Friend': 'secondary',
      'Other': 'default',
    };
    return colors[relationship] || 'default';
  };

  const getRelationshipIcon = (relationship) => {
    if (relationship === 'Family Member') return <FamilyIcon />;
    if (relationship === 'Friend') return <FavoriteIcon />;
    return <PersonIcon />;
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed',
        py: 4,
        px: { xs: 2, sm: 3, md: 4 },
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      <Container maxWidth="xl" sx={{ width: '100%', flex: 1, mx: 'auto' }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Typography
            variant="h3"
            sx={{
              color: 'white',
              fontWeight: 'bold',
              mb: 1,
              textAlign: 'center',
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
            }}
          >
            Select Profile
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'rgba(255,255,255,0.9)',
              textAlign: 'center',
              mb: 4,
            }}
          >
            Choose a profile to continue or add a new patient
          </Typography>
        </motion.div>

        <Grid container spacing={3} sx={{ justifyContent: 'center' }}>
          {/* Current User Card */}
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.3s ease',
                  ...(currentProfile?.id === 'self' && {
                    border: '2px solid',
                    borderColor: 'primary.main',
                    boxShadow: '0 0 0 3px rgba(33, 150, 243, 0.1)',
                  }),
                  '&:hover': {
                    boxShadow: '0 12px 24px rgba(0,0,0,0.2)',
                    transform: 'translateY(-4px)',
                  },
                }}
                onClick={() => handleSelectProfile(null)}
              >
                <CardContent sx={{ p: 3, textAlign: 'center' }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: 'primary.main',
                      fontSize: '2rem',
                    }}
                  >
                    {user?.firstName?.[0]?.toUpperCase() || 'U'}
                  </Avatar>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
                    {user?.firstName || 'You'}
                  </Typography>
                  <Chip
                    label={currentProfile?.id === 'self' ? 'Currently Selected' : 'My Profile'}
                    color={currentProfile?.id === 'self' ? 'success' : 'primary'}
                    size="small"
                    sx={{ mb: 2 }}
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {user?.email || 'Your account'}
                  </Typography>
                  <Button
                    variant="contained"
                    endIcon={<ArrowForwardIcon />}
                    fullWidth
                    sx={{ mt: 2 }}
                  >
                    Continue
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>

          {/* Add Patient Card */}
          <Grid item xs={12} sm={6} md={4} lg={3}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  border: '2px dashed',
                  borderColor: 'primary.main',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    boxShadow: '0 12px 24px rgba(0,0,0,0.2)',
                    transform: 'translateY(-4px)',
                    borderColor: 'primary.dark',
                  },
                }}
                onClick={handleOpenAddDialog}
              >
                <CardContent sx={{ p: 3, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '200px' }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: 'secondary.main',
                    }}
                  >
                    <AddIcon sx={{ fontSize: 40 }} />
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                    Add Patient
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Add a family member or friend
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>

          {/* Other Patients */}
          <AnimatePresence>
            {patients.map((patient, index) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={patient.id}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, delay: 0.1 * (index + 3) }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Card
                    sx={{
                      height: '100%',
                      cursor: 'pointer',
                      background: 'rgba(255, 255, 255, 0.95)',
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.3s ease',
                      position: 'relative',
                      ...(currentProfile?.id === patient.id && {
                        border: '2px solid',
                        borderColor: 'success.main',
                        boxShadow: '0 0 0 3px rgba(76, 175, 80, 0.1)',
                      }),
                      '&:hover': {
                        boxShadow: '0 12px 24px rgba(0,0,0,0.2)',
                        transform: 'translateY(-4px)',
                      },
                    }}
                    onClick={() => handleSelectProfile(patient)}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Avatar
                          sx={{
                            width: 60,
                            height: 60,
                            bgcolor: `${getRelationshipColor(patient.relationship)}.main`,
                          }}
                        >
                          {getRelationshipIcon(patient.relationship)}
                        </Avatar>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEditDialog(patient);
                            }}
                            color="primary"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(patient.id);
                            }}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                        {patient.name}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                        <Chip
                          label={patient.relationship}
                          color={getRelationshipColor(patient.relationship)}
                          size="small"
                        />
                        {currentProfile?.id === patient.id && (
                          <Chip
                            label="Currently Selected"
                            color="success"
                            size="small"
                          />
                        )}
                      </Box>
                      {patient.dateOfBirth && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                          📅 {format(new Date(patient.dateOfBirth), 'MMM dd, yyyy')}
                        </Typography>
                      )}
                      {patient.gender && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                          {patient.gender}
                        </Typography>
                      )}
                      <Button
                        variant="outlined"
                        size="small"
                        endIcon={<ArrowForwardIcon />}
                        fullWidth
                        sx={{ mt: 2 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectProfile(patient);
                        }}
                      >
                        Select
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </AnimatePresence>
        </Grid>

        {/* Add Patient Dialog */}
        <Dialog open={openAddDialog} onClose={handleCloseAddDialog} maxWidth="sm" fullWidth>
          <DialogTitle>Add New Patient</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Relationship</InputLabel>
                  <Select
                    value={formData.relationship}
                    onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                    label="Relationship"
                  >
                    <MenuItem value="Family Member">Family Member</MenuItem>
                    <MenuItem value="Friend">Friend</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    label="Gender"
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Date of Birth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  multiline
                  rows={3}
                  placeholder="Any additional information..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddDialog}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained">
              Add Patient
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit Patient Dialog */}
        <Dialog open={openEditDialog} onClose={handleCloseEditDialog} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Patient</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Relationship</InputLabel>
                  <Select
                    value={formData.relationship}
                    onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                    label="Relationship"
                  >
                    <MenuItem value="Family Member">Family Member</MenuItem>
                    <MenuItem value="Friend">Friend</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    label="Gender"
                  >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Date of Birth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  multiline
                  rows={3}
                  placeholder="Any additional information..."
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseEditDialog}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained">
              Update Patient
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default Profiles;

