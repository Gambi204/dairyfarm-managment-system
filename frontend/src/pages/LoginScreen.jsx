import React, { useState } from 'react';
import api from '../services/api';

const LoginScreen = ({ onLoginSuccess }) => {
  // Steps: 1 = Login, 2 = Login OTP, 3 = Reset Form, 4 = Reset OTP
  const [step, setStep] = useState(1); 
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  // UI States
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // --- LOGIN HANDLERS ---
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.step === 'otp_required') {
        setStep(2); 
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/verify-otp', { email, otp });
      
      // Store token AND the user object!
      sessionStorage.setItem('maziwa_token', response.data.token);
      sessionStorage.setItem('maziwa_user', JSON.stringify(response.data.user)); // <--- ADD THIS LINE
      
      onLoginSuccess(response.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- PASSWORD RESET HANDLERS ---
  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
        setError("Passwords do not match.");
        return;
    }
    if (newPassword.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Send the email to request the OTP
      await api.post('/auth/request-reset', { email });
      setStep(4); // Move to Reset OTP step
      setSuccessMsg("Check your terminal for the OTP.");
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request password reset.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      // Send Email, OTP, and the New Password to be saved
      await api.post('/auth/confirm-reset', { email, otp, newPassword });
      
      // Reset UI back to login screen
      setStep(1);
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setOtp('');
      setSuccessMsg('Password reset successfully! Please log in with your new password.');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="role-select-screen">
      <div className="role-screen-logo">
        <div style={{ width: 64, height: 64, background: 'var(--primary)', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 16px' }}>🐄</div>
        <h1>MaziwaFarm</h1>
        <p>Dairy Farm Management System</p>
      </div>

      <div style={{ width: '100%', maxWidth: 400, background: 'var(--surface)', padding: 32, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
        
        {/* Unified Messaging System */}
        {error && <div style={{ background: 'var(--red-50)', color: 'var(--red-600)', padding: 12, borderRadius: 6, marginBottom: 16, fontSize: 13 }}>{error}</div>}
        {successMsg && <div style={{ background: 'var(--green-50)', color: 'var(--green-600)', padding: 12, borderRadius: 6, marginBottom: 16, fontSize: 13 }}>{successMsg}</div>}
        
        {step === 1 && (
          // STEP 1: CREDENTIALS FORM
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label className="form-label">Password</label>
              <input type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            
            {/* RESET PASSWORD LINK */}
            <div style={{ textAlign: 'right', marginBottom: 24 }}>
                <span 
                  style={{ fontSize: 13, color: 'var(--primary)', cursor: 'pointer', fontWeight: 500 }}
                  onClick={() => { setStep(3); setError(''); setSuccessMsg(''); }}
                >
                    Forgot Password?
                </span>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={isLoading}>
              {isLoading ? 'Verifying...' : 'Secure Login'}
            </button>
          </form>
        )}

        {step === 2 && (
          // STEP 2: LOGIN OTP FORM
          <form onSubmit={handleOtpSubmit}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, marginBottom: 8 }}>Two-Factor Verification</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>We've sent a 6-digit code to <strong>{email}</strong>.</p>
            </div>
            <div className="form-group" style={{ marginBottom: 24 }}>
              <input 
                type="text" className="form-input big-input" placeholder="000000" maxLength="6"
                style={{ letterSpacing: '8px', textAlign: 'center' }}
                value={otp} onChange={(e) => setOtp(e.target.value)} required 
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={isLoading}>
              {isLoading ? 'Authenticating...' : 'Verify Code'}
            </button>
            <button type="button" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: 12 }} onClick={() => setStep(1)}>
              ← Back to Login
            </button>
          </form>
        )}

        {step === 3 && (
            // STEP 3: INITIATE PASSWORD RESET FORM
            <form onSubmit={handleRequestReset}>
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, marginBottom: 8 }}>Reset Password</h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Enter your email and create a new secure password.</p>
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength="6" />
              </div>
              <div className="form-group" style={{ marginBottom: 24 }}>
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength="6" />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={isLoading}>
                {isLoading ? 'Sending OTP...' : 'Request Password Reset'}
              </button>
              <button type="button" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: 12 }} onClick={() => { setStep(1); setError(''); }}>
                ← Back to Login
              </button>
            </form>
        )}

        {step === 4 && (
            // STEP 4: CONFIRM PASSWORD RESET (OTP) FORM
            <form onSubmit={handleConfirmReset}>
              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, marginBottom: 8 }}>Verify Identity</h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Enter the 6-digit code sent to authorize this password change.</p>
              </div>
              <div className="form-group" style={{ marginBottom: 24 }}>
                <input 
                  type="text" className="form-input big-input" placeholder="000000" maxLength="6"
                  style={{ letterSpacing: '8px', textAlign: 'center' }}
                  value={otp} onChange={(e) => setOtp(e.target.value)} required 
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={isLoading}>
                {isLoading ? 'Updating...' : 'Confirm New Password'}
              </button>
              <button type="button" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: 12 }} onClick={() => { setStep(3); setOtp(''); }}>
                ← Go Back
              </button>
            </form>
        )}

      </div>
    </div>
  );
};

export default LoginScreen;