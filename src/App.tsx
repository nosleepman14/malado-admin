import { AppRouter } from '@/app/AppRouter';
import { Providers } from '@/app/Providers';

export default function App() {
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
}
