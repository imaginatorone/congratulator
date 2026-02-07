import { useEffect, useMemo, useRef, useState } from 'react'
import { api, type Person, type PersonRequest } from '../api'

const empty: PersonRequest = { fullName: '', birthDate: '', email: '', phone: '' }

function onlyDigits(s: string) {
    return s.replace(/\D/g, '').slice(0, 8) // ddMMyyyy
}

function maskDDMMYYYY(raw: string) {
    const d = onlyDigits(raw)
    const dd = d.slice(0, 2)
    const mm = d.slice(2, 4)
    const yy = d.slice(4, 8)
    let out = dd
    if (mm) out += '.' + mm
    if (yy) out += '.' + yy
    return out
}

function isoToMasked(iso: string | undefined) {
    if (!iso) return ''
    const [y, m, d] = iso.split('-')
    if (!y || !m || !d) return ''
    return `${d}.${m}.${y}`
}

function maskedToIso(masked: string) {
    const d = onlyDigits(masked)
    if (d.length !== 8) return null
    const dd = Number(d.slice(0, 2))
    const mm = Number(d.slice(2, 4))
    const yyyy = Number(d.slice(4, 8))

    if (yyyy < 1900 || yyyy > 2100) return null
    if (mm < 1 || mm > 12) return null
    if (dd < 1 || dd > 31) return null

    const dt = new Date(yyyy, mm - 1, dd)
    if (dt.getFullYear() !== yyyy || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) return null

    const mmStr = String(mm).padStart(2, '0')
    const ddStr = String(dd).padStart(2, '0')
    return `${yyyy}-${mmStr}-${ddStr}`
}

const fmt = (iso: string | undefined) => (iso ? iso.split('-').reverse().join('.') : '')

