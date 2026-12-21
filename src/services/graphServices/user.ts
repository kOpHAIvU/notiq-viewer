import { GET_CURRENT_USER } from '~/graphql/queries/user';
import { Profile } from '~/interfaces/user.interface';
import { client } from '~/services/apollo/client';

type GetCurrentUserResponse = {
  getCurrentUser: Profile;
};

/** Null when the server doesn't recognise the token. Rejects only when the server can't be reached. */
export async function getCurrentUser(): Promise<Profile | null> {
  const res = await client.query<GetCurrentUserResponse>({
    query: GET_CURRENT_USER,
  });

  return res.data?.getCurrentUser ?? null;
}
