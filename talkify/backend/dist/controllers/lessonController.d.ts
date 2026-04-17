import { Request, Response } from 'express';
export declare const getLessons: (req: Request, res: Response) => Promise<void>;
export declare const getLesson: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const startLesson: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const completeLesson: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateProgress: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getUserStats: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const seedLessons: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=lessonController.d.ts.map