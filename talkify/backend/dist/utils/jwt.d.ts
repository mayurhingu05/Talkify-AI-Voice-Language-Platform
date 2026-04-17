export interface TokenPayload {
    userId: string;
    email: string;
}
export declare const generateToken: (payload: TokenPayload) => string;
export declare const verifyToken: (token: string) => TokenPayload;
export declare const generateRefreshToken: (payload: TokenPayload) => string;
//# sourceMappingURL=jwt.d.ts.map