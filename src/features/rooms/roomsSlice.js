import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  rooms: [],
};
const roomsSlice = createSlice({
    name: 'rooms',
    initialState,
    reducers: {
        setRooms(state, action) {
            state.rooms = action.payload;
        },

        addRooms(state, action) {
            state.rooms.push(action.payload);
        },

        deleteRooms(state, action) {
            state.rooms = state.rooms.filter(
                room => room.id !== action.payload
            );
        },
    },
});

export const { setRooms, addRooms, deleteRooms } = roomsSlice.actions;

export default roomsSlice.reducer;