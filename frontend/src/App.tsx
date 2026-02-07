import { Link, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import People from './pages/People'

export default function App() {
    return (
        <div className="container">
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
                <div className="row">
                    <b>Поздравлятор</b>
                </div>
                <div className="row">
                    <Link className="btn" to="/">Ближайшие</Link>
                    <Link className="btn" to="/people">Все</Link>
                </div>
            </div>

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/people" element={<People />} />
            </Routes>
        </div>
    )
}