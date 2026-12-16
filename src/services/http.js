export async function fetchJson(
    url,
    {
        signal,
        retries = 2,
        delay = 800
    } = {}
) {
    for (let attempt = 0; ; attempt++) {
        try {
            const response = await fetch(url, { signal });

            if (!response.ok) {
                if (response.status >= 500 && attempt < retries) {
                    await new Promise(
                        r => setTimeout(r, delay * 2 ** attempt)
                    );

                    continue;
                }

                const error = new Error(
                    `Request failed (${response.status})`
                );

                error.status = response.status;

                throw error;
            }

            return await response.json();

        } catch (error) {
            if (error.name === 'AbortError' || error.status) {
                throw error;
            }

            if (attempt >= retries) {
                throw error;
            }

            await new Promise(
                r => setTimeout(r, delay * 2 ** attempt)
            );
        }
    }
}