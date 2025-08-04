const CACHE_NAME = 'momentum-todo-cache-v1';
const urlsToCache = [
  '/',
  '/logo.png',
  '/alarm.mp3',
  // Add other essential assets here if needed
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

const alarmTimeouts = {};

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SCHEDULE_ALARM') {
    const { taskId, title, alarmTime, dueDate } = event.data.payload;
    console.log(`Service Worker: Scheduling alarm for task ${taskId} at ${alarmTime} on ${dueDate}`);

    // Clear any existing timeout for this task to prevent duplicates
    if (alarmTimeouts[taskId]) {
      clearTimeout(alarmTimeouts[taskId]);
      delete alarmTimeouts[taskId];
    }

    const [year, month, day] = dueDate.split('-').map(Number);
    const [hours, minutes] = alarmTime.split(':').map(Number);

    const targetDate = new Date(year, month - 1, day, hours, minutes, 0);
    const now = new Date();
    const delay = targetDate.getTime() - now.getTime();

    if (delay > 0) {
      alarmTimeouts[taskId] = setTimeout(() => {
        self.registration.showNotification('Momentum ToDo Alarm', {
          body: `Time for your task: ${title}`,
          icon: '/logo.png',
          data: { taskId: taskId },
          vibrate: [200, 100, 200],
          actions: [
            { action: 'stop-alarm', title: 'Stop Alarm' }
          ]
        });
        delete alarmTimeouts[taskId]; // Clear timeout after it fires
      }, delay);
    } else if (delay <= 0 && now.toDateString() === targetDate.toDateString() && Math.abs(delay) < 60000) { // Grace period of 60 seconds
      self.registration.showNotification('Momentum ToDo Alarm', {
          body: `Task just due: ${title}`,
          icon: '/logo.png',
          data: { taskId: taskId },
          vibrate: [200, 100, 200],
          actions: [
            { action: 'stop-alarm', title: 'Stop Alarm' }
          ]
        });
    } else {
      console.log(`Service Worker: Skipping alarm for task ${taskId} (date in past or too far in future).`);
    }
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'stop-alarm') {
    // No specific action needed in the service worker for 'stop-alarm' as the sound is played in the app.
    // The user just wants to dismiss the notification.
    return;
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});