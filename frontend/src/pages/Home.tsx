import { useEffect, useState } from 'react'
import { api, type Person } from '../api'

export default function Home() {
    const [days, setDays] = useState(14)
    const [items, setItems] = useState<Person[]>([])
    const [err, setErr] = useState<string>('')

    useEffect(() => {
        setErr('')
        api.upcoming(days).then(setItems).catch(e => setErr(String(e.message || e)))
    }, [days])

    return (
        <div className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
                <h2 style={{ margin: 0 }}>Сегодня и ближайшие</h2>
                <div className="row">
                    <span>Дней:</span>
                    <input className="input" type="number" min={0} max={365} value={days}
                           onChange={(e) => setDays(Number(e.target.value || 14))} />
                </div>
            </div>

            {err && <p className="err">{err}</p>}

            <table className="table" style={{ marginTop: 10 }}>
                <thead>
                <tr>
                    <th></th>
                    <th>Имя</th>
                    <th>ДР</th>
                    <th>След. ДР</th>
                    <th>Через</th>
                </tr>
                </thead>
                <tbody>
                {items.map(p => (
                    <tr key={p.id}>
                        <td>
                            {p.photoUrl ? <img className="avatar" src={p.photoUrl} alt="" /> : <div className="badge">no photo</div>}
                        </td>
                        <td>{p.fullName} {p.today && <span className="badge">сегодня</span>}</td>
                        <td>{p.birthDate}</td>
                        <td>{p.nextBirthday}</td>
                        <td>{p.daysUntil} д.</td>
                    </tr>
                ))}
                {!items.length && (
                    <tr><td colSpan={5} style={{ opacity: 0.7 }}>Пока пусто</td></tr>
                )}
                </tbody>
            </table>
        </div>
    )
}