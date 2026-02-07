export type Person = {
    id: number
    fullName: string
    birthDate: string
    email?: string | null
    phone?: string | null
    photoUrl?: string | null
    nextBirthday: string
    daysUntil: number
    today: boolean
}

export type PersonRequest = {
    fullName: string
    birthDate: string
    email?: string
    phone?: string
}

async function http<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, init)
    if (!res.ok) {
        let msg = `${res.status} ${res.statusText}`
        try {
            const j = await res.json()
            msg = j?.message || msg
        } catch {}
        throw new Error(msg)
    }
    return res.json()
}

export const api = {
    all: () => http<Person[]>('/api/people'),
    upcoming: (days = 14) => http<Person[]>(`/api/people/upcoming?days=${days}`),
    create: (body: PersonRequest) =>
        http<Person>('/api/people', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        }),
    update: (id: number, body: PersonRequest) =>
        http<Person>(`/api/people/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        }),
    remove: (id: number) =>
        fetch(`/api/people/${id}`, { method: 'DELETE' }).then(r => {
            if (!r.ok) throw new Error(`${r.status} ${r.statusText}`)
        }),

    uploadPhoto: async (id: number, file: File) => {
        const fd = new FormData()
        fd.append('file', file)
        const res = await fetch(`/api/people/${id}/photo`, { method: 'POST', body: fd })
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
        return res.json() as Promise<Person>
    },

    deletePhoto: (id: number) => http<Person>(`/api/people/${id}/photo`, { method: 'DELETE' }),
}