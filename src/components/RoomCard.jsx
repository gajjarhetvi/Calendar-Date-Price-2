import { Link } from 'react-router-dom';

export default function RoomCard({
    room,
}) {
    return (
        <div>
            <h3>{room.room_name}</h3>
            <p>₹{room.price}</p>
            <p> Available Date: {room.available_date} </p>

            <Link to={`/rooms/${room.id}`}>
                View Details
            </Link>
        </div>
    );
}