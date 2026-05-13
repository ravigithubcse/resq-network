import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ResQMap from './features/map/ResQMap';
import LoginForm from './features/auth/LoginForm';
import ResourceForm from './features/resources/ResourceForm';
function App() { return (<Layout><Routes><Route path="/" element={<ResQMap />} /><Route path="/login" element={<LoginForm />} /><Route path="/resources/new" element={<ResourceForm />} /></Routes></Layout>); }
export default App;