export default function People() {
    const [list, setList] = useState<Person[]>([])
    const [form, setForm] = useState<PersonRequest>(empty)
    const [birthText, setBirthText] = useState('') // dd.mm.yyyy
    const [editingId, setEditingId] = useState<number | null>(null)

    const [photoMenuId, setPhotoMenuId] = useState<number | null>(null)

    const [err, setErr] = useState('')
    const [q, setQ] = useState('')

    const dateRef = useRef<HTMLInputElement>(null)

    const filtered = useMemo(() => {
        const s = q.trim().toLowerCase()
        if (!s) return list
        return list.filter(p => p.fullName.toLowerCase().includes(s))
    }, [list, q])

    const reload = () => api.all().then(setList)

    useEffect(() => {
        reload().catch(e => setErr(String(e.message || e)))
    }, [])

    // close photo menu on outside click / ESC
    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            const el = e.target as HTMLElement
            if (!el.closest('.menuWrap')) setPhotoMenuId(null)
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setPhotoMenuId(null)
        }
        document.addEventListener('mousedown', onDown)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', onDown)
            document.removeEventListener('keydown', onKey)
        }
    }, [])

    const resetForm = () => {
        setForm(empty)
        setBirthText('')
        setEditingId(null)
    }

    const startEdit = (p: Person) => {
        setErr('')
        setEditingId(p.id)
        setForm({
            fullName: p.fullName,
            birthDate: p.birthDate, // ISO
            email: p.email ?? '',
            phone: p.phone ?? '',
        })
        setBirthText(isoToMasked(p.birthDate))
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const submit = async () => {
        setErr('')

        const fullName = (form.fullName ?? '').trim()
        if (!fullName) return setErr('Введите имя')
        if (!form.birthDate) return setErr('Введите дату рождения')

        try {
            if (editingId == null) await api.create({ ...form, fullName })
            else await api.update(editingId, { ...form, fullName })

            resetForm()
            await reload()
        } catch (e: any) {
            setErr(e?.message || String(e))
        }
    }

    const del = async (id: number) => {
        if (!confirm('Удалить запись?')) return
        setErr('')
        try {
            await api.remove(id)
            if (editingId === id) resetForm()
            await reload()
        } catch (e: any) {
            setErr(e?.message || String(e))
        }
    }

    const upload = async (id: number, file: File) => {
        setErr('')
        try {
            await api.uploadPhoto(id, file)
            setPhotoMenuId(null)
            await reload()
        } catch (e: any) {
            setErr(e?.message || String(e))
        }
    }

    const removePhoto = async (id: number) => {
        if (!confirm('Удалить фото?')) return
        setErr('')
        try {
            await api.deletePhoto(id)
            setPhotoMenuId(null)
            await reload()
        } catch (e: any) {
            setErr(e?.message || String(e))
        }
    }

    const onBirthTextChange = (v: string) => {
        const masked = maskDDMMYYYY(v)
        setBirthText(masked)

        const iso = maskedToIso(masked)
        if (iso) setForm(prev => ({ ...prev, birthDate: iso }))
        // пока невалидно — не трогаем birthDate
    }

    const openPicker = () => {
        const el = dateRef.current
        if (!el) return
        // @ts-ignore
        if (typeof el.showPicker === 'function') el.showPicker()
        else el.click()
    }

    return (
        <div className="row" style={{ alignItems: 'flex-start' }}>
            <div className="card" style={{ flex: 1 }}>
                <div className="row headerRow">
                    <h2 style={{ margin: 0 }}>Все дни рождения</h2>

                    <div className="row">
                        <input
                            className="input"
                            placeholder="поиск по имени…"
                            value={q}
                            onChange={e => setQ(e.target.value)}
                        />
                        <button className="btn btn-sm" onClick={() => reload()}>Обновить</button>
                    </div>
                </div>

                {err && <p className="err">{err}</p>}

                <table className="table">
                    <thead>
                    <tr>
                        <th style={{ width: 56 }}></th>
                        <th>Имя</th>
                        <th style={{ width: 110 }}>ДР</th>
                        <th style={{ width: 120 }}>След. ДР</th>
                        <th style={{ width: 70 }}>Дней</th>
                        <th style={{ width: 260 }}></th>
                    </tr>
                    </thead>

                    <tbody>
                    {filtered.map(p => (
                        <tr key={p.id}>
                            <td>
                                {p.photoUrl
                                    ? <img className="avatar" src={p.photoUrl} alt="" />
                                    : <div className="avatarPlaceholder">—</div>}
                            </td>

                            <td>
                                <div className="nameCell">
                                    <div className="nameText">{p.fullName}</div>
                                    {p.today && <span className="badge">сегодня</span>}
                                </div>
                            </td>

                            <td>{fmt(p.birthDate)}</td>
                            <td>{fmt(p.nextBirthday)}</td>
                            <td>{p.daysUntil}</td>

                            <td className="actions">
                                <button className="btn btn-sm" onClick={() => startEdit(p)}>Редактировать</button>

                                {/* Фото */}
                                {!p.photoUrl ? (
                                    <label className="btn btn-sm">
                                        Добавить фото
                                        <input
                                            type="file"
                                            accept="image/*"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                                const f = e.target.files?.[0]
                                                if (f) upload(p.id, f)
                                            }}
                                        />
                                    </label>
                                ) : (
                                    <div className="menuWrap">
                                        <button
                                            className="btn btn-sm"
                                            type="button"
                                            aria-haspopup="menu"
                                            aria-expanded={photoMenuId === p.id}
                                            aria-controls={`photo-menu-${p.id}`}
                                            onClick={() => setPhotoMenuId(photoMenuId === p.id ? null : p.id)}
                                        >
                                            Фото ▾
                                        </button>

                                        {photoMenuId === p.id && (
                                            <div className="menu" id={`photo-menu-${p.id}`} role="menu">
                                                <label className="menuItem" role="menuitem">
                                                    Обновить фото
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        style={{ display: 'none' }}
                                                        onChange={(e) => {
                                                            const f = e.target.files?.[0]
                                                            if (f) upload(p.id, f)
                                                        }}
                                                    />
                                                </label>

                                                <button
                                                    className="menuItem danger"
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => removePhoto(p.id)}
                                                >
                                                    Удалить фото
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <button className="btn btn-sm danger" onClick={() => del(p.id)}>Удалить</button>
                            </td>
                        </tr>
                    ))}

                    {!filtered.length && (
                        <tr><td colSpan={6} style={{ opacity: 0.7 }}>Пока пусто</td></tr>
                    )}
                    </tbody>
                </table>
            </div>

            <div className="card" style={{ width: 380 }}>
                <h3 style={{ marginTop: 0 }}>{editingId == null ? 'Добавить' : 'Редактировать'}</h3>

                <div className="row" style={{ marginTop: 10 }}>
                    <input
                        className="input"
                        placeholder="ФИО"
                        value={form.fullName}
                        onChange={e => setForm({ ...form, fullName: e.target.value })}
                        style={{ width: '100%' }}
                    />

                    {/* дата: ручной ввод + календарь */}
                    <div className="row" style={{ width: '100%' }}>
                        <input
                            className="input"
                            placeholder="ДД.ММ.ГГГГ"
                            inputMode="numeric"
                            value={birthText}
                            onChange={e => onBirthTextChange(e.target.value)}
                            style={{ flex: 1 }}
                        />
                        <button className="btn btn-sm" type="button" onClick={openPicker} title="Выбрать дату">📅</button>

                        <input
                            ref={dateRef}
                            type="date"
                            value={form.birthDate || ''}
                            onChange={e => {
                                const iso = e.target.value
                                setForm(prev => ({ ...prev, birthDate: iso }))
                                setBirthText(isoToMasked(iso))
                            }}
                            style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 0, height: 0 }}
                            tabIndex={-1}
                        />
                    </div>

                    <input
                        className="input"
                        placeholder="email"
                        value={form.email ?? ''}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                        style={{ width: '100%' }}
                    />

                    <input
                        className="input"
                        placeholder="телефон"
                        value={form.phone ?? ''}
                        onChange={e => setForm({ ...form, phone: e.target.value })}
                        style={{ width: '100%' }}
                    />

                    <button className="btn" onClick={submit} style={{ width: '100%' }}>
                        {editingId == null ? 'Создать' : 'Сохранить'}
                    </button>

                    {editingId != null && (
                        <button className="btn btn-sm" onClick={resetForm} style={{ width: '100%' }}>
                            Отмена
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}