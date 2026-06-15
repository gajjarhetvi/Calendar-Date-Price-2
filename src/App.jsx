import { Link, Route, Routes, useNavigate  } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';

import { logout } from './features/auth/authSlice';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import RoomDetails from './pages/RoomDetails';
import AdminDashboard from './pages/AdminDashboard';

function App() {

  const navigate = useNavigate();
    const dispatch = useDispatch();

    const currentUser = useSelector(
        (state) => state.auth.currentUser
    );

    const handleLogout = () => {
        dispatch(logout());
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <>
            <nav className="bg-sky-700 shadow-lg">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center justify-between h-16">
                        <h1 className="text-white text-2xl font-bold">
                            Hotel Booking
                        </h1>

                        <div className="flex gap-6 items-center">
                            <Link
                                to="/"
                                className="text-white font-medium hover:text-sky-200"
                            >
                                Home
                            </Link>

                            {!currentUser ? (
                                <>
                                    <Link
                                        to="/login"
                                        className="text-white font-medium hover:text-sky-200"
                                    >
                                        Login
                                    </Link>

                                    <Link
                                        to="/register"
                                        className="text-white font-medium hover:text-sky-200"
                                    >
                                        Register
                                    </Link>
                                </>
                            ) : (
                                <>
                                    {currentUser.role === 'admin' && (
                                        <Link
                                            to="/admin"
                                            className="text-white font-medium hover:text-sky-200"
                                        >
                                            Admin Dashboard
                                        </Link>
                                    )}

                                    <button
                                        onClick={handleLogout}
                                        className="bg-red-500 px-4 py-2 rounded-lg text-white hover:bg-red-600"
                                    >
                                        Logout
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/rooms/:id" element={<RoomDetails />} />
                <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
        </>
    );
}

export default App;