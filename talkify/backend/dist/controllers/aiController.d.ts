import { Request, Response } from 'express';
export declare const chatWithTutor: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getChatHistory: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const textToSpeech: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const translate: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const speechToText: (req: Request, res: Response) => Promise<void>;
export declare const getLanguages: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=aiController.d.ts.map