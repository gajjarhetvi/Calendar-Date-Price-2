import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectRooms } from '../features/rooms/roomSelectors';
import axios from 'axios';

export default function RoomDetails() {
    const { id } = useParams();
    const rooms = useSelector(selectRooms);

    const room = rooms.find(
        (room) => room.id === Number(id)
    );

    const currentUser = useSelector(
        (state) => state.auth.currentUser
    );

    const [selectedDate, setSelectedDate] = useState('');
    const [price, setPrice] = useState(room?.price || 0);

    useEffect(() => {
        const fetchPrice = async () => {
            if (!selectedDate || !room) return;

            try {
                const res = await axios.get(
                    `http://localhost:5000/api/room-price?room_id=${room.id}&date=${selectedDate}`
                );

                if (res.data?.price) {
                    setPrice(res.data.price);
                } else {
                    setPrice(room.price);
                }

            } catch (err) {
                console.log(err);
            }
        };

        fetchPrice();
    }, [selectedDate, room]);

    const handleBooking = async () => {
        if (!currentUser) {
            alert("Please login first");
            return;
        }
    
        if (!selectedDate) {
            alert("Please select a date");
            return;
        }
    
        try {
            await axios.post('http://localhost:5000/api/bookings', {
                user_id: currentUser.id,
                room_id: room.id,
                booking_date: selectedDate,
                price: price
            });
        
            alert('Room Booked Successfully');
        
        } catch (error) {
            console.error(error);
        }
    };
    if (!room) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <h2 className="text-3xl font-bold text-red-600">
                    Room Not Found
                </h2>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-sky-50 py-10 px-4">
            <div className="max-w-2xl mx-auto bg-white shadow-xl rounded-2xl p-8">

                <h1 className="text-4xl font-bold text-sky-700 mb-6">
                    {room.room_name}
                </h1>

                <div className="space-y-4 text-gray-700">

                    <p>
                        <b>Room Type:</b> {room.room_type}
                    </p>

                    <p>
                        <b>Capacity:</b> {room.capacity}
                    </p>

                    <p>
                        <b>Price:</b>{' '}
                        <span className="text-green-600 font-bold text-xl">
                            ₹{price}
                        </span>
                    </p>

                    <p>
                        <b>Available Date:</b> {room.available_date}
                    </p>
                </div>

                {/* DATE SELECT */}
                <div className="mt-6">
                    <label className="font-semibold">
                        Select Date
                    </label>

                    <input
                        type="date"
                        className="border p-2 rounded w-full mt-2"
                        value={selectedDate}
                        onChange={(e) =>
                            setSelectedDate(e.target.value)
                        }
                    />
                </div>

                {/* BOOK BUTTON */}
                <button
                    onClick={handleBooking}
                    className="mt-6 bg-green-600 text-white px-5 py-2 rounded-lg"
                >
                    Book Room
                </button>

            </div>
        </div>
    );
}