import { useUIStore } from '../app/store';

const Notifications = () => {
  const { notifications, removeNotification } = useUIStore();

  const getStyles = (type: 'success' | 'error' | 'info' | 'warning') => {
    switch (type) {
      case 'success':
        return 'bg-green-500/90 text-white';
      case 'error':
        return 'bg-red-500/90 text-white';
      case 'warning':
        return 'bg-yellow-500/90 text-white';
      case 'info':
      default:
        return 'bg-blue-500/90 text-white';
    }
  };

  const getIcon = (type: 'success' | 'error' | 'info' | 'warning') => {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
      default:
        return 'ℹ';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 w-full max-w-md">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`${getStyles(notification.type)} px-4 py-3 rounded-lg shadow-lg flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300`}
        >
          <span className="text-lg font-bold flex-shrink-0">{getIcon(notification.type)}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium break-words">{notification.message}</p>
          </div>
          <button
            onClick={() => removeNotification(notification.id)}
            className="flex-shrink-0 text-lg hover:opacity-75 transition-opacity"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default Notifications;
