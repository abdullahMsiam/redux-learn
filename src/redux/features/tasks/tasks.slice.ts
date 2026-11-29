import { createSlice } from "@reduxjs/toolkit";


interface initialState {
    name: string;
    description: string;
    priority: string;
    status: string;
}; 

const initialState: initialState = {
    name: '',
    description: '',
    priority: 'MEDIUM',
    status: 'PENDING',
};

const taskSlice = createSlice({
    name: 'task',
    initialState,
    reducers: {}, 
}); 


export default taskSlice.reducer; 