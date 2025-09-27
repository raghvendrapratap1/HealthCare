import { useState, useEffect } from "react";
import { Brain, Lightbulb, AlertTriangle, CheckCircle, Heart, Activity, Thermometer, Droplets, ArrowRight, Stethoscope, Pill, Calendar, BookOpen, X } from "lucide-react";

export default function HealthReasoningSystem({ patientData, appointments, medicalRecords }) {
  const [suggestions, setSuggestions] = useState([]);
  const [healthScore, setHealthScore] = useState(0);
  const [riskLevel, setRiskLevel] = useState('low');
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [symptoms, setSymptoms] = useState(() => {
    // Load symptoms from localStorage on component mount
    const savedSymptoms = localStorage.getItem('patientSymptoms');
    return savedSymptoms ? JSON.parse(savedSymptoms) : [];
  });
  const [newSymptom, setNewSymptom] = useState('');
  const [showSymptomInput, setShowSymptomInput] = useState(false);

  // Disease-specific recommendations function
  const getDiseaseSpecificRecommendations = (records) => {
    const rules = [];
    
    if (!records || records.length === 0) return rules;
    
    const diagnoses = records.map(record => record.diagnosis?.toLowerCase() || '').join(' ');
    
    // Diabetes recommendations
    if (diagnoses.includes('diabetes')) {
      rules.push({
        type: 'info',
        title: 'Diabetes Management',
        message: 'Monitor your blood sugar levels regularly and maintain a balanced diet.',
        icon: Heart,
        priority: 'high',
        details: {
          recommendations: [
            'Check blood sugar levels 2-3 times daily',
            'Follow a low-carb, high-fiber diet',
            'Exercise for at least 30 minutes daily',
            'Take medications as prescribed',
            'Schedule regular eye and foot exams'
          ],
          symptoms: ['Frequent urination', 'Excessive thirst', 'Fatigue', 'Blurred vision'],
          emergency: 'If you experience severe symptoms like confusion or rapid breathing, seek immediate medical attention.'
        }
      });
    }
    
    // Hypertension recommendations
    if (diagnoses.includes('hypertension') || diagnoses.includes('high blood pressure')) {
      rules.push({
        type: 'warning',
        title: 'Blood Pressure Control',
        message: 'Keep your blood pressure under control with lifestyle changes and medication.',
        icon: Activity,
        priority: 'high',
        details: {
          recommendations: [
            'Monitor blood pressure daily',
            'Reduce sodium intake to less than 2,300mg daily',
            'Engage in regular aerobic exercise',
            'Limit alcohol consumption',
            'Manage stress through relaxation techniques'
          ],
          symptoms: ['Headaches', 'Dizziness', 'Chest pain', 'Shortness of breath'],
          emergency: 'If blood pressure is above 180/120, seek immediate medical help.'
        }
      });
    }
    
    // Heart disease recommendations
    if (diagnoses.includes('heart') || diagnoses.includes('cardiac') || diagnoses.includes('coronary')) {
      rules.push({
        type: 'warning',
        title: 'Heart Health Management',
        message: 'Protect your heart with proper diet, exercise, and medication adherence.',
        icon: Heart,
        priority: 'high',
        details: {
          recommendations: [
            'Follow a heart-healthy diet (Mediterranean style)',
            'Exercise regularly but consult your doctor first',
            'Take prescribed medications consistently',
            'Avoid smoking and limit alcohol',
            'Monitor cholesterol and blood pressure'
          ],
          symptoms: ['Chest pain', 'Shortness of breath', 'Fatigue', 'Swelling in legs'],
          emergency: 'If you experience chest pain, call emergency services immediately.'
        }
      });
    }
    
    // Respiratory conditions
    if (diagnoses.includes('asthma') || diagnoses.includes('copd') || diagnoses.includes('bronchitis')) {
      rules.push({
        type: 'info',
        title: 'Respiratory Care',
        message: 'Manage your breathing condition with proper medication and lifestyle changes.',
        icon: Activity,
        priority: 'medium',
        details: {
          recommendations: [
            'Use inhalers as prescribed',
            'Avoid triggers like smoke and allergens',
            'Practice breathing exercises',
            'Get flu and pneumonia vaccines',
            'Monitor air quality before outdoor activities'
          ],
          symptoms: ['Wheezing', 'Coughing', 'Shortness of breath', 'Chest tightness'],
          emergency: 'If you have severe breathing difficulty, use your rescue inhaler and seek help.'
        }
      });
    }
    
    return rules;
  };

  // Rules-based reasoning system
  const analyzeHealthData = () => {
    const rules = [];
    let score = 100;
    let riskFactors = 0;

    // Rule 1: Recent appointments analysis
    const recentAppointments = appointments?.filter(apt => {
      const aptDate = new Date(apt.date);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return aptDate > thirtyDaysAgo;
    }) || [];

    if (recentAppointments.length > 3) {
      rules.push({
        type: 'warning',
        title: 'Frequent Medical Visits',
        message: 'You have had multiple appointments recently. Consider discussing a comprehensive health plan with your doctor.',
        icon: AlertTriangle,
        priority: 'high'
      });
      score -= 15;
      riskFactors++;
    }

    // Rule 2: Medical records analysis
    const recentRecords = medicalRecords?.filter(record => {
      const recordDate = new Date(record.date);
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      return recordDate > ninetyDaysAgo;
    }) || [];

    // Check for chronic conditions
    const chronicConditions = recentRecords?.filter(record => 
      record.diagnosis?.toLowerCase().includes('diabetes') ||
      record.diagnosis?.toLowerCase().includes('hypertension') ||
      record.diagnosis?.toLowerCase().includes('heart') ||
      record.diagnosis?.toLowerCase().includes('chronic')
    ) || [];

    if (chronicConditions.length > 0) {
      rules.push({
        type: 'info',
        title: 'Chronic Condition Management',
        message: 'You have chronic conditions that require regular monitoring. Keep track of your symptoms and medication adherence.',
        icon: Heart,
        priority: 'high'
      });
      score -= 10;
    }

    // Rule 3: Appointment patterns
    const upcomingAppointments = appointments?.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate > new Date();
    }) || [];

    if (upcomingAppointments.length === 0) {
      rules.push({
        type: 'suggestion',
        title: 'Schedule Regular Checkup',
        message: 'Consider scheduling your next routine checkup to maintain good health.',
        icon: CheckCircle,
        priority: 'medium'
      });
    }

    // Rule 4: Seasonal health suggestions
    const currentMonth = new Date().getMonth();
    const seasonalRules = getSeasonalHealthRules(currentMonth);
    rules.push(...seasonalRules);

    // Rule 5: Age-based suggestions
    const ageBasedRules = getAgeBasedRules(patientData?.age);
    rules.push(...ageBasedRules);

    // Rule 6: Symptom pattern analysis
    const medicalSymptomRules = analyzeSymptomPatterns(medicalRecords);
    rules.push(...medicalSymptomRules);

    // Rule 7: Disease-specific recommendations
    const diseaseRules = getDiseaseSpecificRecommendations(medicalRecords);
    rules.push(...diseaseRules);

    // Rule 8: Symptom-based recommendations
    const currentSymptomRules = getSymptomBasedRecommendations(symptoms);
    rules.push(...currentSymptomRules);

    // Calculate final health score and risk level
    const finalScore = Math.max(0, score);
    setHealthScore(finalScore);
    setRiskLevel(finalScore > 80 ? 'low' : finalScore > 60 ? 'medium' : 'high');
    setSuggestions(rules);
  };

  const getSeasonalHealthRules = (month) => {
    const rules = [];
    
    if (month >= 2 && month <= 4) { // Spring
      rules.push({
        type: 'suggestion',
        title: 'Spring Health Tips',
        message: 'Spring is here! Consider getting allergy testing if you experience seasonal symptoms.',
        icon: Activity,
        priority: 'low'
      });
    } else if (month >= 5 && month <= 7) { // Summer
      rules.push({
        type: 'suggestion',
        title: 'Summer Health Reminder',
        message: 'Stay hydrated and protect yourself from UV rays. Consider vitamin D levels.',
        icon: Droplets,
        priority: 'medium'
      });
    } else if (month >= 8 && month <= 10) { // Fall
      rules.push({
        type: 'suggestion',
        title: 'Fall Health Preparation',
        message: 'Time for flu shots and preparing for winter health challenges.',
        icon: Thermometer,
        priority: 'medium'
      });
    } else { // Winter
      rules.push({
        type: 'suggestion',
        title: 'Winter Health Care',
        message: 'Boost your immune system and consider vitamin supplements for winter wellness.',
        icon: Heart,
        priority: 'medium'
      });
    }
    
    return rules;
  };

  const getAgeBasedRules = (age) => {
    const rules = [];
    
    if (age >= 50) {
      rules.push({
        type: 'info',
        title: 'Preventive Care',
        message: 'Consider regular screenings for cancer, heart disease, and diabetes as part of preventive care.',
        icon: CheckCircle,
        priority: 'high'
      });
    } else if (age >= 30) {
      rules.push({
        type: 'suggestion',
        title: 'Health Monitoring',
        message: 'Regular health checkups become more important. Monitor blood pressure and cholesterol levels.',
        icon: Activity,
        priority: 'medium'
      });
    } else {
      rules.push({
        type: 'suggestion',
        title: 'Preventive Lifestyle',
        message: 'Focus on building healthy habits now for long-term wellness.',
        icon: Lightbulb,
        priority: 'low'
      });
    }
    
    return rules;
  };

  const analyzeSymptomPatterns = (records) => {
    const rules = [];
    
    if (!records || records.length === 0) return rules;
    
    // Analyze common symptoms
    const symptoms = records.map(record => record.diagnosis?.toLowerCase() || '').join(' ');
    
    if (symptoms.includes('fever') && symptoms.includes('cough')) {
      rules.push({
        type: 'warning',
        title: 'Respiratory Symptoms',
        message: 'You have a history of respiratory symptoms. Monitor for any recurring issues.',
        icon: AlertTriangle,
        priority: 'medium'
      });
    }
    
    if (symptoms.includes('headache') && symptoms.includes('stress')) {
      rules.push({
        type: 'suggestion',
        title: 'Stress Management',
        message: 'Consider stress management techniques and regular breaks to prevent headaches.',
        icon: Lightbulb,
        priority: 'medium'
      });
    }
    
    return rules;
  };

  const handleSuggestionClick = (suggestion) => {
    setSelectedSuggestion(suggestion);
    setShowDetails(true);
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedSuggestion(null);
  };

  const getSymptomBasedRecommendations = (symptoms) => {
    const rules = [];
    
    if (!symptoms || symptoms.length === 0) return rules;
    
    const symptomText = symptoms.join(' ').toLowerCase();
    
    // Fever + Cough = Respiratory infection
    if (symptomText.includes('fever') && symptomText.includes('cough')) {
      rules.push({
        type: 'warning',
        title: 'Respiratory Infection Alert',
        message: 'Fever with cough may indicate a respiratory infection. Monitor your symptoms closely.',
        icon: Thermometer,
        priority: 'high',
        details: {
          recommendations: [
            'Rest and stay hydrated',
            'Monitor temperature regularly',
            'Use a humidifier for cough relief',
            'Avoid contact with others to prevent spread',
            'Seek medical attention if symptoms worsen'
          ],
          symptoms: ['High fever', 'Persistent cough', 'Difficulty breathing', 'Chest pain'],
          emergency: 'If you have difficulty breathing or chest pain, seek immediate medical attention.'
        }
      });
    }
    
    // Headache + Nausea = Migraine or tension
    if (symptomText.includes('headache') && symptomText.includes('nausea')) {
      rules.push({
        type: 'info',
        title: 'Migraine Management',
        message: 'Headache with nausea suggests migraine. Manage triggers and consider medication.',
        icon: AlertTriangle,
        priority: 'medium',
        details: {
          recommendations: [
            'Rest in a dark, quiet room',
            'Apply cold compress to head',
            'Stay hydrated',
            'Avoid bright lights and loud noises',
            'Consider over-the-counter pain relief'
          ],
          symptoms: ['Severe headache', 'Nausea', 'Light sensitivity', 'Sound sensitivity'],
          emergency: 'If headache is sudden and severe, seek immediate medical attention.'
        }
      });
    }
    
    // Chest pain = Heart concern
    if (symptomText.includes('chest pain') || symptomText.includes('chest discomfort')) {
      rules.push({
        type: 'warning',
        title: 'Chest Pain Alert',
        message: 'Chest pain requires immediate medical evaluation. Do not ignore this symptom.',
        icon: Heart,
        priority: 'high',
        details: {
          recommendations: [
            'Seek immediate medical attention',
            'Call emergency services if severe',
            'Avoid physical exertion',
            'Stay calm and rest',
            'Have someone monitor you'
          ],
          symptoms: ['Chest pain', 'Shortness of breath', 'Sweating', 'Nausea'],
          emergency: 'If chest pain is severe or accompanied by shortness of breath, call emergency services immediately.'
        }
      });
    }
    
    // Fatigue + Weight loss = Possible metabolic issue
    if (symptomText.includes('fatigue') && symptomText.includes('weight loss')) {
      rules.push({
        type: 'info',
        title: 'Metabolic Health Check',
        message: 'Unexplained fatigue with weight loss may indicate underlying health issues.',
        icon: Activity,
        priority: 'medium',
        details: {
          recommendations: [
            'Schedule a comprehensive health checkup',
            'Monitor blood sugar levels',
            'Check thyroid function',
            'Maintain a balanced diet',
            'Track your symptoms daily'
          ],
          symptoms: ['Persistent fatigue', 'Unexpected weight loss', 'Increased thirst', 'Frequent urination'],
          emergency: 'If symptoms are severe or rapidly worsening, seek medical attention.'
        }
      });
    }
    
    // Joint pain = Arthritis or inflammation
    if (symptomText.includes('joint pain') || symptomText.includes('stiffness')) {
      rules.push({
        type: 'info',
        title: 'Joint Health Management',
        message: 'Joint pain and stiffness may indicate arthritis or inflammation.',
        icon: Activity,
        priority: 'medium',
        details: {
          recommendations: [
            'Apply heat or cold therapy',
            'Gentle stretching exercises',
            'Maintain healthy weight',
            'Consider anti-inflammatory diet',
            'Schedule rheumatology consultation'
          ],
          symptoms: ['Joint pain', 'Morning stiffness', 'Swelling', 'Reduced mobility'],
          emergency: 'If joint pain is severe or accompanied by fever, seek medical attention.'
        }
      });
    }

    // Single symptom recommendations
    if (symptomText.includes('fever')) {
      rules.push({
        type: 'warning',
        title: 'Fever Management',
        message: 'Fever indicates your body is fighting an infection. Monitor your temperature.',
        icon: Thermometer,
        priority: 'high',
        details: {
          recommendations: [
            'Monitor temperature every 4 hours',
            'Stay hydrated with water and electrolytes',
            'Rest and avoid physical exertion',
            'Use fever-reducing medication if needed',
            'Seek medical attention if fever persists'
          ],
          symptoms: ['High temperature', 'Chills', 'Sweating', 'Body aches'],
          emergency: 'If fever is above 103°F or lasts more than 3 days, seek medical attention.'
        }
      });
    }

    if (symptomText.includes('headache')) {
      rules.push({
        type: 'info',
        title: 'Headache Relief',
        message: 'Headaches can have various causes. Identify triggers and manage accordingly.',
        icon: AlertTriangle,
        priority: 'medium',
        details: {
          recommendations: [
            'Rest in a quiet, dark room',
            'Apply cold compress to forehead',
            'Stay hydrated',
            'Avoid bright lights and loud noises',
            'Consider over-the-counter pain relief'
          ],
          symptoms: ['Throbbing pain', 'Sensitivity to light', 'Nausea', 'Neck stiffness'],
          emergency: 'If headache is sudden and severe, seek immediate medical attention.'
        }
      });
    }

    if (symptomText.includes('diabetes')) {
      rules.push({
        type: 'warning',
        title: 'Diabetes Management',
        message: 'You have diabetes symptoms. Monitor blood sugar and follow your treatment plan.',
        icon: Heart,
        priority: 'high',
        details: {
          recommendations: [
            'Check blood sugar levels regularly',
            'Follow your prescribed medication schedule',
            'Maintain a balanced, low-carb diet',
            'Stay physically active',
            'Monitor for complications'
          ],
          symptoms: ['Excessive thirst', 'Frequent urination', 'Fatigue', 'Blurred vision'],
          emergency: 'If you experience severe symptoms like confusion, seek immediate medical attention.'
        }
      });
    }

    // Mental health support
    if (symptomText.includes('mental health') || symptomText.includes('anxiety') || symptomText.includes('depression') || symptomText.includes('stress')) {
      rules.push({
        type: 'info',
        title: 'Mental Health Support',
        message: 'Mental health is as important as physical health. You\'re taking a positive step by acknowledging your concerns.',
        icon: Heart,
        priority: 'high',
        details: {
          recommendations: [
            'Consider speaking with a mental health professional',
            'Practice mindfulness and meditation',
            'Maintain a regular sleep schedule',
            'Stay connected with friends and family',
            'Engage in activities you enjoy',
            'Consider therapy or counseling'
          ],
          symptoms: ['Anxiety', 'Depression', 'Stress', 'Mood changes', 'Sleep disturbances'],
          emergency: 'If you\'re having thoughts of self-harm, please contact a crisis helpline immediately.'
        }
      });
    }
    
    return rules;
  };

  const addSymptom = () => {
    if (newSymptom.trim()) {
      const updatedSymptoms = [...symptoms, newSymptom.trim()];
      setSymptoms(updatedSymptoms);
      // Save to localStorage
      localStorage.setItem('patientSymptoms', JSON.stringify(updatedSymptoms));
      setNewSymptom('');
      // Trigger immediate analysis with new symptoms - no delay
      analyzeHealthData();
    }
  };

  const removeSymptom = (index) => {
    const updatedSymptoms = symptoms.filter((_, i) => i !== index);
    setSymptoms(updatedSymptoms);
    // Save to localStorage
    localStorage.setItem('patientSymptoms', JSON.stringify(updatedSymptoms));
    // Trigger immediate analysis after removing symptoms - no delay
    analyzeHealthData();
  };

  const getSpecializationFromSuggestion = (suggestion) => {
    if (!suggestion) return 'General Medicine';
    
    const title = suggestion.title.toLowerCase();
    const message = suggestion.message.toLowerCase();
    
    // Map suggestions to medical specializations
    if (title.includes('diabetes') || message.includes('diabetes')) {
      return 'Endocrinology';
    }
    if (title.includes('heart') || title.includes('chest pain') || message.includes('heart')) {
      return 'Cardiology';
    }
    if (title.includes('respiratory') || title.includes('asthma') || message.includes('breathing')) {
      return 'Pulmonology';
    }
    if (title.includes('headache') || title.includes('migraine') || message.includes('headache')) {
      return 'Neurology';
    }
    if (title.includes('joint') || title.includes('arthritis') || message.includes('joint')) {
      return 'Rheumatology';
    }
    if (title.includes('fever') || title.includes('infection') || message.includes('fever')) {
      return 'Internal Medicine';
    }
    if (title.includes('blood pressure') || title.includes('hypertension')) {
      return 'Cardiology';
    }
    if (title.includes('metabolic') || title.includes('fatigue')) {
      return 'Endocrinology';
    }
    if (title.includes('mental health') || title.includes('anxiety') || title.includes('depression') || title.includes('stress')) {
      return 'Psychiatry';
    }
    
    // Default to General Medicine
    return 'General Medicine';
  };

  useEffect(() => {
    analyzeHealthData();
  }, [patientData, appointments, medicalRecords, symptoms]);

  // Run analysis immediately when component mounts with existing symptoms
  useEffect(() => {
    if (symptoms.length > 0) {
      analyzeHealthData();
    }
  }, []);

  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-green-500 bg-green-50';
      default: return 'border-l-blue-500 bg-blue-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Health Score Card */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold mb-2">Health Intelligence</h3>
            <p className="text-blue-100">AI-powered health insights</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{healthScore}/100</div>
            <div className="text-blue-200 text-sm">Health Score</div>
          </div>
        </div>
        
        <div className="mt-4">
          <div className="flex items-center space-x-2">
            <div className="flex-1 bg-white/20 rounded-full h-2">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{ width: `${healthScore}%` }}
              ></div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              riskLevel === 'low' ? 'bg-green-500' : 
              riskLevel === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
            }`}>
              {riskLevel === 'low' ? 'Low Risk' : 
               riskLevel === 'medium' ? 'Medium Risk' : 'High Risk'}
            </span>
          </div>
        </div>
      </div>

      {/* Symptom Input Section */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Stethoscope className="w-6 h-6 text-green-600" />
            <h3 className="text-xl font-bold text-gray-800">Report Your Symptoms</h3>
          </div>
          <button
            onClick={() => setShowSymptomInput(!showSymptomInput)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <span>{showSymptomInput ? 'Hide' : 'Add Symptoms'}</span>
            <ArrowRight className={`w-4 h-4 transition-transform ${showSymptomInput ? 'rotate-90' : ''}`} />
          </button>
        </div>

        {showSymptomInput && (
          <div className="space-y-4">
            <div className="flex space-x-2">
              <input
                value={newSymptom}
                onChange={(e) => setNewSymptom(e.target.value)}
                placeholder="Enter your symptom (e.g., headache, fever, chest pain)"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 placeholder-gray-400"
                onKeyPress={(e) => e.key === 'Enter' && addSymptom()}
              />
              <button
                onClick={addSymptom}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center space-x-2"
              >
                <span>Add</span>
              </button>
            </div>

            {symptoms.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-700">Your Current Symptoms ({symptoms.length}):</h4>
                  <button
                    onClick={() => {
                      setSymptoms([]);
                      localStorage.removeItem('patientSymptoms');
                      analyzeHealthData();
                    }}
                    className="text-red-600 hover:text-red-800 text-sm font-medium"
                  >
                    Clear All
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {symptoms.map((symptom, index) => (
                    <div
                      key={index}
                      className="bg-green-100 text-green-800 px-3 py-2 rounded-full text-sm font-medium flex items-center space-x-2"
                    >
                      <span>{symptom}</span>
                      <button
                        onClick={() => removeSymptom(index)}
                        className="text-green-600 hover:text-green-800"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Smart Suggestions */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 mb-4">
          <Brain className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-bold text-gray-800">Smart Health Suggestions</h3>
        </div>
        
        {suggestions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Brain className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No specific suggestions at this time. Keep up the good health!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {suggestions.map((suggestion, index) => {
              const IconComponent = suggestion.icon;
              const isFirstThree = index < 3;
              return (
                <div 
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className={`${isFirstThree ? 'aspect-square' : ''} p-4 rounded-xl border-l-4 ${getPriorityColor(suggestion.priority)} transition-all duration-300 hover:shadow-md cursor-pointer hover:scale-105 group flex flex-col justify-between`}
                >
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div className={`p-3 rounded-full ${
                      suggestion.type === 'warning' ? 'bg-red-100 text-red-600' :
                      suggestion.type === 'info' ? 'bg-blue-100 text-blue-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800 mb-2 text-sm">{suggestion.title}</h4>
                      <p className="text-gray-600 text-xs leading-relaxed">{suggestion.message}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-col items-center space-y-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      suggestion.priority === 'high' ? 'bg-red-100 text-red-700' :
                      suggestion.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {suggestion.priority} priority
                    </span>
                    <div className="flex items-center space-x-1 text-blue-600 group-hover:text-blue-800">
                      <span className="text-xs font-medium">View Details</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detailed Suggestion Modal */}
      {showDetails && selectedSuggestion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className={`p-3 rounded-xl ${
                    selectedSuggestion.type === 'warning' ? 'bg-red-100 text-red-600' :
                    selectedSuggestion.type === 'info' ? 'bg-blue-100 text-blue-600' :
                    'bg-green-100 text-green-600'
                  }`}>
                    <selectedSuggestion.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800">{selectedSuggestion.title}</h3>
                    <p className="text-gray-600">{selectedSuggestion.message}</p>
                  </div>
                </div>
                <button
                  onClick={closeDetails}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              {/* Content */}
              {selectedSuggestion.details && (
                <div className="space-y-6">
                  {/* Recommendations */}
                  <div className="bg-blue-50 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <CheckCircle className="w-5 h-5 text-blue-600" />
                      <h4 className="text-lg font-semibold text-blue-800">Recommendations</h4>
                    </div>
                    <ul className="space-y-2">
                      {selectedSuggestion.details.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-gray-700">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Symptoms to Watch */}
                  <div className="bg-yellow-50 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <AlertTriangle className="w-5 h-5 text-yellow-600" />
                      <h4 className="text-lg font-semibold text-yellow-800">Symptoms to Watch</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedSuggestion.details.symptoms.map((symptom, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                          <span className="text-gray-700 text-sm">{symptom}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Emergency Information */}
                  <div className="bg-red-50 rounded-xl p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      <h4 className="text-lg font-semibold text-red-800">Emergency Information</h4>
                    </div>
                    <p className="text-gray-700">{selectedSuggestion.details.emergency}</p>
                  </div>

                  {/* Action Button */}
                  <div className="flex justify-center">
                    <button 
                      onClick={() => {
                        closeDetails();
                        // Redirect to doctors page with specialization filter
                        const specialization = getSpecializationFromSuggestion(selectedSuggestion);
                        window.location.href = `/?specialization=${encodeURIComponent(specialization)}`;
                      }}
                      className="w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-semibold transition-colors flex items-center justify-center space-x-2"
                    >
                      <Calendar className="w-5 h-5" />
                      <span>Book Appointment with Specialist</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}