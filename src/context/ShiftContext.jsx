import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { downloadShiftPdf } from '../utils/shiftReportPdf';
import { WHITE_LABEL_CONFIG } from '../config/whiteLabel';
import { openCashDrawer, printReceiptHtml } from '../utils/posHardware';
import { getExpectedCash } from '../utils/shiftOrders';

const ShiftContext = createContext(null);

function createShiftId() {
  return `SHIFT-${Date.now().toString().slice(-6)}`;
}

function loadShift() {
  try {
    const raw = sessionStorage.getItem('wrsoms_current_shift');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadHistory() {
  try {
    const raw = sessionStorage.getItem('wrsoms_shift_history');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function ShiftProvider({ children }) {
  const { user, logActivity } = useAuth();
  const [currentShift, setCurrentShift] = useState(loadShift);
  const [shiftHistory, setShiftHistory] = useState(loadHistory);

  useEffect(() => {
    if (!user?.id) return;
    setCurrentShift((prev) => {
      if (prev?.status === 'open' && prev.openedByUserId && prev.openedByUserId !== user.id) {
        sessionStorage.removeItem('wrsoms_current_shift');
        return null;
      }
      return prev;
    });
  }, [user?.id]);

  const persistShift = useCallback((shift) => {
    if (shift) {
      sessionStorage.setItem('wrsoms_current_shift', JSON.stringify(shift));
    } else {
      sessionStorage.removeItem('wrsoms_current_shift');
    }
  }, []);

  const persistHistory = useCallback((history) => {
    sessionStorage.setItem('wrsoms_shift_history', JSON.stringify(history.slice(0, 30)));
  }, []);

  const openShift = useCallback(
    (startingCash = 0) => {
      if (currentShift?.status === 'open') {
        return { ok: false, error: 'A shift is already open.' };
      }

      const cash = Math.max(0, Number(startingCash) || 0);
      const shift = {
        id: createShiftId(),
        openedAt: new Date().toISOString(),
        openedBy: user?.name ?? 'Staff',
        openedByUserId: user?.id ?? null,
        startingCash: cash,
        status: 'open',
        orderCount: 0,
        totalSales: 0,
        cashSales: 0,
        gcashSales: 0,
        drawerOpens: 0
      };

      setCurrentShift(shift);
      persistShift(shift);
      logActivity(`Opened shift ${shift.id} — starting cash ₱${cash}`);
      openCashDrawer('shift-open');
      return { ok: true, shift };
    },
    [currentShift, user, logActivity, persistShift]
  );

  const kickDrawer = useCallback(
    (reason = 'manual') => {
      if (currentShift?.status === 'open') {
        setCurrentShift((prev) => {
          const next = { ...prev, drawerOpens: (prev.drawerOpens ?? 0) + 1 };
          persistShift(next);
          return next;
        });
      }
      openCashDrawer(reason);
      logActivity(`Cash drawer opened (${reason})`);
      return { ok: true };
    },
    [currentShift, logActivity, persistShift]
  );

  const recordShiftSale = useCallback(
    (amount, method = 'cash') => {
      if (currentShift?.status !== 'open') return;
      setCurrentShift((prev) => {
        const next = {
          ...prev,
          orderCount: (prev.orderCount ?? 0) + 1,
          totalSales: (prev.totalSales ?? 0) + amount,
          cashSales: (prev.cashSales ?? 0) + (method === 'cash' ? amount : 0),
          gcashSales: (prev.gcashSales ?? 0) + (method === 'gcash' ? amount : 0)
        };
        persistShift(next);
        return next;
      });
    },
    [currentShift, persistShift]
  );

  const closeShift = useCallback(
    (closingCash = 0) => {
      if (currentShift?.status !== 'open') {
        return { ok: false, error: 'No open shift to close.' };
      }

      const cash = Math.max(0, Number(closingCash) || 0);
      const expectedCash = getExpectedCash(currentShift);
      const closed = {
        ...currentShift,
        status: 'closed',
        closedAt: new Date().toISOString(),
        closedBy: user?.name ?? 'Staff',
        closingCash: cash,
        expectedCash,
        overShort: cash - expectedCash
      };

      setShiftHistory((prev) => {
        const next = [closed, ...prev];
        persistHistory(next);
        return next;
      });
      setCurrentShift(null);
      persistShift(null);
      logActivity(
        `Closed shift ${closed.id} — sales ₱${closed.totalSales}, expected ₱${expectedCash}, counted ₱${cash}`
      );
      openCashDrawer('shift-close');
      return { ok: true, shift: closed };
    },
    [currentShift, user, logActivity, persistShift, persistHistory]
  );

  const downloadClosedShiftReport = useCallback(
    (shift, orders, payments) => {
      downloadShiftPdf(shift, orders, payments, WHITE_LABEL_CONFIG);
      logActivity(`Downloaded shift PDF report ${shift.id}`);
    },
    [logActivity]
  );

  const closeShiftAndDownloadReport = useCallback(
    (closingCash, orders, payments) => {
      const result = closeShift(closingCash);
      if (!result.ok) return result;
      downloadShiftPdf(result.shift, orders, payments, WHITE_LABEL_CONFIG);
      logActivity(`Closed shift ${result.shift.id} — PDF report downloaded`);
      return result;
    },
    [closeShift, logActivity]
  );

  const printReceipt = useCallback((html) => {
    printReceiptHtml(html);
  }, []);

  const value = {
    currentShift,
    shiftHistory,
    isShiftOpen: currentShift?.status === 'open',
    openShift,
    closeShift,
    closeShiftAndDownloadReport,
    kickDrawer,
    recordShiftSale,
    downloadClosedShiftReport,
    printReceipt
  };

  return <ShiftContext.Provider value={value}>{children}</ShiftContext.Provider>;
}

export function useShift() {
  const ctx = useContext(ShiftContext);
  if (!ctx) throw new Error('useShift must be used within ShiftProvider');
  return ctx;
}
