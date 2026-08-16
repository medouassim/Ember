import { Types } from "mongoose";

export interface IAcademy {
    name: string;
    slug: string;
    ownerId: Types.ObjectId;
    pathName: string;
    plan: "free" | "premium";
    createdAt: Date;
    updatedAt: Date;
}