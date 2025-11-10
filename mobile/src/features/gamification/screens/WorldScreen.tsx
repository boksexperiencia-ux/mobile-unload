/**
 * WorldScreen.tsx
 *
 * Migrated from: src/pages/World.tsx
 * Feature: gamification
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, VStack, HStack, Heading, Text, Button, Input, Icon, FormControl } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface Building {
  id: string;
  name: string;
  description: string;
  path: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export default function World() {
  const navigate = useNavigate();
  const [hoveredBuilding, setHoveredBuilding] = useState<string | null>(null);
  const [showLabels, setShowLabels] = useState(false);

  const buildings: Building[] = [
    {
      id: 'home',
      name: 'My Home',
      description: 'Enter your home',
      path: '/home',
      x: 350,
      y: 220,
      width: 280,
      height: 280
    }
  ];

  const handleBuildingClick = (building: Building) => {
    navigate(building.path);
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 800;
    const y = ((e.clientY - rect.top) / rect.height) * 600;

    for (const building of buildings) {
      if (
        x >= building.x &&
        x <= building.x + building.width &&
        y >= building.y &&
        y <= building.y + building.height
      ) {
        handleBuildingClick(building);
        return;
      }
    }
  };

  return (
    <div>
      <div>
        <div>
          <h1>Welcome to Your World</Heading>
          <Text>Click on any building to explore</Text>
          <Button
            variant={showLabels ? 'default' : 'outline'}
            onPress={() => setShowLabels(!showLabels)}
          >
            {showLabels ? <Icon as={Ionicons} name="location" size="md" /> : <MapPinOff />}
            {showLabels ? 'Hide Labels' : 'Show Labels'}
          </Button>
        </Box>

        <div
          style={{
            aspectRatio: '4 / 3',
            backgroundImage: `url('https://cdn.builder.io/api/v1/image/assets%2F455260b96b2b4f4dbc443637f3d8a588%2F5931540c3b47474ca5652d60785daa78?format=webp&width=800')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
          onPress={handleImageClick}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 800;
            const y = ((e.clientY - rect.top) / rect.height) * 600;

            let hovered = null;
            for (const building of buildings) {
              if (
                x >= building.x &&
                x <= building.x + building.width &&
                y >= building.y &&
                y <= building.y + building.height
              ) {
                hovered = building.id;
                break;
              }
            }
            setHoveredBuilding(hovered);
          }}
          onMouseLeave={() => setHoveredBuilding(null)}
        >
          {/* Building buttons */}
          {buildings.map((building) => (
            <div
              key={building.id}
              style={{
                left: `${(building.x / 800) * 100}%`,
                top: `${(building.y / 600) * 100}%`,
                width: `${(building.width / 800) * 100}%`,
                height: `${(building.height / 600) * 100}%`
              }}
            >
              {(showLabels || hoveredBuilding === building.id) && (
                <div className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity ${
                  showLabels ? 'opacity-100' : 'opacity-0 hover:opacity-100'
                }`}>
                  <div>
                    <div>{building.name}</Box>
                    <div>{building.description}</Box>
                  </Box>
                </Box>
              )}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
