/**
 * ComponentShowcaseScreen.tsx
 *
 * Migrated from: src/pages/ComponentShowcase.tsx
 * Feature: debug
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

/**
 * Component Showcase / Design Library
 * 
 * This page displays all Family Mode components with examples, variants, and usage.
 * Perfect for designers and developers to explore the component library before
 * integrating them into actual pages.
 */

import React, { useState, useEffect } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Box, VStack, HStack, Heading, Text, Button, Input, Icon, FormControl } from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

interface ComponentShowcaseItemProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  code?: string;
  showCode?: boolean;
}

// Component showcase item wrapper
function ComponentShowcaseItem({
  title,
  description,
  children,
  code,
  showCode: initialShowCode = false,
}: ComponentShowcaseItemProps) {
  const [showCodeBlock, setShowCodeBlock] = useState(initialShowCode);
  const { isFamily } = useTheme();

  const themeColors = {
    cardBg: isFamily ? '#FFFFFF' : '#FFFFFF',
    cardBorder: isFamily ? '#E9EDF5' : '#E5E7EB',
    textPrimary: isFamily ? '#0F172A' : '#1A1A1A',
    textSecondary: isFamily ? '#475569' : '#6B7280',
    contentBg: isFamily ? '#FBFCFF' : '#F5F6FA',
  };

  return (
    <div
      style={{
        backgroundColor: themeColors.cardBg,
        border: `1px solid ${themeColors.cardBorder}`,
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '24px',
      }}
    >
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 4px 0', color: themeColors.textPrimary }}>{title}</Heading>
        {description && (
          <p style={{ margin: 0, color: themeColors.textSecondary, fontSize: '0.875rem' }}>
            {description}
          </Text>
        )}
      </Box>

      <div
        style={{
          padding: '20px',
          backgroundColor: themeColors.contentBg,
          borderRadius: '8px',
          marginBottom: '16px',
          border: `1px solid ${themeColors.cardBorder}`,
        }}
      >
        {children}
      </Box>

      {code && (
        <>
          <button
            onPress={() => setShowCodeBlock(!showCodeBlock)}
            style={{
              background: 'none',
              border: 'none',
              color: isFamily ? '#8B5CF6' : '#4A6CF7',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: 600,
              padding: 0,
              marginBottom: '12px',
            }}
          >
            {showCodeBlock ? '▼ Hide Code' : '▶ Show Code'}
          </button>

          {showCodeBlock && (
            <pre
              style={{
                backgroundColor: '#1A1A1A',
                color: '#E0E0E0',
                padding: '16px',
                borderRadius: '8px',
                overflow: 'auto',
                fontSize: '0.75rem',
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              <code>{code}</code>
            </pre>
          )}
        </>
      )}
    </Box>
  );
}

interface ColorSwatchProps {
  name: string;
  hex: string;
  cssVar: string;
}

// Color swatch component
function ColorSwatch({ name, hex, cssVar }: ColorSwatchProps) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <div
        style={{
          width: '100%',
          height: '80px',
          backgroundColor: hex,
          borderRadius: '8px',
          marginBottom: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      />
      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0F172A' }}>
        {name}
      </Box>
      <div style={{ fontSize: '0.75rem', color: '#94A3B8', fontFamily: 'monospace' }}>
        {hex}
      </Box>
      <div style={{ fontSize: '0.75rem', color: '#94A3B8', fontFamily: 'monospace' }}>
        {cssVar}
      </Box>
    </Box>
  );
}

export default function ComponentShowcase() {
  const { isFamily, mode } = useTheme();

  // Theme-specific colors
  const themeColors = {
    background: isFamily ? '#FBFCFF' : '#F5F6FA',
    headerBg: isFamily ? '#FFFFFF' : '#FFFFFF',
    headerBorder: isFamily ? '#E9EDF5' : '#E5E7EB',
    titleGradient: isFamily
      ? 'linear-gradient(135deg, #8B5CF6 0%, #FF6AD5 45%, #22D3EE 100%)'
      : 'linear-gradient(135deg, #4A6CF7 0%, #7C4DFF 100%)',
    titleColor: isFamily ? 'transparent' : '#1A1A1A',
    textPrimary: isFamily ? '#0F172A' : '#1A1A1A',
    textSecondary: isFamily ? '#475569' : '#6B7280',
    textMuted: isFamily ? '#94A3B8' : '#9CA3AF',
    cardBg: isFamily ? '#FFFFFF' : '#FFFFFF',
    cardBorder: isFamily ? '#E9EDF5' : '#E5E7EB',
  };

  return (
    <div style={{ backgroundColor: themeColors.background, minHeight: '100vh', paddingBottom: '40px' }}>
      {/* Header */}
      <div
        style={{
          backgroundColor: themeColors.headerBg,
          borderBottom: `1px solid ${themeColors.headerBorder}`,
          padding: '32px 20px',
          marginBottom: '40px',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1
            style={{
              margin: 0,
              fontSize: '2.5rem',
              fontWeight: 700,
              background: themeColors.titleGradient,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: themeColors.titleColor,
              backgroundClip: 'text',
              color: themeColors.titleColor,
            }}
          >
            🎨 {isFamily ? 'Family' : 'Corporate'} Mode Component Library
          </Heading>
          <p style={{ margin: '12px 0 0 0', color: themeColors.textSecondary }}>
            Complete design system showcase with interactive examples and code samples
          </Text>
          <p style={{ margin: '8px 0 0 0', color: themeColors.textMuted, fontSize: '0.875rem' }}>
            Current Theme: <strong>{mode.toUpperCase()}</strong>
          </Text>
        </Box>
      </Box>

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        {/* ============================================================ */}
        {/* 1. COLORS SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              1️⃣ Color Palette
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              {isFamily ? 'Magical colors designed to be vibrant and accessible' : 'Professional colors for clean, corporate design'}
            </Text>
          </Box>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '20px',
            }}
          >
            {isFamily ? (
              <>
                <ColorSwatch name="Magical Purple" hex="#8B5CF6" cssVar="--magical-purple" />
                <ColorSwatch name="Magical Pink" hex="#FF6AD5" cssVar="--magical-pink" />
                <ColorSwatch name="Magical Blue" hex="#22D3EE" cssVar="--magical-blue" />
                <ColorSwatch name="Magical Green" hex="#34D399" cssVar="--magical-green" />
                <ColorSwatch name="Magical Yellow" hex="#FACC15" cssVar="--magical-yellow" />
                <ColorSwatch name="Magical Orange" hex="#FB923C" cssVar="--magical-orange" />
                <ColorSwatch name="Background" hex="#FBFCFF" cssVar="--color-background" />
                <ColorSwatch name="Card" hex="#FFFFFF" cssVar="--color-card" />
                <ColorSwatch name="Text Primary" hex="#0F172A" cssVar="--color-foreground" />
                <ColorSwatch name="Border" hex="#E9EDF5" cssVar="--color-border" />
              </>
            ) : (
              <>
                <ColorSwatch name="Primary Blue" hex="#4A6CF7" cssVar="--color-primary" />
                <ColorSwatch name="Secondary" hex="#A8C1FF" cssVar="--color-secondary" />
                <ColorSwatch name="Success Green" hex="#8CD867" cssVar="--color-success" />
                <ColorSwatch name="Warning Yellow" hex="#FFC857" cssVar="--color-warning" />
                <ColorSwatch name="Error Orange" hex="#F79D65" cssVar="--color-error" />
                <ColorSwatch name="Info Purple" hex="#7C4DFF" cssVar="--color-info" />
                <ColorSwatch name="Background" hex="#F5F6FA" cssVar="--color-background" />
                <ColorSwatch name="Card" hex="#FFFFFF" cssVar="--color-card" />
                <ColorSwatch name="Text Primary" hex="#1A1A1A" cssVar="--color-foreground" />
                <ColorSwatch name="Border" hex="#E5E7EB" cssVar="--color-border" />
              </>
            )}
          </Box>
        </section>

        {/* ============================================================ */}
        {/* 2. BUTTONS SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              2️⃣ Buttons
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              Interactive buttons in different styles and sizes
            </Text>
          </Box>

          <ComponentShowcaseItem
            title="Gradient CTA (Primary)"
            description="Main call-to-action button with gradient background"
            code={`<FamilyButton type="gradient" onPress={handleClick}>
  ✨ Gradient Button
</FamilyButton>`}
          >
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <FamilyButton type="gradient" size="sm">
                Small
              </FamilyButton>
              <FamilyButton type="gradient" size="md">
                Medium (Default)
              </FamilyButton>
              <FamilyButton type="gradient" size="lg">
                Large
              </FamilyButton>
              <FamilyButton type="gradient" disabled>
                Disabled
              </FamilyButton>
            </Box>
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Primary Button"
            description="Standard primary button with solid color"
            code={`<FamilyButton type="primary">
  Primary Button
</FamilyButton>`}
          >
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <FamilyButton type="primary" size="sm">
                Small
              </FamilyButton>
              <FamilyButton type="primary" size="md">
                Medium
              </FamilyButton>
              <FamilyButton type="primary" size="lg">
                Large
              </FamilyButton>
            </Box>
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Secondary & Outline Buttons"
            description="Alternative button styles"
            code={`<FamilyButton type="secondary">Secondary</FamilyButton>
<FamilyButton type="outline">Outline</FamilyButton>`}
          >
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <FamilyButton type="secondary">Secondary</FamilyButton>
              <FamilyButton type="outline">Outline</FamilyButton>
            </Box>
          </ComponentShowcaseItem>
        </section>

        {/* ============================================================ */}
        {/* 3. CHIPS/TAGS SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              3️⃣ Chips / Tags
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              Colorful badges and tags in 6 magical color variants
            </Text>
          </Box>

          <ComponentShowcaseItem
            title="All Color Variants"
            description="Use for categories, difficulty levels, or status indicators"
            code={`<FamilyChip color="purple">Purple</FamilyChip>
<FamilyChip color="pink">Pink</FamilyChip>
<FamilyChip color="blue">Blue</FamilyChip>
<FamilyChip color="green">Green</FamilyChip>
<FamilyChip color="yellow">Yellow</FamilyChip>
<FamilyChip color="orange">Orange</FamilyChip>`}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <FamilyChip color="purple">Purple</FamilyChip>
              <FamilyChip color="pink">Pink</FamilyChip>
              <FamilyChip color="blue">Blue</FamilyChip>
              <FamilyChip color="green">Green</FamilyChip>
              <FamilyChip color="yellow">Yellow</FamilyChip>
              <FamilyChip color="orange">Orange</FamilyChip>
            </Box>
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Chip Usage Example"
            description="Combined usage with other components"
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <FamilyChip color="purple">Difficulty: Hard</FamilyChip>
              <FamilyChip color="green">Status: Done</FamilyChip>
              <FamilyChip color="orange">+50 Points</FamilyChip>
            </Box>
          </ComponentShowcaseItem>
        </section>

        {/* ============================================================ */}
        {/* 4. PROGRESS BARS SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              4️⃣ Progress Bars
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              Magical progress bars with gradient and glow effects
            </Text>
          </Box>

          <ComponentShowcaseItem
            title="Progress Bar - Various Percentages"
            code={`<FamilyProgress value={25} label="25% Complete" />
<FamilyProgress value={50} label="50% Complete" />
<FamilyProgress value={75} label="75% Complete" />
<FamilyProgress value={100} label="100% Complete" />`}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <FamilyProgress value={25} label="25% Complete" />
              <FamilyProgress value={50} label="50% Complete" />
              <FamilyProgress value={75} label="75% Complete" />
              <FamilyProgress value={100} label="100% Complete" />
            </Box>
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Progress Bar Without Label"
            code={`<FamilyProgress value={65} showPercent={false} />`}
          >
            <FamilyProgress value={65} showPercent={false} />
          </ComponentShowcaseItem>
        </section>

        {/* ============================================================ */}
        {/* 5. METRIC CARDS SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              5️⃣ Metric Cards
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              Dashboard metrics with values and change indicators
            </Text>
          </Box>

          <ComponentShowcaseItem
            title="Metric Variants"
            code={`<FamilyMetric 
  label="Points" 
  value="1,250"
  change="↑ 12% this week"
  changeType="positive"
/>`}
          >
            <FamilyGrid columns={4}>
              <FamilyMetric
                label="Total Points"
                value="1,250"
                change="↑ 12% this week"
                changeType="positive"
                animated
              />
              <FamilyMetric
                label="Tasks Done"
                value="42"
                change="↑ 5 today"
                changeType="positive"
                animated
              />
              <FamilyMetric
                label="Streak"
                value="7 days"
                change="Keep going!"
                changeType="neutral"
                animated
              />
              <FamilyMetric
                label="Level"
                value="5"
                change="↑ 1 new"
                changeType="positive"
                animated
              />
            </FamilyGrid>
          </ComponentShowcaseItem>
        </section>

        {/* ============================================================ */}
        {/* 6. CARDS SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              6️⃣ Cards
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              Container cards with soft shadows and hover effects
            </Text>
          </Box>

          <ComponentShowcaseItem
            title="Basic Card"
            code={`<FamilyCard title="My Card">
  This is a family card with soft shadow
</FamilyCard>`}
          >
            <FamilyCard title="Basic Card">
              This is a basic family card with soft shadow and hover effects.
            </FamilyCard>
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Animated Card"
            code={`<FamilyCard title="Animated Card" animated>
  This card has floating animation
</FamilyCard>`}
          >
            <FamilyCard title="Animated Card" animated>
              This card has a subtle floating animation that makes it feel alive.
            </FamilyCard>
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Card Grid"
            code={`<FamilyGrid columns={3}>
  <FamilyCard>Card 1</FamilyCard>
  <FamilyCard>Card 2</FamilyCard>
  <FamilyCard>Card 3</FamilyCard>
</FamilyGrid>`}
          >
            <FamilyGrid columns={3}>
              <FamilyCard>
                <h4 style={{ margin: 0 }}>Card 1</Heading>
                <p style={{ margin: '8px 0 0 0', color: themeColors.textSecondary }}>
                  Content here
                </Text>
              </FamilyCard>
              <FamilyCard>
                <h4 style={{ margin: 0 }}>Card 2</Heading>
                <p style={{ margin: '8px 0 0 0', color: themeColors.textSecondary }}>
                  Content here
                </Text>
              </FamilyCard>
              <FamilyCard>
                <h4 style={{ margin: 0 }}>Card 3</Heading>
                <p style={{ margin: '8px 0 0 0', color: themeColors.textSecondary }}>
                  Content here
                </Text>
              </FamilyCard>
            </FamilyGrid>
          </ComponentShowcaseItem>
        </section>

        {/* ============================================================ */}
        {/* 7. ANIMATIONS SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              7️⃣ Animations & Effects
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              Magical microinteractions and animations
            </Text>
          </Box>

          <ComponentShowcaseItem
            title="Float Animation"
            description="Element floats up and down smoothly"
            code={`<AnimatedContainer animation="float">
  <Box>Floating Element</Box>
</AnimatedContainer>`}
          >
            <AnimatedContainer animation="float">
              <div
                style={{
                  padding: '16px',
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #FF6AD5 100%)',
                  color: 'white',
                  borderRadius: '8px',
                  textAlign: 'center',
                  fontWeight: 600,
                }}
              >
                ✨ This element is floating
              </Box>
            </AnimatedContainer>
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Gradient Shift Animation"
            description="Background gradient animates continuously"
            code={`<AnimatedContainer animation="gradient-shift">
  <div style={{ padding: '40px' }}>
    Gradient Shifting
  </Box>
</AnimatedContainer>`}
          >
            <AnimatedContainer
              animation="gradient-shift"
            >
              <div
                style={{
                  padding: '40px',
                  textAlign: 'center',
                  color: 'white',
                  fontWeight: 600,
                  background:
                    'linear-gradient(135deg, #8B5CF6 0%, #FF6AD5 45%, #22D3EE 100%)',
                }}
              >
                Gradient Shifting Background
              </Box>
            </AnimatedContainer>
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Glow Effect"
            description="Element glows on hover"
            code={`<AnimatedContainer animation="glow">
  <Box>Glowing Element</Box>
</AnimatedContainer>`}
          >
            <div
              style={{
                padding: '16px',
                backgroundColor: themeColors.cardBg,
                border: isFamily ? '2px solid #8B5CF6' : '2px solid #4A6CF7',
                borderRadius: '8px',
                textAlign: 'center',
                fontWeight: 600,
                cursor: 'pointer',
                color: themeColors.textPrimary,
              }}
            >
              ✨ Hover me to see glow effect
            </Box>
          </ComponentShowcaseItem>
        </section>

        {/* ============================================================ */}
        {/* 8. COMPLEX COMPONENTS SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              8️⃣ Complex Components
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              Pre-built composite components for common layouts
            </Text>
          </Box>

          <ComponentShowcaseItem
            title="Stats Grid"
            description="Dashboard statistics with metrics"
          >
            <FamilyStats
              title="�� Sample Stats"
              stats={[
                {
                  id: '1',
                  label: 'Active Users',
                  value: '2,547',
                  change: '↑ 12% from last month',
                  changeType: 'positive',
                },
                {
                  id: '2',
                  label: 'Revenue',
                  value: '$24,580',
                  change: '↑ $5,200 from last month',
                  changeType: 'positive',
                },
                {
                  id: '3',
                  label: 'Tasks Completed',
                  value: '1,847',
                  change: '↑ 247 from last month',
                  changeType: 'positive',
                },
                {
                  id: '4',
                  label: 'Satisfaction',
                  value: '94%',
                  change: '↑ 3% from last month',
                  changeType: 'positive',
                },
              ]}
              columns={4}
            />
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Card Grid"
            description="Grid of cards with titles and descriptions"
          >
            <FamilyCardGrid
              title="🎯 Sample Card Grid"
              cards={[
                {
                  id: '1',
                  title: 'Card One',
                  description: 'This is a sample card with description',
                  badge: 'Popular',
                  badgeColor: 'purple',
                },
                {
                  id: '2',
                  title: 'Card Two',
                  description: 'Another sample card in the grid',
                  badge: 'New',
                  badgeColor: 'pink',
                },
                {
                  id: '3',
                  title: 'Card Three',
                  description: 'Third sample card with details',
                  badge: 'Featured',
                  badgeColor: 'blue',
                },
              ]}
              columns={3}
            />
          </ComponentShowcaseItem>

          <ComponentShowcaseItem
            title="Hero Section"
            description="Full hero section with image and buttons"
          >
            <FamilyHeroSection
              title="🚀 Welcome to the Journey"
              subtitle="Experience the magic of family collaboration"
              primaryAction={{
                label: 'Get Started',
                onClick: () => alert('Primary action clicked!'),
              }}
              secondaryAction={{
                label: 'Learn More',
                onClick: () => alert('Secondary action clicked!'),
              }}
            />
          </ComponentShowcaseItem>
        </section>

        {/* ============================================================ */}
        {/* 9. TYPOGRAPHY SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              9️⃣ Typography
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              Text elements and heading styles
            </Text>
          </Box>

          <ComponentShowcaseItem
            title="Headings"
            code={`<FamilyHeading level={1} gradient>
  Gradient Heading
</FamilyHeading>
<FamilyHeading level={2}>
  Regular Heading
</FamilyHeading>`}
          >
            <FamilyHeading level={1} gradient>
              H1 - Gradient Heading
            </FamilyHeading>
            <FamilyHeading level={2}>H2 - Regular Heading</FamilyHeading>
            <FamilyHeading level={3}>H3 - Regular Heading</FamilyHeading>
            <Text>Regular paragraph text with normal weight.</Text>
            <p style={{ color: themeColors.textSecondary, fontSize: '0.875rem' }}>
              Secondary paragraph text for smaller details.
            </Text>
          </ComponentShowcaseItem>
        </section>

        {/* ============================================================ */}
        {/* 10. USAGE TIPS SECTION */}
        {/* ============================================================ */}
        <section style={{ marginBottom: '60px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ margin: '0 0 8px 0', color: themeColors.textPrimary }}>
              🎓 Usage Tips
            </Heading>
            <p style={{ margin: 0, color: themeColors.textSecondary }}>
              Best practices and common patterns
            </Text>
          </Box>

          <FamilyCard title="✅ Do's">
            <ul style={{ margin: 0, paddingLeft: '20px', color: themeColors.textPrimary }}>
              <li>Use gradient buttons for primary CTAs</li>
              <li>Combine chips with cards for better organization</li>
              <li>Use animated cards to draw attention to important content</li>
              <li>Leverage the color palette for status indicators</li>
              <li>Use FamilyMetric components in dashboards</li>
              <li>Respect user preferences for reduced motion</li>
            </ul>
          </FamilyCard>

          <FamilyCard title="❌ Don'ts">
            <ul style={{ margin: 0, paddingLeft: '20px', color: themeColors.textPrimary }}>
              <li>Don't animate every element (be selective)</li>
              <li>Don't mix too many bright colors in one section</li>
              <li>Don't ignore contrast ratios for accessibility</li>
              <li>Don't use gradients on small text (hard to read)</li>
              <li>Don't override the built-in hover effects</li>
            </ul>
          </FamilyCard>

          <FamilyCard title="📚 Component Import">
            <pre
              style={{
                backgroundColor: '#1A1A1A',
                color: '#E0E0E0',
                padding: '16px',
                borderRadius: '8px',
                overflow: 'auto',
                margin: 0,
              }}
            >
              <code>{`import {
  FamilySection,
  FamilyCard,
  FamilyButton,
  FamilyChip,
  FamilyMetric,
  FamilyProgress,
  FamilyHeading,
  AnimatedContainer,
  FamilyGrid,
  FamilyStats,
  FamilyCardGrid,
  FamilyHeroSection,
} from '@/components/FamilyModeComponents';`}</code>
            </pre>
          </FamilyCard>
        </section>

        {/* Footer */}
        <div
          style={{
            backgroundColor: themeColors.cardBg,
            border: `1px solid ${themeColors.cardBorder}`,
            borderRadius: '12px',
            padding: '24px',
            marginTop: '40px',
            marginBottom: '40px',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: '0 0 12px 0', color: themeColors.textPrimary, fontWeight: 600 }}>
            ✨ {isFamily ? 'Family Mode' : 'Corporate Mode'} Component Library
          </Text>
          <p style={{ margin: 0, color: themeColors.textSecondary, fontSize: '0.875rem' }}>
            All components are responsive, accessible, and ready for production use.
          </Text>
          <p style={{ margin: '12px 0 0 0', color: themeColors.textMuted, fontSize: '0.75rem' }}>
            See documentation for detailed information
          </Text>
        </Box>
      </Box>
    </Box>
  );
}
