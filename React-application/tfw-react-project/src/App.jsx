import { Routes, Route } from 'react-router'
import DashboardLayout from './Layouts/DashboardLayout';
import ImageUpload from './components/imageUpload'
import Overview from './components/Overview'
import './App.css'

function App() {
  return (
    <>
      <div id='dashboard-container'>
        <DashboardLayout>
          <Routes>
            <Route path='/' element={<Overview />} />
            <Route path='/upload' element={<ImageUpload />} />
          </Routes>
        </DashboardLayout>
      </div>
    </>
  )
}

export default App;