import Sidebar from '../components/Sidebar/Sidebar'
import './DashboardLayout.css'

export default function DashboardLayout({ children }) {

    return (
        <div className="dashboard-layout">
            <Sidebar />
            <div className='main-content'>
                <main>{children}</main>
            </div>
        </div>
    )
}