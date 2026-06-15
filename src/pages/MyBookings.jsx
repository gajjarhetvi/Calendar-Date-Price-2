import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

export default function MyBookings() {
    const currentUser = useSelector((state) => state.auth.currentUser);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            if (!currentUser) return;
            try {
                const res = await axios.get(
                    `http://localhost:5000/api/bookings?user_id=${currentUser.id}`
                );
                setBookings(res.data);
            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, [currentUser]);

    if (!currentUser) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-xl text-gray-600">Please login to see your bookings.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-sky-50 py-10 px-4">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-sky-700 mb-6">My Bookings</h1>

                {loading ? (
                    <p className="text-gray-500">Loading...</p>
                ) : bookings.length === 0 ? (
                    <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500">
                        No bookings yet.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {bookings.map((b) => (
                            <div key={b.id} className="bg-white rounded-xl shadow p-5 flex justify-between items-center">
                                <div>
                                    <h2 className="text-xl font-bold text-sky-700">{b.room_name}</h2>
                                    <p className="text-gray-500">{b.room_type}</p>
                                    <p className="text-gray-600 mt-1">
                                        Date: <strong>{b.booking_date?.split('T')[0]}</strong>
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-green-600">₹{b.price}</p>
                                    <span className="bg-green-100 text-green-700 text-sm px-3 py-1 rounded-full">
                                        Confirmed
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
