import { Request, Response } from 'express';
export declare const getVoiceServiceStatus: (_req: Request, res: Response) => void;
export declare const getVoices: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const uploadVoice: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteVoice: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const cloneVoice: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const generateSpeech: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=voiceController.d.ts.map