export default function RoomForm({
    formData,
    handleChange,
    handleSubmit,
    editing,
}) {
    return (
        <form onSubmit={handleSubmit}>
            <input type="text" name="room_name" placeholder="Room Name" value={formData.room_name} onChange={handleChange} />
            <input type="text" name="room_type" placeholder="Room Type" value={formData.room_type} onChange={handleChange} />
            <input type="number" name="capacity" placeholder="Capacity" value={formData.capacity} onChange={handleChange} />
            <input type="number" name="price"  placeholder="Price"
                value={formData.price}
                onChange={handleChange}
            />

            <input
                type="date"
                name="available_date"
                value={
                    formData.available_date
                }
                onChange={handleChange}
            />

            <input
                type="text"
                name="image"
                placeholder="Image URL"
                value={formData.image}
                onChange={handleChange}
            />

            <textarea
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleChange}
            />

            <button type="submit">
                {editing
                    ? 'Update Room'
                    : 'Add Room'}
            </button>
        </form>
    );
}