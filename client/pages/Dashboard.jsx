import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Clock, Users, FileText, DollarSign, Edit3, Save, X, CheckCircle, AlertCircle, UserCheck, Stethoscope, LogOut } from "lucide-react";
import HealthReasoningSystem from "@/components/HealthReasoningSystem.jsx";

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [billingStats, setBillingStats] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [appointmentFilter, setAppointmentFilter] = useState('all');
  const [patientData, setPatientData] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [allDoctors, setAllDoctors] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    loadMe();
  }, []);

  async function loadMe() {
    try {
      const res = await fetch('/api/auth/me');
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Expected JSON from /api/auth/me, got:', text);
        setMe(null);
        return;
      }
      setMe(data.user);
      setPatientData(data.user);
      if (data.user?.role === 'admin') await loadAdmin();
      if (data.user?.role === 'doctor') await loadDoctor();
      if (data.user?.role === 'patient') await loadPatient();
    } catch (err) {
      console.error(err);
    }
  }

  async function loadAdmin() {
    const res = await fetch('/api/admin/dashboard');
    if (res.ok) {
      const text = await res.text();
      try {
        const d = JSON.parse(text);
        setAdminStats(d);
      } catch (e) {
        console.error('Expected JSON from /api/admin/dashboard, got:', text);
      }
    }
    const pdText = await (await fetch('/api/admin/doctors/pending')).text();
    try {
      const pd = JSON.parse(pdText);
      setPendingDoctors(pd.doctors || []);
    } catch (e) {
      console.error('Expected JSON from /api/admin/doctors/pending, got:', pdText);
    }
    
    // Load all users
    try {
      const usersRes = await fetch('/api/admin/users');
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setAllUsers(usersData.users || []);
      }
    } catch (e) {
      console.error('Error loading users:', e);
    }
    
    // Load all doctors
    try {
      const doctorsRes = await fetch('/api/admin/doctors');
      if (doctorsRes.ok) {
        const doctorsData = await doctorsRes.json();
        setAllDoctors(doctorsData.doctors || []);
      }
    } catch (e) {
      console.error('Error loading doctors:', e);
    }
    
    // Load all appointments
    try {
      const appointmentsRes = await fetch('/api/admin/appointments');
      if (appointmentsRes.ok) {
        const appointmentsData = await appointmentsRes.json();
        setAllAppointments(appointmentsData.appointments || []);
      }
    } catch (e) {
      console.error('Error loading appointments:', e);
    }
  }

  async function approveDoctor(id) {
    await fetch(`/api/admin/doctors/${id}/approve`, { method: 'PATCH' });
    setPendingDoctors((prev) => prev.filter((p) => p._id !== id));
  }

  async function deleteUser(userId) {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
      if (response.ok) {
        // Remove user from local state
        setAllUsers(prev => prev.filter(user => user._id !== userId));
        // Close delete modal
        setShowDeleteModal(false);
        setUserToDelete(null);
        // Show success message (you can add a toast notification here)
        alert('User deleted successfully');
      } else {
        const error = await response.json();
        alert(`Error: ${error.message}`);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Error deleting user');
    }
  }

  function handleDeleteUser(user) {
    setUserToDelete(user);
    setShowDeleteModal(true);
  }

  async function loadDoctor() {
    const res = await fetch('/api/doctor/profile');
    if (res.ok) {
      const text = await res.text();
      try {
        const d = JSON.parse(text);
        setDoctorProfile(d.doctor);
      } catch (e) {
        console.error('Expected JSON from /api/doctor/profile, got:', text);
      }
    }
    const apText = await (await fetch('/api/doctor/appointments')).text();
    try {
      const ap = JSON.parse(apText);
      setAppointments(ap.appointments || []);
    } catch (e) {
      console.error('Expected JSON from /api/doctor/appointments, got:', apText);
    }
    
    // Load billing stats
    const billingText = await (await fetch('/api/doctor/earnings')).text();
    try {
      const billing = JSON.parse(billingText);
      setBillingStats(billing);
    } catch (e) {
      console.error('Expected JSON from /api/doctor/earnings, got:', billingText);
    }
  }

  async function updateProfile(profileData) {
    try {
      const res = await fetch('/api/doctor/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
      });
      if (res.ok) {
        await loadDoctor();
        setIsEditingProfile(false);
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  }

  async function updateAvailability(slots) {
    try {
      const res = await fetch('/api/doctor/availability', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availableSlots: slots })
      });
      if (res.ok) {
        await loadDoctor();
      }
    } catch (err) {
      console.error('Failed to update availability:', err);
    }
  }

  async function updateAppointmentStatus(appointmentId, status) {
    try {
      const res = await fetch(`/api/doctor/appointments/${appointmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        await loadDoctor();
      }
    } catch (err) {
      console.error('Failed to update appointment:', err);
    }
  }

  async function handleLogout() {
    try {
      // Clear JWT token from localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Call server logout endpoint to invalidate server-side session
      await fetch('/api/auth/logout', { method: 'POST' });
      
      // Redirect to home page
      navigate('/');
    } catch (err) {
      console.error('Logout error:', err);
      // Even if server logout fails, clear local storage and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/');
    }
  }

  async function loadPatient() {
    const apText = await (await fetch('/api/patient/appointments')).text();
    try {
      const ap = JSON.parse(apText);
      setAppointments(ap.appointments || []);
    } catch (e) {
      console.error('Expected JSON from /api/patient/appointments, got:', apText);
    }
  }

  return (
    <div className="py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold mb-4">Dashboard</h1>
        {!me ? (
          <div className="p-6 border rounded bg-card">You are not logged in. Please log in to access your dashboard.</div>
        ) : (
          <div className="space-y-6">
            <div className="p-4 border rounded bg-card">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Signed in as</div>
                  <div className="font-semibold">{me.name} — <span className="text-xs text-muted-foreground">{me.role}</span></div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-300"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            {me.role === 'admin' && (
              <div className="space-y-6">
                {/* System Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div 
                    onClick={() => setShowUserModal(true)}
                    className="p-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl text-white cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-bold">{allUsers.filter(user => user.role === 'patient').length}</h3>
                        <p className="text-blue-100">Total Patients</p>
                      </div>
                      <Users className="w-8 h-8 text-blue-200" />
                    </div>
                    <p className="text-sm text-blue-100 mt-2">Click to manage patients</p>
                  </div>

                  <div 
                    onClick={() => setShowDoctorModal(true)}
                    className="p-6 bg-gradient-to-r from-green-500 to-green-600 rounded-xl text-white cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-bold">{adminStats?.doctors ?? 0}</h3>
                        <p className="text-green-100">Total Doctors</p>
                      </div>
                      <Stethoscope className="w-8 h-8 text-green-200" />
                    </div>
                    <p className="text-sm text-green-100 mt-2">Click to manage doctors</p>
                  </div>

                  <div className="p-6 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-bold">{adminStats?.appointments ?? 0}</h3>
                        <p className="text-purple-100">Total Appointments</p>
                      </div>
                      <Calendar className="w-8 h-8 text-purple-200" />
                    </div>
                    <p className="text-sm text-purple-100 mt-2">All time appointments</p>
                  </div>
                </div>

                {/* Pending Doctors */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    <AlertCircle className="w-6 h-6 text-orange-500 mr-2" />
                    Pending Doctor Approvals
                  </h3>
                  {pendingDoctors.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-400" />
                      <p>No pending doctor approvals</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingDoctors.map(pd => (
                        <div key={pd._id} className="bg-gray-50 rounded-lg p-4 border-l-4 border-orange-400">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-800">{pd.userId?.name}</h4>
                              <p className="text-sm text-gray-600 mb-2">{pd.specialization}</p>
                              <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <span>Email: {pd.userId?.email}</span>
                                <span>Phone: {pd.userId?.phone || 'Not provided'}</span>
                              </div>
                            </div>
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => approveDoctor(pd._id)} 
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                              >
                                <CheckCircle className="w-4 h-4" />
                                <span>Approve</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {me.role === 'doctor' && (
              <div className="space-y-6">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-3xl font-bold mb-2">👨‍⚕️ Dr. {me.name}</h1>
                      <p className="text-blue-100">{doctorProfile?.specialization || 'General Medicine'}</p>
                      <p className="text-blue-200 text-sm">{doctorProfile?.experience || 0} years experience</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">₹{billingStats?.total || 0}</div>
                      <div className="text-blue-200 text-sm">Total Earnings</div>
                    </div>
                  </div>
                </div>

                {/* Navigation Tabs */}
                <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                  {[
                    { id: 'overview', label: 'Overview', icon: Stethoscope },
                    { id: 'profile', label: 'Profile', icon: UserCheck },
                    { id: 'appointments', label: 'Appointments', icon: Calendar },
                    { id: 'patients', label: 'Patients', icon: Users },
                    { id: 'records', label: 'Records', icon: FileText },
                    { id: 'billing', label: 'Billing', icon: DollarSign }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedTab(tab.id)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                        selectedTab === tab.id
                          ? 'bg-white shadow-sm text-blue-600'
                          : 'text-gray-600 hover:text-blue-600'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Overview Tab */}
                {selectedTab === 'overview' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-100 rounded-lg">
                          <Calendar className="w-6 h-6 text-blue-600" />
                        </div>
                        <span className="text-sm text-gray-500">Today</span>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">
                        {appointments.filter(a => a.status === 'confirmed').length}
                      </h3>
                      <p className="text-gray-600">Confirmed Appointments</p>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                          <Users className="w-6 h-6 text-green-600" />
                        </div>
                        <span className="text-sm text-gray-500">This Month</span>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">
                        {appointments.filter(a => a.status === 'completed').length}
                      </h3>
                      <p className="text-gray-600">Completed Visits</p>
                    </div>

                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-purple-100 rounded-lg">
                          <DollarSign className="w-6 h-6 text-purple-600" />
                        </div>
                        <span className="text-sm text-gray-500">This Month</span>
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">₹{billingStats?.total || 0}</h3>
                      <p className="text-gray-600">Total Earnings</p>
                    </div>
                  </div>
                )}

                {/* Profile Tab */}
                {selectedTab === 'profile' && (
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">Profile Management</h2>
                      <button
                        onClick={() => setIsEditingProfile(!isEditingProfile)}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>{isEditingProfile ? 'Cancel' : 'Edit Profile'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                            <input
                              type="text"
                              defaultValue={me?.name}
                              disabled={!isEditingProfile}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                              type="email"
                              defaultValue={me?.email}
                              disabled={!isEditingProfile}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                            <input
                              type="tel"
                              defaultValue={me?.phone || ''}
                              disabled={!isEditingProfile}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Professional Details</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
                            <input
                              type="text"
                              defaultValue={doctorProfile?.specialization || ''}
                              disabled={!isEditingProfile}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Experience (Years)</label>
                            <input
                              type="number"
                              defaultValue={doctorProfile?.experience || 0}
                              disabled={!isEditingProfile}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fees (₹)</label>
                            <input
                              type="number"
                              defaultValue={doctorProfile?.fees || 0}
                              disabled={!isEditingProfile}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {isEditingProfile && (
                      <div className="flex justify-end space-x-3 mt-6">
                        <button
                          onClick={() => setIsEditingProfile(false)}
                          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {/* Handle save */}}
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                          Save Changes
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Appointments Tab */}
                {selectedTab === 'appointments' && (
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">Appointments</h2>
                      <div className="flex space-x-2">
                        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(status => (
                          <button
                            key={status}
                            onClick={() => setAppointmentFilter(status)}
                            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                              appointmentFilter === status
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>


                    <div className="space-y-4">
                      {appointments
                        .filter(apt => appointmentFilter === 'all' || apt.status === appointmentFilter)
                        .map(appointment => (
                        <div key={appointment._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                  <Users className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                  <h3 className="font-semibold text-gray-900">{appointment.patientId?.name || 'Patient'}</h3>
                                  <p className="text-sm text-gray-600">{appointment.reason || 'General Consultation'}</p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <div className="flex items-center space-x-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>{appointment.date}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{appointment.slot}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                appointment.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                appointment.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {appointment.status}
                              </span>
                              {appointment.status === 'pending' && (
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => updateAppointmentStatus(appointment._id, 'confirmed')}
                                    className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                                    title="Confirm"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => updateAppointmentStatus(appointment._id, 'cancelled')}
                                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                                    title="Cancel"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Patients Tab */}
                {selectedTab === 'patients' && (
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">Patients List</h2>
                      <div className="flex items-center space-x-2">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Users className="w-5 h-5 text-blue-600" />
                        </div>
                        <span className="text-sm text-gray-600">{appointments.length} Total Patients</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {appointments.map(appointment => {
                        const patient = appointment.patientId;
                        return (
                          <div key={appointment._id} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-200 hover:border-blue-300">
                            <div className="flex items-center space-x-3 mb-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                {patient?.name?.charAt(0) || 'P'}
                              </div>
                              <div className="flex-1">
                                <h3 className="font-semibold text-gray-900">{patient?.name || 'Patient'}</h3>
                                <p className="text-sm text-gray-600">{patient?.email || 'No email'}</p>
                              </div>
                            </div>
                            
                            <div className="space-y-2 mb-4">
                              <div className="flex items-center space-x-2 text-sm text-gray-600">
                                <Calendar className="w-4 h-4" />
                                <span>{appointment.date}</span>
                              </div>
                              <div className="flex items-center space-x-2 text-sm text-gray-600">
                                <Clock className="w-4 h-4" />
                                <span>{appointment.slot}</span>
                              </div>
                              <div className="flex items-center space-x-2 text-sm text-gray-600">
                                <FileText className="w-4 h-4" />
                                <span>{appointment.reason || 'General Consultation'}</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                appointment.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                appointment.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {appointment.status}
                              </span>
                              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                                View Details
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {appointments.length === 0 && (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Users className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Patients Yet</h3>
                        <p className="text-gray-600">Patients will appear here once they book appointments with you.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Medical Records Tab */}
                {selectedTab === 'records' && (
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">Medical Records</h2>
                      <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                        <FileText className="w-4 h-4" />
                        <span>Add Record</span>
                      </button>
                    </div>

                    <div className="space-y-6">
                      {appointments.filter(apt => apt.status === 'completed').map(appointment => (
                        <div key={appointment._id} className="border border-gray-200 rounded-xl p-6 hover:shadow-sm transition-shadow">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                                {appointment.patientId?.name?.charAt(0) || 'P'}
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900 text-lg">{appointment.patientId?.name || 'Patient'}</h3>
                                <div className="flex items-center space-x-4 text-sm text-gray-600">
                                  <span>{appointment.date}</span>
                                  <span>•</span>
                                  <span>{appointment.slot}</span>
                                  <span>•</span>
                                  <span>{appointment.reason || 'General Consultation'}</span>
                                </div>
                              </div>
                            </div>
                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                              Completed
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h4 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                                <Stethoscope className="w-4 h-4 text-blue-600" />
                                <span>Diagnosis</span>
                              </h4>
                              <div className="bg-gray-50 rounded-lg p-3 min-h-[100px]">
                                <p className="text-gray-700">
                                  {appointment.diagnosis || 'No diagnosis recorded yet. Click "Add Diagnosis" to add details.'}
                                </p>
                              </div>
                              <button className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium">
                                {appointment.diagnosis ? 'Edit Diagnosis' : 'Add Diagnosis'}
                              </button>
                            </div>

                            <div>
                              <h4 className="font-medium text-gray-900 mb-2 flex items-center space-x-2">
                                <FileText className="w-4 h-4 text-green-600" />
                                <span>Prescription</span>
                              </h4>
                              <div className="bg-gray-50 rounded-lg p-3 min-h-[100px]">
                                <p className="text-gray-700">
                                  {appointment.prescription || 'No prescription recorded yet. Click "Add Prescription" to add details.'}
                                </p>
                              </div>
                              <button className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium">
                                {appointment.prescription ? 'Edit Prescription' : 'Add Prescription'}
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <Clock className="w-4 h-4" />
                              <span>Visit completed on {appointment.date}</span>
                            </div>
                            <div className="flex space-x-2">
                              <button className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                                View Full Record
                              </button>
                              <button className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                                Print
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {appointments.filter(apt => apt.status === 'completed').length === 0 && (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <FileText className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Medical Records</h3>
                        <p className="text-gray-600">Medical records will appear here after you complete patient visits.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Billing Tab */}
                {selectedTab === 'billing' && (
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">Billing & Earnings</h2>
                      <div className="flex items-center space-x-2">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <DollarSign className="w-5 h-5 text-green-600" />
                        </div>
                        <span className="text-sm text-gray-600">Total Earnings</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                      <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-xl p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                          <DollarSign className="w-8 h-8" />
                          <span className="text-green-100 text-sm">Total</span>
                        </div>
                        <h3 className="text-3xl font-bold mb-1">₹{billingStats?.total || 0}</h3>
                        <p className="text-green-100 text-sm">All Time Earnings</p>
                      </div>

                      <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                          <Calendar className="w-8 h-8" />
                          <span className="text-blue-100 text-sm">This Month</span>
                        </div>
                        <h3 className="text-3xl font-bold mb-1">₹{Math.floor((billingStats?.total || 0) * 0.3)}</h3>
                        <p className="text-blue-100 text-sm">Monthly Earnings</p>
                      </div>

                      <div className="bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                          <Users className="w-8 h-8" />
                          <span className="text-purple-100 text-sm">Completed</span>
                        </div>
                        <h3 className="text-3xl font-bold mb-1">{billingStats?.count || 0}</h3>
                        <p className="text-purple-100 text-sm">Total Consultations</p>
                      </div>

                      <div className="bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                          <Clock className="w-8 h-8" />
                          <span className="text-orange-100 text-sm">Average</span>
                        </div>
                        <h3 className="text-3xl font-bold mb-1">₹{doctorProfile?.fees || 500}</h3>
                        <p className="text-orange-100 text-sm">Per Consultation</p>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Billing</h3>
                      <div className="space-y-3">
                        {appointments.filter(apt => apt.status === 'completed').slice(0, 5).map(appointment => (
                          <div key={appointment._id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900">{appointment.patientId?.name || 'Patient'}</h4>
                                <p className="text-sm text-gray-600">{appointment.date} • {appointment.slot}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-gray-900">₹{doctorProfile?.fees || 500}</div>
                              <div className="text-sm text-green-600">Paid</div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {appointments.filter(apt => apt.status === 'completed').length === 0 && (
                        <div className="text-center py-8">
                          <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                            <DollarSign className="w-6 h-6 text-gray-400" />
                          </div>
                          <p className="text-gray-600">No billing records yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {me.role === 'patient' && (
              <div className="space-y-6">
                {/* Health Intelligence System */}
                <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                  <HealthReasoningSystem 
                    patientData={patientData}
                    appointments={appointments}
                    medicalRecords={medicalRecords}
                  />
                </div>

                <div className="p-4 border rounded bg-card">
                  <h3 className="font-semibold">Your appointments</h3>
                  {appointments.length === 0 ? <div className="text-sm text-muted-foreground">No appointments</div> : (
                    <div className="space-y-2">
                      {appointments.map(a=> (
                        <div key={a._id} className="p-3 border rounded flex items-center justify-between">
                          <div>
                            <div className="font-semibold">Dr. {a.doctorId?.userId?.name ?? 'Doctor'}</div>
                            <div className="text-sm text-muted-foreground">{a.date} • {a.slot}</div>
                          </div>
                          <div className="text-sm">{a.status}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        )}
      </div>

      {/* Patient Details Modal */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Patient Management ({allUsers.filter(user => user.role === 'patient').length})</h2>
                <button 
                  onClick={() => setShowUserModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allUsers.filter(user => user.role === 'patient').map(user => (
                  <div key={user._id} className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {user.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">{user.name}</h3>
                          <p className="text-sm text-blue-600 font-medium">Patient</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteUser(user)}
                        className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm flex items-center space-x-1"
                      >
                        <X className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium">Email:</span> {user.email}</p>
                      <p><span className="font-medium">Phone:</span> {user.phone || 'Not provided'}</p>
                      <p><span className="font-medium">Age:</span> {user.age || 'Not provided'}</p>
                      <p><span className="font-medium">Gender:</span> {user.gender || 'Not provided'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Details Modal */}
      {showDoctorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Doctor Management ({allDoctors.length})</h2>
                <button 
                  onClick={() => setShowDoctorModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {allDoctors.map(doctor => (
                  <div key={doctor._id} className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border hover:shadow-lg transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                          {doctor.userId?.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">{doctor.userId?.name}</h3>
                          <p className="text-green-600 font-medium">{doctor.specialization}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteUser(doctor.userId)}
                        className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm flex items-center space-x-1"
                      >
                        <X className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-medium text-gray-700">Email</p>
                        <p className="text-gray-600">{doctor.userId?.email}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-700">Phone</p>
                        <p className="text-gray-600">{doctor.userId?.phone || 'Not provided'}</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-700">Experience</p>
                        <p className="text-gray-600">{doctor.experience || 'Not specified'} years</p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-700">Consultation Fee</p>
                        <p className="text-gray-600">₹{doctor.fees || 'Not set'}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        doctor.isApproved ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {doctor.isApproved ? 'Approved' : 'Pending'}
                      </span>
                      <div className="text-sm text-gray-500">
                        Joined: {new Date(doctor.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && userToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <X className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Delete User</h2>
                  <p className="text-sm text-gray-600">This action cannot be undone</p>
                </div>
              </div>
              
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-red-800 mb-2">Warning!</h3>
                <p className="text-sm text-red-700">
                  You are about to delete <strong>{userToDelete.name}</strong> ({userToDelete.role}). 
                  This will permanently remove:
                </p>
                <ul className="text-sm text-red-700 mt-2 ml-4 list-disc">
                  <li>User account and profile</li>
                  <li>All appointments</li>
                  <li>All medical records</li>
                  <li>All billing information</li>
                </ul>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setUserToDelete(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteUser(userToDelete._id)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

