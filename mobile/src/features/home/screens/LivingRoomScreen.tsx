/**
 * LivingRoomScreen.tsx
 *
 * Migrated from: src/pages/LivingRoom.tsx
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

export default function LivingRoom() {
  const navigate = useNavigate();
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);

  const features: Feature[] = [
    {
      id: 'goals',
      name: 'Family Goals',
      path: '/goals',
      x: 200,
      y: 250,
      width: 300,
      height: 200
    },
    {
      id: 'achievements',
      name: 'Achievements',
      path: '/achievements',
      x: 550,
      y: 200,
      width: 250,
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
          <h1>Living Room</Heading>
          <Text>Click on any area to explore</Text>
        </Box>

        <div
          style={{
            aspectRatio: '4 / 3',
            backgroundImage: `url('https://cdn.builder.io/api/v1/image/assets%2F455260b96b2b4f4dbc443637f3d8a588%2F94b7bd6a68024dcd885305cd841fb2bb?format=webp&width=800')`,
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
