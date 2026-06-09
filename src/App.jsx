import './css/App.css'  // Remove "App from" - just import the CSS file
import { BrowserRouter } from 'react-router-dom';
import Approutes from './app/Approutes'  // Also fixed the path

function App() {
  return (
    <BrowserRouter>
      <Approutes />
    </BrowserRouter>
  )
}

export default App