import { RouterProvider } from 'react-router';
import { Agentation } from 'agentation';
import { router } from './routes';
import { AuthProvider } from './context/AuthContext';
import { CacheProvider } from './context/CacheContext';

export default function App() {
  return (
    <AuthProvider>
      <CacheProvider>
        <RouterProvider router={router} />
        {import.meta.env.DEV ? <Agentation /> : null}
      </CacheProvider>
    </AuthProvider>
  );
}
