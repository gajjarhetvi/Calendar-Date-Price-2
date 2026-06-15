import RoomCard from './RoomCard';

export default function RoomList({
    rooms,
}) {
    return (
        <div>
            {rooms.map((room) => (
                <RoomCard key={room.id} room={room} />
            ))}
        </div>
    );
}