import Analytics from './pages/Analytics';
import CitizenReports from './pages/CitizenReports';
import Dashboard from './pages/Dashboard';
import Hotspots from './pages/Hotspots';
import Login from './pages/Login';
import Preparedness from './pages/Preparedness';
import ReportWaterLogging from './pages/ReportWaterLogging';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Analytics": Analytics,
    "CitizenReports": CitizenReports,
    "Dashboard": Dashboard,
    "Hotspots": Hotspots,
    "Login": Login,
    "Preparedness": Preparedness,
    "ReportWaterLogging": ReportWaterLogging,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};