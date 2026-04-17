import mongoose, { Document } from 'mongoose';
export interface ILesson extends Document {
    title: string;
    description: string;
    language: string;
    level: 'beginner' | 'intermediate' | 'advanced';
    category: 'reading' | 'writing' | 'listening' | 'speaking';
    duration: number;
    xpReward: number;
    content: {
        type: string;
        data: any;
    }[];
    order: number;
    isActive: boolean;
}
declare const _default: mongoose.Model<ILesson, {}, {}, {}, mongoose.Document<unknown, {}, ILesson, {}, {}> & ILesson & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Lesson.d.ts.map