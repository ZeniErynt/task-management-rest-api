import { JWTPayload, SignJWT, jwtVerify } from "jose";

export class TokenUtil {

     private static getSecretKey(): Uint8Array {
          return new TextEncoder().encode(process.env.TOKEN_SECRET_KEY!);
     }

     public static async sign(payload: JWTPayload, expiresIn: string): Promise<string> {
          // jose butuh satuan waktu, jadi angka polos (misal "3600") dianggap detik
          const expirationTime: string = /^\d+$/.test(expiresIn) ? `${expiresIn}s` : expiresIn;

          return new SignJWT(payload)
               .setProtectedHeader({ alg: "HS256" })
               .setIssuedAt()
               .setExpirationTime(expirationTime)
               .sign(TokenUtil.getSecretKey());
     }

     public static async verify(token: string): Promise<JWTPayload> {
          const { payload } = await jwtVerify(token, TokenUtil.getSecretKey());
          return payload;
     }

}
