/**
 * AuthGoogleCalendarCallbackScreen.tsx
 *
 * Migrated from: src/pages/AuthGoogleCalendarCallback.tsx
 * Feature: sync
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, VStack, HStack, Heading, Text, Button, Input, Icon } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

export default function AuthGoogleCalendarCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get('code');
    const error = params.get('error');

    if (error) {
      setStatus('error');
      setTimeout(() => router.push('/settings'), 2000);
      return;
    }

    if (!code) {
      setStatus('error');
      setTimeout(() => router.push('/settings'), 2000);
      return;
    }

    const doExchange = async () => {
      try {
        const redirectUri = `${window.location.origin}/auth/google-calendar/callback`;
        const auth = await exchangeAuthorizationCode(code, redirectUri);
        if (auth) {
          setStatus('success');
          setTimeout(() => router.push('/settings'), 1200);
        } else {
          setStatus('error');
          setTimeout(() => router.push('/settings'), 2000);
        }
      } catch (err) {
        console.error('Auth exchange error:', err);
        setStatus('error');
        setTimeout(() => router.push('/settings'), 2000);
      }
    };

    doExchange();
  }, [location.search, navigate]);

  return (
    <div style={{ padding: 24 }}>
      <Toaster />
      {status === 'loading' && <Text>Conectando con Google Calendar...</Text>}
      {status === 'success' && <Text>Conexión exitosa. Redirigiendo...</Text>}
      {status === 'error' && <Text>Error al conectar con Google Calendar. Redirigiendo a ajustes...</Text>}
    </Box>
  );
}
