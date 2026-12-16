const CACHE = 'spendsmart-shell-v1';

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE).then(c =>
            c.addAll([
                '/',
                '/index.html',
                '/favicon.svg'
            ])
        )
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        self.clients.claim()
    );
});

self.addEventListener('fetch', event => {
    const r = event.request;

    if (
        r.method !== 'GET' ||
        new URL(r.url).origin !== location.origin
    ) {
        return;
    }

    if (r.mode === 'navigate') {
        event.respondWith(
            fetch(r).catch(() =>
                caches.match('/index.html')
            )
        );

        return;
    }

    event.respondWith(
        caches.match(r).then(cached => {
            const fresh = fetch(r)
                .then(res => {
                    if (res.ok) {
                        caches.open(CACHE).then(c =>
                            c.put(r, res.clone())
                        );
                    }

                    return res;
                })
                .catch(() => cached);

            return cached || fresh;
        })
    );
});