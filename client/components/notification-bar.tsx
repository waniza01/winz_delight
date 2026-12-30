import { dismiss, useNotification } from '@client/lib/notifications';

export const NotificationBar = () => {
  const notification = useNotification();
  return (
    <div role="status" className="fixed inset-x-4 bottom-4 z-10 mx-auto w-fit max-w-[92vw]">
      {notification && (
        <div className="flex items-center gap-4 rounded-xl bg-ink px-5 py-3 text-base text-white">
          <span>{notification.message}</span>
          {notification.action && (
            <button
              type="button"
              className="min-h-11 font-medium underline underline-offset-4"
              onClick={() => {
                notification.action?.run();
                dismiss();
              }}
            >
              {notification.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
