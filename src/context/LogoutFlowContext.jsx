import { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useShift } from './ShiftContext';
import { useAppData } from './AppDataContext';
import EndShiftLogoutModal from '../components/EndShiftLogoutModal';

const LogoutFlowContext = createContext(null);

export function LogoutFlowProvider({ children }) {
  const { logout } = useAuth();
  const { isShiftOpen, closeShiftAndDownloadReport } = useShift();
  const { orders, payments } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');

  const requestLogout = useCallback(() => {
    setError('');
    if (isShiftOpen) {
      setModalOpen(true);
      return;
    }
    logout();
  }, [isShiftOpen, logout]);

  const cancelLogout = useCallback(() => {
    setModalOpen(false);
    setError('');
  }, []);

  const confirmLogout = useCallback(
    (closingCash) => {
      setError('');
      const result = closeShiftAndDownloadReport(Number(closingCash), orders, payments);
      if (!result.ok) {
        setError(result.error ?? 'Could not close shift.');
        return;
      }
      setModalOpen(false);
      logout();
    },
    [closeShiftAndDownloadReport, orders, payments, logout]
  );

  return (
    <LogoutFlowContext.Provider value={{ requestLogout }}>
      {children}
      <EndShiftLogoutModal
        open={modalOpen}
        error={error}
        onCancel={cancelLogout}
        onConfirm={confirmLogout}
      />
    </LogoutFlowContext.Provider>
  );
}

export function useLogoutFlow() {
  const ctx = useContext(LogoutFlowContext);
  if (!ctx) throw new Error('useLogoutFlow must be used within LogoutFlowProvider');
  return ctx;
}
