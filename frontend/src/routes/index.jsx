import { createBrowserRouter } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import ProtectedRoute from '../components/ProtectedRoute'
import { HomePage } from '../pages/HomePage'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'
import { SecurePage } from '../pages/SecurePage'
import { ServiceIntakePage } from '../pages/ServiceIntakePage'
import { VehicleListPage } from '../pages/VehicleListPage'

export const appRouter = createBrowserRouter([
    {
        path: '/',
        element: <MainLayout />,
        children: [
            {
                index: true,
                element: <HomePage />,
            },
            {
                path: 'login',
                element: <LoginPage />,
            },
            {
                path: 'register',
                element: <RegisterPage />,
            },
            {
                element: <ProtectedRoute />,
                children: [
                    {
                        path: 'secure',
                        element: <SecurePage />,
                    },
                    {
                        path: 'intake',
                        element: <ServiceIntakePage />,
                    },
                    {
                        path: 'vehicles',
                        element: <VehicleListPage />,
                    },
                ],
            },
        ],
    },
])
