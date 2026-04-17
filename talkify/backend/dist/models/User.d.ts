import mongoose, { Document } from 'mongoose';
export interface IUser extends Document {
    email: string;
    name: string;
    password?: string;
    avatar?: string;
    nativeLanguage: string;
    learningLanguages: string[];
    streak: number;
    totalXP: number;
    level: number;
    lastPracticeDate: Date | null;
    isVerified: boolean;
    voices: any[];
    progress: any[];
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}
declare const _default: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=User.d.ts.map