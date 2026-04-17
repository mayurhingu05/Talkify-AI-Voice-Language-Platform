import mongoose, { Document } from 'mongoose';
export interface IUserProgress extends Document {
    userId: mongoose.Types.ObjectId;
    lessonId: mongoose.Types.ObjectId;
    completed: boolean;
    progress: number;
    score: number;
    timeSpent: number;
    attempts: number;
    lastAttemptAt: Date;
    completedAt: Date | null;
}
declare const _default: mongoose.Model<IUserProgress, {}, {}, {}, mongoose.Document<unknown, {}, IUserProgress, {}, {}> & IUserProgress & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=UserProgress.d.ts.map