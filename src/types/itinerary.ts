export interface Activity {
    activityId?: number;
    tripId: number;
    name: string;
    description: string;
    time: string;
    location: string;
    estimatedCost: number;
    createdDate?: string;
}

export interface CreateActivityDto {
    tripId: number;
    name: string;
    description: string;
    time: string;
    location: string;
    estimatedCost: number;
}

export interface UpdateActivityDto extends CreateActivityDto {
    activityId: number;
}