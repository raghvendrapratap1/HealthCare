import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, User, Calendar, FileText, CreditCard, Users, Stethoscope, Heart, Shield, Clock, CheckCircle, DollarSign } from "lucide-react";

export default function Index() {
  const [doctors, setDoctors] = useState([]);
  const [specialization, setSpecialization] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDoctors();
  }, []);

  async function fetchDoctors() {
    setLoading(true);
    try {
      const q = specialization ? `?specialization=${encodeURIComponent(specialization)}` : "";
      const res = await fetch(`/api/patient/doctors${q}`);
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error("Expected JSON from /api/patient/doctors, got:", text);
        setDoctors([]);
        return;
      }
      setDoctors(data.doctors || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Step 1: Professional Navbar */}
      <nav className="bg-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left side: Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <span className="text-white font-bold text-lg">🏥</span>
              </div>
              <span className="text-2xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors duration-300">MediCare</span>
            </Link>

            {/* Right side: Navigation Links */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-300 relative group">
                Home
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></span>
              </Link>
              <a href="#about" className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-300 relative group">
                About Us
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></span>
              </a>
              <a href="#services" className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-300 relative group">
                Services
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></span>
              </a>
              <Link to="/login" className="text-gray-700 hover:text-blue-600 font-medium transition-colors duration-300 relative group">
                Login
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300"></span>
              </Link>
              <Link to="/register" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full font-medium hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl">
                Register
              </Link>
            </div>

            {/* Mobile menu button */}
            <button className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-300">
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="py-12">
      {/* Step 2: Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 py-20 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full bg-gradient-to-r from-blue-900/10 to-purple-900/10"></div>
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            {/* Left Content */}
            <div className="flex-1 text-white">
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Your Health,{" "}
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Our Priority
                </span>
              </h1>
              <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                Book doctor appointments, manage health records, and get medical help online. 
                Experience healthcare redefined with our cutting-edge platform.
              </p>
              
              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to="/register" className="group bg-white text-blue-900 px-8 py-4 rounded-full font-semibold text-lg hover:bg-blue-50 transform hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl flex items-center justify-center space-x-2">
                  <Calendar className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Book Appointment</span>
                </Link>
                <Link to="/register" className="group bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-blue-900 transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2">
                  <User className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Join as Doctor</span>
                </Link>
                <Link to="/login" className="group bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-full font-semibold text-lg transform hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl flex items-center justify-center space-x-2">
                  <span>Login</span>
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center group">
                  <div className="text-3xl font-bold text-blue-300 group-hover:text-white transition-colors duration-300">1000+</div>
                  <div className="text-blue-200 group-hover:text-blue-100 transition-colors duration-300">Happy Patients</div>
                </div>
                <div className="text-center group">
                  <div className="text-3xl font-bold text-blue-300 group-hover:text-white transition-colors duration-300">50+</div>
                  <div className="text-blue-200 group-hover:text-blue-100 transition-colors duration-300">Expert Doctors</div>
                </div>
                <div className="text-center group">
                  <div className="text-3xl font-bold text-blue-300 group-hover:text-white transition-colors duration-300">24/7</div>
                  <div className="text-blue-200 group-hover:text-blue-100 transition-colors duration-300">Available Support</div>
                </div>
              </div>
            </div>

            {/* Right Side: Doctor Search */}
            <div className="w-full lg:w-1/2">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 group">
                <h3 className="text-2xl font-bold text-white mb-6 flex items-center space-x-3">
                  <Search className="w-6 h-6 text-blue-300 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Find a Doctor</span>
                </h3>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <input 
                      value={specialization} 
                      onChange={(e) => setSpecialization(e.target.value)} 
                      className="flex-1 bg-white/20 border border-white/30 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/30 transition-all duration-300" 
                      placeholder="Search by specialization (e.g. cardiology)" 
                    />
                    <button 
                      onClick={fetchDoctors} 
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center space-x-2"
                    >
                      <Search className="w-4 h-4" />
                      <span>Search</span>
                    </button>
                  </div>
                  
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                      <p className="text-white/70 mt-2">Searching doctors...</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {doctors.length === 0 && !loading ? (
                        <div className="text-center py-8">
                          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Stethoscope className="w-8 h-8 text-white/50" />
                          </div>
                          <p className="text-white/70">No doctors found. Register as a doctor to appear here.</p>
                        </div>
                      ) : (
                        doctors.map((d) => (
                          <div key={d._id} className="bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl p-4 transition-all duration-300 group-hover:scale-105">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-semibold text-white text-lg">
                                  {typeof d.userId === 'object' ? d.userId.name : 'Dr. Unknown'}
                                </div>
                                <div className="text-blue-200 text-sm">
                                  {d.specialization} • {d.experience ?? 0} years experience
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-white font-semibold">₹{d.fees ?? '—'}</div>
                                <button 
                                  onClick={() => alert('Please login as a patient to book appointments')} 
                                  className="mt-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transform hover:scale-105 transition-all duration-300"
                                >
                                  Book Now
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step 3: How It Works Section */}
      <section className="py-20 bg-gray-50" id="about">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Get started with our simple 3-step process to access quality healthcare services
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="group text-center">
              <div className="relative mb-8">
                <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg group-hover:shadow-xl">
                  <Stethoscope className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold group-hover:bg-purple-600 transition-colors duration-300">
                  1
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors duration-300">
                Find a Doctor
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Search by specialization & availability. Browse through our network of verified, experienced doctors.
              </p>
            </div>

            {/* Step 2 */}
            <div className="group text-center">
              <div className="relative mb-8">
                <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg group-hover:shadow-xl">
                  <Calendar className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold group-hover:bg-blue-600 transition-colors duration-300">
                  2
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-green-600 transition-colors duration-300">
                Book Appointment
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Choose date & time slot that works for you. Get instant confirmation and reminders.
              </p>
            </div>

            {/* Step 3 */}
            <div className="group text-center">
              <div className="relative mb-8">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg group-hover:shadow-xl">
                  <Heart className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold group-hover:bg-pink-600 transition-colors duration-300">
                  3
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-purple-600 transition-colors duration-300">
                Get Treatment
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Meet your doctor & get prescriptions. Access your medical records anytime, anywhere.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Step 4: Our Services Section */}
      <section className="py-20 bg-white" id="services">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Services</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive healthcare solutions designed to meet all your medical needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Service 1 */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-blue-200 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors duration-300">
                Online Appointment Booking
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Book appointments with verified doctors instantly. Choose your preferred time slot and get confirmed immediately.
              </p>
            </div>

            {/* Service 2 */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-green-200 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-green-600 transition-colors duration-300">
                Secure Medical Records
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Your health data is protected with enterprise-grade security. Access your records anytime, anywhere safely.
              </p>
            </div>

            {/* Service 3 */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-purple-200 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-purple-600 transition-colors duration-300">
                Prescription History
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Keep track of all your prescriptions and medications. Never miss a dose with our smart reminders.
              </p>
            </div>

            {/* Service 4 */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-orange-200 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <CreditCard className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-orange-600 transition-colors duration-300">
                Billing & Payments
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Transparent pricing with secure payment processing. Pay for consultations and get instant receipts.
              </p>
            </div>

            {/* Service 5 */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-pink-200 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-pink-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-pink-600 transition-colors duration-300">
                Doctor Management
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Comprehensive tools for doctors to manage patients, schedules, and medical records efficiently.
              </p>
            </div>

            {/* Service 6 */}
            <div className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-indigo-200 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors duration-300">
                24/7 Support
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Round-the-clock customer support to help you with any questions or technical issues you may have.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Step 5: For Doctors Section */}
      <section className="py-20 bg-gradient-to-r from-blue-900 to-purple-900">
        <div className="container mx-auto px-6">
          <div className="text-center text-white">
            <h2 className="text-4xl font-bold mb-6">Are you a Doctor?</h2>
            <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Join our platform to manage patients and appointments efficiently. 
              Expand your practice and reach more patients with our advanced healthcare management system.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                to="/register" 
                className="group bg-white text-blue-900 px-8 py-4 rounded-full font-semibold text-lg hover:bg-blue-50 transform hover:scale-105 transition-all duration-300 shadow-xl hover:shadow-2xl flex items-center space-x-3"
              >
                <User className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
                <span>Register as Doctor</span>
              </Link>
              <Link 
                to="/login" 
                className="group bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-blue-900 transform hover:scale-105 transition-all duration-300 flex items-center space-x-3"
              >
                <span>Doctor Login</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
              <div className="text-center group">
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-white/20 transition-colors duration-300">
                  <CheckCircle className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Easy Setup</h3>
                <p className="text-blue-100">Get started in minutes with our simple registration process</p>
              </div>
              <div className="text-center group">
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-white/20 transition-colors duration-300">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Patient Management</h3>
                <p className="text-blue-100">Manage appointments, records, and patient communications</p>
              </div>
              <div className="text-center group">
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-white/20 transition-colors duration-300">
                  <DollarSign className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Earn More</h3>
                <p className="text-blue-100">Increase your patient base and grow your practice</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-lg">🏥</span>
                </div>
                <span className="text-2xl font-bold">MediCare</span>
              </div>
              <p className="text-gray-400">Your trusted partner in healthcare. Quality medical care, anytime, anywhere.</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors duration-300">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-300">Services</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-300">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-300">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">For Patients</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/register" className="hover:text-white transition-colors duration-300">Book Appointment</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors duration-300">Patient Login</Link></li>
                <li><a href="#" className="hover:text-white transition-colors duration-300">Find Doctors</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-300">Medical Records</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">For Doctors</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/register" className="hover:text-white transition-colors duration-300">Join as Doctor</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors duration-300">Doctor Login</Link></li>
                <li><a href="#" className="hover:text-white transition-colors duration-300">Manage Patients</a></li>
                <li><a href="#" className="hover:text-white transition-colors duration-300">Earnings</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 MediCare. All rights reserved. Built with ❤️ for better healthcare.</p>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
