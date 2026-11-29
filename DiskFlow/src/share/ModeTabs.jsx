import { NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'

// Tab pindah antara tampilan grafik dan animasi disk untuk satu algoritma
export default function ModeTabs({ base }) {
  return (
    <div className="mode-tabs">
      <NavLink to={base} end><Icon name="chart" /> Grafik</NavLink>
      <NavLink to={`${base}/disk`}><Icon name="disk" /> Animasi Disk</NavLink>
    </div>
  )
}
