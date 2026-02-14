import { cookies } from 'next/headers';
import { verifyAccessToken, TokenPayload } from './jwt';

export async function getAuthCustomer(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;
  if (!token) return null;
  return verifyAccessToken(token);
}
