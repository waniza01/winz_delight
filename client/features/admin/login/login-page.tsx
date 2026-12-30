import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { stretchPassword } from '@shared/password-stretch';
import { requiredText } from '@shared/schemas/common';
import { Button } from '@client/components/button';
import { TextField } from '@client/components/field';
import { api, request } from '@client/lib/api';
import { queryClient } from '@client/lib/queries';

const credentials = z.object({
  username: requiredText('User name', 60),
  password: z.string().min(1, 'Password is needed'),
});

type Credentials = z.output<typeof credentials>;

const signIn = async ({ username, password }: Credentials) => {
  const { salt } = await request(api.auth.salt.$post({ json: { username } }));
  const proof = await stretchPassword(password, salt);
  await request(api.auth.login.$post({ json: { username, proof } }));
  queryClient.clear();
};

export const LoginPage = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, setError, formState } = useForm<Credentials>({
    resolver: zodResolver(credentials),
  });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(async (values) => {
    try {
      await signIn(values);
      await navigate('/admin/products');
    } catch (error) {
      setError('password', { message: (error as Error).message });
    }
  });

  return (
    <main className="grid min-h-dvh place-items-center px-6 py-10">
      <title>Admin | Winz Delight</title>
      <form onSubmit={submit} noValidate className="flex w-full max-w-[400px] flex-col gap-4.5">
        <div>
          <h1 className="display-title text-[46px] leading-tight">Winz Delight</h1>
          <p className="mt-1.5 text-muted">Sign in to add products and change offers.</p>
        </div>
        <TextField
          label="User name"
          autoComplete="username"
          autoCapitalize="none"
          error={errors.username?.message}
          {...register('username')}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" disabled={isSubmitting} className="mt-1.5">
          {isSubmitting ? 'Signing in' : 'Sign in'}
        </Button>
      </form>
    </main>
  );
};
