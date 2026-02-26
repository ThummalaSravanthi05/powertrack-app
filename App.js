import React, { useState, useEffect } from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import PowertrackScreen from './src/screens/PowertrackScreen';
import RoleSelectionScreen from './src/screens/RoleSelectionScreen';
import OfficerLoginScreen from './src/screens/OfficerLoginScreen';
import OfficerDashboard from './src/screens/OfficerDashboard';
import AdminLoginScreen from './src/screens/AdminLoginScreen';
import AdminDashboard from './src/screens/AdminDashboard';
import CitizenIntroScreen from './src/screens/CitizenIntroScreen';
import CitizenCreateAccountScreen from './src/screens/CitizenCreateAccountScreen';
import CitizenDashboard from './src/screens/CitizenDashboard';

export default function App() {
  const [stage, setStage] = useState('splash');
  const [adminName, setAdminName] = useState('Administrator');
  const [officer, setOfficer] = useState(null);
  const [citizen, setCitizen] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setStage('roles'), 10000); // 10 seconds
    return () => clearTimeout(t);
  }, []);

  const handleRoleSelect = (roleId) => {
    if (roleId === 'officer') setStage('officerLogin');
    if (roleId === 'citizen') setStage('citizenIntro');
    if (roleId === 'admin') setStage('adminLogin');
  };

  const handleOfficerLogin = (officer) => {
    // officer: object with at least phone, name, subdivision, section, feeder, substation
    setOfficer(officer);
    setStage('officerDashboard');
  };

  const handleCitizenLogin = (citizen) => {
    setCitizen(citizen);
    setStage('citizenDashboard');
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" backgroundColor="#0b0c0d" />
      {stage === 'splash' && <PowertrackScreen />}
      {stage === 'roles' && <RoleSelectionScreen onSelectRole={handleRoleSelect} />}
      {stage === 'officerLogin' && <OfficerLoginScreen onBack={() => setStage('roles')} onLogin={handleOfficerLogin} />}
      {stage === 'officerDashboard' && <OfficerDashboard officer={officer} onSignOut={() => setStage('roles')} />}
      {stage === 'adminLogin' && <AdminLoginScreen onLogin={(name) => { setAdminName(name || 'Administrator'); setStage('adminDashboard'); }} onBack={() => setStage('roles')} />}
      {stage === 'adminDashboard' && <AdminDashboard adminName={adminName} onSignOut={() => setStage('roles')} />}
      {stage === 'citizenIntro' && <CitizenIntroScreen onCreateAccount={() => setStage('citizenCreate')} onBack={() => setStage('roles')} onLogin={handleCitizenLogin} />}
      {stage === 'citizenCreate' && <CitizenCreateAccountScreen onBack={() => setStage('citizenIntro')} onCreated={(c) => { setCitizen(c); setStage('citizenDashboard'); }} />}
      {stage === 'citizenDashboard' && <CitizenDashboard citizen={citizen} onSignOut={() => setStage('roles')} />}
    </SafeAreaView>
  );
}
