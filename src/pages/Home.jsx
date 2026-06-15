import { useEffect, useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { setRooms } from '../features/rooms/roomsSlice';
import { selectRooms } from '../features/rooms/roomSelectors';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

export default function Home() {
    const dispatch = useDispatch();
    const rooms = useSelector(selectRooms);
    const [selectedDate, setSelectedDate] = useState(null);
    const [showCalendar, setShowCalendar] = useState(false);

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/rooms');
                dispatch(setRooms(res.data));
            } catch (error) {
                console.error(error);
            }
        };
        fetchRooms();
    }, [dispatch]);

    const formatDate = (date) => date.toISOString().split('T')[0];

    const filteredRooms = selectedDate
        ? rooms.filter((room) => room.available_date?.slice(0, 10) === formatDate(selectedDate))
        : rooms;

    return (
        <div className="min-h-screen bg-sky-50 p-6">
            <div className="max-w-7xl mx-auto">

                <h1 className="text-4xl font-bold text-center text-sky-700 mb-8">
                    Hotel Room Booking
                </h1>

                {/* DATE FILTER WITH CALENDAR */}
                <div className="bg-white p-6 rounded-2xl shadow-md mb-8">
                    <label className="block text-lg font-semibold mb-3">
                        Filter by Date
                    </label>

                    <div className="flex gap-3 items-center flex-wrap">
                        <button
                            onClick={() => setShowCalendar(!showCalendar)}
                            className="bg-sky-600 text-white px-5 py-2 rounded-lg hover:bg-sky-700"
                        >
                            {selectedDate ? `Selected: ${formatDate(selectedDate)}` : 'Pick a Date'}
                        </button>

                        {selectedDate && (
                            <button
                                onClick={() => { setSelectedDate(null); setShowCalendar(false); }}
                                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
                            >
                                Clear Filter
                            </button>
                        )}
                    </div>

                    {showCalendar && (
                        <div className="mt-4 max-w-sm">
                            <Calendar
                                onChange={(date) => {
                                    setSelectedDate(date);
                                    setShowCalendar(false);
                                }}
                                value={selectedDate}
                            />
                        </div>
                    )}
                </div>

                {/* ROOM CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredRooms.map((room) => (
                        <div
                            key={room.id}
                            className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition"
                        >
                            <h2 className="text-2xl font-bold text-sky-700 mb-3">
                                {room.room_name}
                            </h2>

                            <p><strong>Type:</strong> {room.room_type}</p>
                            <p><strong>Capacity:</strong> {room.capacity} persons</p>
                            <p><strong>Available:</strong> {room.available_date?.slice(0,10)}</p>

                            <p className="text-green-600 font-bold text-xl mt-2">
                                ₹{room.price} <span className="text-sm text-gray-400 font-normal">/ night</span>
                            </p>

                            <Link
                                to={`/rooms/${room.id}`}
                                className="mt-4 inline-block bg-sky-600 text-white px-5 py-2 rounded-lg hover:bg-sky-700"
                            >
                                View Details & Book →
                            </Link>
                        </div>
                    ))}
                </div>

                {filteredRooms.length === 0 && (
                    <div className="text-center mt-10 bg-white rounded-2xl p-10 shadow">
                        <p className="text-gray-500 text-lg">
                            {selectedDate
                                ? `No rooms available for ${formatDate(selectedDate)}.`
                                : 'No rooms found. Ask admin to add rooms.'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
