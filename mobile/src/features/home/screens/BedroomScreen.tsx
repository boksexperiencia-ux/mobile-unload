/**
 * BedroomScreen.tsx
 *
 * Migrated from: src/pages/Bedroom.tsx
 * Feature: home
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

interface Feature {
  id: string;
  name: string;
  path: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export default function Bedroom() {
  const navigate = useNavigate();
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);

  const features: Feature[] = [
    {
      id: 'shopping-list',
      name: 'Shopping List',
      path: '/shopping-list',
      x: 100,
      y: 250,
      width: 280,
      height: 250
    },
    {
      id: 'chores',
      name: 'Chores',
      path: '/chores',
      x: 420,
      y: 200,
      width: 280,
      height: 300
    },
    {
      id: 'profile',
      name: 'Profile',
      path: '/profile',
      x: 570,
      y: 100,
      width: 200,
      height: 250
    }
  ];

  const handleFeatureClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    const y = ((e.clientY - rect.top) / rect.height) * 600;

    for (const feature of features) {
      if (
        x >= feature.x &&
        x <= feature.x + feature.width &&
        y >= feature.y &&
        y <= feature.y + feature.height
      ) {
        navigate(feature.path);
        return;
      }
    }
  };

  return (
    <div>
      <div>
        <Button
          variant="outline"
          size="sm"
          onPress={() => router.push('/home')}
        >
          <Icon as={Ionicons} name="arrow-back" size="md" />
          Back to Home
        </Button>

        <div>
          <h1>Bedroom</Heading>
          <Text>Click on any area to explore</Text>
        </Box>

        <div
          style={{
            aspectRatio: '4 / 3',
            backgroundImage: `url('https://cdn.builder.io/api/v1/image/assets%2F455260b96b2b4f4dbc443637f3d8a588%2F56dc557a376f487784dfcdb79be1e4c8?format=webp&width=800')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
          onPress={handleFeatureClick}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 800;
            const y = ((e.clientY - rect.top) / rect.height) * 600;

            let hovered = null;
            for (const feature of features) {
              if (
                x >= feature.x &&
                x <= feature.x + feature.width &&
                y >= feature.y &&
                y <= feature.y + feature.height
              ) {
                hovered = feature.id;
                break;
              }
            }
            setHoveredFeature(hovered);
          }}
          onMouseLeave={() => setHoveredFeature(null)}
        >
          {features.map((feature) => (
            <div
              key={feature.id}
              style={{
                left: `${(feature.x / 800) * 100}%`,
                top: `${(feature.y / 600) * 100}%`,
                width: `${(feature.width / 800) * 100}%`,
                height: `${(feature.height / 600) * 100}%`
              }}
            >
              {hoveredFeature === feature.id && (
                <div>
                  <div>{feature.name}</Box>
                  <div>Click to explore</Box>
                </Box>
              )}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
