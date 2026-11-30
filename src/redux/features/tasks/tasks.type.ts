
export type TTaskStatus = "pending" | "in-progress" | "done";

export interface initialState {
    title: string;
    status: string;
    description?: string;
    priority: string;
    category: string;
    
}; 

export type TInitialState = initialState[];

