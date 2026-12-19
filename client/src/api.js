// Talks to the back end
export function createApi(baseUrl) {
    async function request(path, options) {
        const response = await fetch(baseUrl + path, options);

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error);
        }

        if (response.status === 204) {
            return;
        }

        return response.json();
    }

    return {
        getBread: () => request("/api/bread"),

        addBread: (data) =>
            request("/api/bread", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            }),

        removeBread: (id) =>
            request("/api/bread/" + id, {
                method: "DELETE",
            }),
    };
}