export class AccessTokenResponseDto {
  /**
   * JWT access token. Send it in `Authorization: Bearer <token>` header
   * @example "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   */
  accessToken: string;
}
