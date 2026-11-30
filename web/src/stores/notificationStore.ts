import { create } from 'zustand';

export type NotificationType = 'success' | 'alert' | 'info' | 'live';

export interface TopNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  duration?: number; // milliseconds before auto-dismiss (default: 4500)
  badge?: string;
}

interface NotificationStore {
  notifications: TopNotification[];
  addNotification: (
    notification: Omit<TopNotification, 'id' | 'timestamp'> & {
      id?: string;
      timestamp?: string;
    }
  ) => string;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],

  addNotification: (notif) => {
    const id = notif.id || `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const now = new Date();
    const timestamp =
      notif.timestamp ||
      now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const duration = notif.duration ?? 4500;

    const newNotification: TopNotification = {
      ...notif,
      id,
      timestamp,
      duration,
    };

    set((state) => {
      // Keep max 3 notifications visible simultaneously to avoid clutter
      const filtered = state.notifications.slice(-2);
      return { notifications: [...filtered, newNotification] };
    });

    if (duration > 0) {
      setTimeout(() => {
        get().removeNotification(id);
      }, duration);
    }

    return id;
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearAll: () => {
    set({ notifications: [] });
  },
}));

// Convenience helper function
export const notifyTop = (
  notification: Omit<TopNotification, 'id' | 'timestamp'> & {
    id?: string;
    timestamp?: string;
  }
) => {
  return useNotificationStore.getState().addNotification(notification);
};
