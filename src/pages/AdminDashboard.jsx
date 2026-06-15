import { useSelector, useDispatch } from 'react-redux';
import { selectRooms } from '../features/rooms/roomSelectors';
import { addRooms, deleteRooms, setRooms } from '../features/rooms/roomsSlice';
import { useState, useEffect } from 'react';

import { Button } from '@progress/kendo-react-buttons';
import { DropDownList } from '@progress/kendo-react-dropdowns';
import { DatePicker } from '@progress/kendo-react-dateinputs';

import axios from 'axios';

export default function AdminDashboard() {
    const dispatch = useDispatch();
    const rooms = useSelector(selectRooms);
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ room_name: '', room_type: '', capacity: '', price: '', available_date: '' });


    // Pricing calendar state
    const [selectedRoom, setSelectedRoom] = useState('');
    const [monthPrices, setMonthPrices] = useState({});
    const [calYear, setCalYear] = useState(new Date().getFullYear());
    const [calMonth, setCalMonth] = useState(new Date().getMonth());
    const [selectedDates, setSelectedDates] = useState([]);
    const [priceInput, setPriceInput] = useState('');
    const [saveMsg, setSaveMsg] = useState('');
    const [selectionMode, setSelectionMode] = useState('single'); // single | multi

    const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const WEEKDAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

    const HOLIDAYS = [
        '2025-01-26','2025-03-14','2025-04-14','2025-08-15','2025-10-02','2025-10-20','2025-10-23','2025-11-05','2025-12-25',
        '2026-01-26','2026-03-03','2026-04-02','2026-08-15','2026-10-02','2026-10-08','2026-10-19','2026-11-14','2026-12-25'
    ];

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/rooms');
                dispatch(setRooms(res.data));
            } catch (err) { console.log(err); }
        };
        fetchRooms();
    }, [dispatch]);

    // Fetch all prices for selected room + current month
    useEffect(() => {
        if (!selectedRoom) return;
        fetchMonthPrices();
    }, [selectedRoom, calMonth, calYear]);

    const fetchMonthPrices = async () => {
        const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
        const results = await Promise.all(
            Array.from({ length: daysInMonth }, (_, i) => {
                const d = String(i + 1).padStart(2, '0');
                const m = String(calMonth + 1).padStart(2, '0');
                const dateStr = `${calYear}-${m}-${d}`;
                return axios.get(`http://localhost:5000/api/room-price?room_id=${selectedRoom}&date=${dateStr}`)
                    .then(res => ({ date: dateStr, price: res.data.price }))
                    .catch(() => ({ date: dateStr, price: null }));
            })
        );
        const map = {};
        results.forEach(({ date, price }) => { if (price) map[date] = price; });
        setMonthPrices(map);
    };

    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const firstDay = new Date(calYear, calMonth, 1).getDay();

    const toDateStr = (day) => `${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const isWeekend = (dateStr) => { const d = new Date(dateStr).getDay(); return d === 0 || d === 6; };
    const isHoliday = (dateStr) => HOLIDAYS.includes(dateStr);

    const handleDayClick = (dateStr) => {
        if (!selectedRoom) { alert('Please select a room first'); return; }
        if (selectionMode === 'single') {
            setSelectedDates([dateStr]);
        } else {
            setSelectedDates(prev =>
                prev.includes(dateStr) ? prev.filter(d => d !== dateStr) : [...prev, dateStr]
            );
        }
    };

    const selectAllWeekends = () => {
        if (!selectedRoom) { alert('Select a room first'); return; }
        setSelectionMode('multi');
        const weekends = Array.from({ length: daysInMonth }, (_, i) => toDateStr(i + 1)).filter(isWeekend);
        setSelectedDates(weekends);
    };

    const selectAllHolidays = () => {
        if (!selectedRoom) { alert('Select a room first'); return; }
        setSelectionMode('multi');
        const holidays = Array.from({ length: daysInMonth }, (_, i) => toDateStr(i + 1)).filter(isHoliday);
        if (holidays.length === 0) { alert('No holidays this month'); return; }
        setSelectedDates(holidays);
    };

    const handleSavePrice = async () => {
        if (!selectedRoom || !priceInput || selectedDates.length === 0) {
            alert('Select room, dates, and enter a price'); return;
        }
        try {
            await Promise.all(
                selectedDates.map(date =>
                    axios.post('http://localhost:5000/api/room-price', {
                        room_id: Number(selectedRoom), date, price: Number(priceInput)
                    })
                )
            );
            setSaveMsg(`✅ ₹${priceInput} saved for ${selectedDates.length} date(s)`);
            setSelectedDates([]);
            setPriceInput('');
            fetchMonthPrices();
            setTimeout(() => setSaveMsg(''), 3000);
        } catch (err) { alert('Error saving price'); }
    };

    const handleDelete = (id) => { dispatch(deleteRooms(id)); };

    const handleAddRoom = async () => {
        try {
            const res = await axios.post('http://localhost:5000/api/rooms', form);
            dispatch(addRooms(res.data));
            setShowForm(false);
        } catch (err) { console.log(err); }
    };

    const handleEdit = (room) => {
        setForm({ room_name: room.room_name, room_type: room.room_type, capacity: room.capacity, price: room.price, available_date: room.available_date });
        setEditId(room.id); setIsEdit(true); setShowForm(true);
    };

    const handleUpdateRoom = async () => {
        try {
            const res = await axios.put(`http://localhost:5000/api/rooms/${editId}`, form);
            dispatch(setRooms(rooms.map(r => r.id === editId ? res.data : r)));
            setShowForm(false); setIsEdit(false); setEditId(null);
        } catch (err) { console.log(err); }
    };

    return (
        <div className="min-h-screen bg-sky-50 p-6">
            <div className="max-w-7xl mx-auto">

                {/* HEADER */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                    <h1 className="text-4xl font-bold text-sky-700">Admin Dashboard</h1>
                    <p className="mt-2 text-gray-600">Total Rooms: <span className="font-bold text-sky-700">{rooms.length}</span></p>
                </div>

                {/* ===================== PRICING CALENDAR ===================== */}
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                    <h2 className="text-2xl font-bold text-sky-700 mb-4">
                        Pricing Calendar
                    </h2>

                    <div className="mb-5">
                        <label className="font-semibold block mb-2">
                            Select Room
                        </label>

                        <DropDownList
                            data={rooms}
                            textField="room_name"
                            dataItemKey="id"
                            value={rooms.find(
                                r => r.id === Number(selectedRoom)
                            )}
                            onChange={(e) => {
                                setSelectedRoom(e.value?.id || '');
                                setSelectedDates([]);
                            }}
                        />
                    </div>
                    

                    <div className="flex items-center justify-between mb-4">
                        <Button
                            onClick={() => {
                                if (calMonth === 0) {
                                    setCalMonth(11);
                                    setCalYear(y => y - 1);
                                } else {
                                    setCalMonth(m => m - 1);
                                }
                            }}
                        >
                            ‹
                        </Button>
                        
                        <h3 className="text-xl font-bold">
                            {MONTHS[calMonth]} {calYear}
                        </h3>
                        
                        <Button
                            onClick={() => {
                                if (calMonth === 11) {
                                    setCalMonth(0);
                                    setCalYear(y => y + 1);
                                } else {
                                    setCalMonth(m => m + 1);
                                }
                            }}
                        >
                            ›
                        </Button>
                    </div>
                        
                    <div className="flex flex-wrap gap-2 mb-4">
                        <Button
                            onClick={() => {
                                setSelectionMode('single');
                                setSelectedDates([]);
                            }}
                        >
                            Single Date
                        </Button>
                        
                        <Button
                            onClick={() => {
                                setSelectionMode('multi');
                                setSelectedDates([]);
                            }}
                        >
                            Multi Select
                        </Button>
                        
                        <Button onClick={selectAllWeekends}>
                            All Weekends
                        </Button>
                        
                        <Button onClick={selectAllHolidays}>
                            All Holidays
                        </Button>
                    </div>

                    {selectedDates.length > 0 && (
                        <div className="mt-5 bg-sky-50 border border-sky-200 rounded-xl p-5">
                            <p className="font-semibold text-sky-800 mb-3">
                                Selected Date: {selectedDates[0]}
                            </p>
                    
                            <div className="flex gap-3 flex-wrap items-center">
                                <div className="flex items-center border rounded-lg overflow-hidden bg-white">
                                    <span className="px-3 text-gray-400 font-semibold text-lg">
                                        ₹
                                    </span>
                    
                                    <input
                                        type="number"
                                        placeholder="4500"
                                        className="py-3 pr-3 outline-none w-36 text-lg"
                                        value={priceInput}
                                        onChange={(e) =>
                                            setPriceInput(e.target.value)
                                        }
                                    />
                                </div>
                                    
                                <Button
                                    onClick={handleSavePrice}
                                    className="bg-green-600 text-white px-6 py-3 rounded-lg"
                                >
                                    Save Price
                                </Button>
                            </div>
                        </div>
                    )}
                        
                    <div className="grid grid-cols-7 gap-1 mb-1">
                        {WEEKDAYS.map(day => (
                            <div
                                key={day}
                                className="text-center font-semibold bg-sky-100 p-2 rounded"
                            >
                                {day}
                            </div>
                        ))}
                    </div>
                    
                    <div className="grid grid-cols-7 gap-1">
                        {Array(firstDay)
                            .fill(null)
                            .map((_, i) => (
                                <div key={i}></div>
                            ))}

                        {Array.from({ length: daysInMonth }, (_, i) => {
                            const day = i + 1;
                            const dateStr = toDateStr(day);
                        
                            const isSelected =
                                selectedDates.includes(dateStr);
                        
                            return (
                                <div
                                    key={dateStr}
                                    onClick={() => handleDayClick(dateStr)}
                                    className={` h-20 rounded-lg border cursor-pointer flex flex-col items-center justify-center
                                        ${
                                            isSelected
                                                ? 'bg-sky-600 text-white'
                                                : monthPrices[dateStr]
                                                    ? ' border-sky-300'
                                                    : 'bg-white'
                                        }
                                    `}
                                >
                                    <span className="font-bold text-lg">
                                        {day}
                                    </span>
                                    
                                    {monthPrices[dateStr] && (
                                        <span
                                            className={`text-xs font-semibold ${
                                                isSelected
                                                    ? 'text-white'
                                                    : 'text-green-700'
                                            }`}
                                        >
                                            ₹{monthPrices[dateStr]}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    
                    <div className="flex gap-4 mb-4">
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-green-100 border"></div>
                            <span>Price Set</span>
                        </div>                  

                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-sky-600"></div>
                            <span>Selected</span>
                        </div>
                    </div>


                    {saveMsg && (
                        <div className="mt-4 bg-green-100 text-green-800 px-5 py-3 rounded-xl">
                            {saveMsg}
                        </div>
                    )}
                </div>
                {/* ===================== ROOMS TABLE ===================== */}
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-sky-600 text-white">
                                <tr>
                                    <th className="p-4 text-left">ID</th>
                                    <th className="p-4 text-left">Room Name</th>
                                    <th className="p-4 text-left">Type</th>
                                    <th className="p-4 text-left">Capacity</th>
                                    <th className="p-4 text-left">Default Price</th>
                                    <th className="p-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rooms.map((room) => (
                                    <tr key={room.id} className="border-b hover:bg-sky-50">
                                        <td className="p-4">{room.id}</td>
                                        <td className="p-4 font-medium">{room.room_name}</td>
                                        <td className="p-4">{room.room_type}</td>
                                        <td className="p-4">{room.capacity}</td>
                                        <td className="p-4 text-green-600 font-bold">₹{room.price}</td>
                                        <td className="p-4 text-center space-x-2">
                                            <button className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600" onClick={() => handleEdit(room)}>Edit</button>
                                            <button onClick={() => handleDelete(room.id)} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="flex justify-between items-center p-6">
                            <h2 className="text-xl font-semibold text-gray-700">Manage Rooms</h2>
                            <button className="bg-sky-600 text-white px-5 py-2 rounded-lg hover:bg-sky-700" onClick={() => setShowForm(true)}>
                                + Add Room
                            </button>
                        </div>

                        {showForm && (
                            <div className="bg-white p-6 rounded-xl shadow mb-6 mx-4">
                                <h2 className="text-xl font-bold mb-4">{isEdit ? 'Edit Room' : 'Add New Room'}</h2>
                                <div className="grid grid-cols-2 gap-4">
                                    <input placeholder="Room Name" value={form.room_name} onChange={(e) => setForm({...form, room_name: e.target.value})} className="border p-2 rounded" />
                                    <input placeholder="Room Type" value={form.room_type} onChange={(e) => setForm({...form, room_type: e.target.value})} className="border p-2 rounded" />
                                    <input placeholder="Capacity" value={form.capacity} onChange={(e) => setForm({...form, capacity: e.target.value})} className="border p-2 rounded" />
                                    <input placeholder="Default Price" type="number" value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} className="border p-2 rounded" />
                                    <input type="date" value={form.available_date} onChange={(e) => setForm({...form, available_date: e.target.value})} className="border p-2 rounded" />
                                </div>
                                <div className="mt-4 flex gap-3">
                                    <Button className="bg-green-600 text-white px-4 py-2 rounded" onClick={() => isEdit ? handleUpdateRoom() : handleAddRoom()}>
                                        {isEdit ? 'Update' : 'Save'}
                                    </Button>
                                    <Button className="bg-gray-500 text-white px-4 py-2 rounded" onClick={() => setShowForm(false)}>Cancel</Button>
                                </div>
                            </div>
                        )}

                        {rooms.length === 0 && <div className="text-center p-8 text-gray-500">No Rooms Found</div>}
                    </div>
                </div>
            </div>
        </div>



    );
}
