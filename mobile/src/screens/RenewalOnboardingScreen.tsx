import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import {
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  Calendar,
  DollarSign,
  Bell,
  Settings,
  Zap,
  BookOpen,
  SkipForward,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const colors = {
  background: '#0f172a',
  card: '#1e293b',
  primary: '#7c3aed',
  secondary: '#ec4899',
  success: '#10b981',
  warning: '#f59e0b',
  text: '#ffffff',
  textSecondary: '#94a3b8',
};

const { width } = Dimensions.get('window');

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  content: string[];
  tips: string[];
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Bienvenido a Renovaciones',
    description: 'Gestiona todos tus pagos recurrentes en un lugar',
    icon: <AlertCircle size={48} color={colors.secondary} />,
    content: [
      'El módulo de Renovaciones te ayuda a gestionar todos tus pagos recurrentes',
      'Desde seguros y suscripciones hasta mantenimiento y educación',
      '¡Nunca más pierdas una fecha de pago!',
    ],
    tips: [
      'Organiza todas tus suscripciones y pagos recurrentes',
      'Configura recordatorios automáticos antes de cada pago',
      'Analiza tu gasto en diferentes categorías',
      'Obtén recomendaciones para ahorrar dinero',
    ],
  },
  {
    id: 'create-renewal',
    title: 'Crea tu Primera Renovación',
    description: 'Agrega una renovación para comenzar',
    icon: <Zap size={48} color={colors.warning} />,
    content: [
      'Haz clic en el botón "Agregar" para crear tu primera renovación',
      'Necesitarás proporcionar:',
      '• Título (ej: "Netflix Premium")',
      '• Proveedor (ej: "Netflix")',
      '• Tipo (Seguro, Suscripción, Pago, etc)',
      '• Cantidad y moneda',
      '• Fecha de vencimiento',
      '• Patrón de recurrencia',
    ],
    tips: [
      'Comienza con tus pagos más importantes',
      'Sé exacto con los montos y fechas',
      'Establece la frecuencia correcta de recurrencia',
      'Siempre puedes editar renovaciones después',
    ],
  },
  {
    id: 'alerts-reminders',
    title: 'Configura Alertas Inteligentes',
    description: 'Nunca pierdas un plazo de pago',
    icon: <Bell size={48} color={colors.warning} />,
    content: [
      'Personaliza cuándo deseas recordatorios sobre renovaciones',
      'Puedes establecer alertas para:',
      '• 7 días antes (para planificar)',
      '• 3 días antes (segundo recordatorio)',
      '• 1 día antes (aviso final)',
      'El sistema te notificará en el momento correcto para preparar pagos',
    ],
    tips: [
      'Establece múltiples alertas para elementos costosos',
      'Usa alertas de 7 días para suscripciones anuales',
      'Silencia alertas temporalmente si es necesario',
      'Ajusta los tiempos según tus preferencias',
    ],
  },
  {
    id: 'calendar-sync',
    title: 'Sincroniza con tu Calendario',
    description: 'Ve todas tus renovaciones en la vista de calendario',
    icon: <Calendar size={48} color={colors.primary} />,
    content: [
      'Todas tus renovaciones aparecen automáticamente en la vista de Calendario',
      'Están codificadas por color según el tipo:',
      '• Rojo: Seguros',
      '• Púrpura: Suscripciones',
      '• Cian: Pagos',
      '• Y más...',
      'Toca cualquier fecha para ver detalles y tomar medidas inmediatas',
    ],
    tips: [
      'Revisa el calendario mensualmente para gastos próximos',
      'El código de colores ayuda a identificar tipos rápidamente',
      'Usa los filtros para enfocarse en categorías específicas',
      'Exporga renovaciones a tu calendario personal',
    ],
  },
  {
    id: 'budget-tracking',
    title: 'Monitorea tu Presupuesto',
    description: 'Controla tus gastos en todas las categorías',
    icon: <DollarSign size={48} color={colors.success} />,
    content: [
      'La sección de Presupuesto muestra:',
      '• Costos totales mensuales y anuales',
      '• Desglose por categoría',
      '• Proyecciones financieras de 6 meses',
      '• Recomendaciones de optimización de costos',
      'Usa estos datos para tomar decisiones inteligentes sobre suscripciones',
    ],
    tips: [
      'Revisa los totales mensuales vs. anuales',
      'Identifica categorías con gasto alto',
      'Busca proveedores duplicados',
      'Sigue las recomendaciones de IA para ahorrar',
    ],
  },
  {
    id: 'offline-mode',
    title: 'Trabaja Sin Conexión',
    description: 'Accede a renovaciones en cualquier momento',
    icon: <Settings size={48} color={colors.warning} />,
    content: [
      'Habilita el Modo Independiente para:',
      '• Trabajar con renovaciones sin internet',
      '• Acceder a tus datos sin conexión',
      '• Sincronizar cambios automáticamente',
      '• Exportar/importar copias de seguridad',
      '• Nunca perder datos de renovación',
    ],
    tips: [
      'Habilita el modo independiente para acceso sin conexión',
      'Exporta tus datos regularmente como copia de seguridad',
      'Los cambios se sincronizan automáticamente cuando estás en línea',
      'Importa desde archivos CSV o JSON',
    ],
  },
  {
    id: 'best-practices',
    title: 'Mejores Prácticas',
    description: 'Aprovecha al máximo Renovaciones',
    icon: <BookOpen size={48} color={colors.primary} />,
    content: [
      'Para obtener el máximo valor:',
      '1. Agrega todos los pagos recurrentes (no solo suscripciones)',
      '2. Revisa tus renovaciones mensualmente',
      '3. Marca los pagos como realizados',
      '4. Vigila proveedores duplicados',
      '5. Actualiza los montos cuando cambien los precios',
      '6. Usa etiquetas para organizar renovaciones',
      '7. Revisa las recomendaciones de presupuesto regularmente',
      'Cuanto más agregues, mejores datos obtendrás',
    ],
    tips: [
      'Incluye seguros, mantenimiento y costos educativos',
      'Mantén descripciones y notas actualizadas',
      'Revisa y ajusta los tiempos de alerta trimestralmente',
      'Usa datos de presupuesto para planificación financiera',
    ],
  },
];

export default function RenewalOnboardingScreen(): React.ReactElement {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const step = ONBOARDING_STEPS[currentStep];
  const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;
  const isFirstStep = currentStep === 0;

  const handleNext = async () => {
    setCompletedSteps([...completedSteps, step.id]);
    if (isLastStep) {
      await markAsCompleted();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = async () => {
    await markAsCompleted();
  };

  const markAsCompleted = async () => {
    try {
      await AsyncStorage.setItem('renewals_onboarding_completed', 'true');
      // Navigate away from onboarding
      // In a real app, you'd use navigation.reset or navigate back
    } catch (error) {
      console.error('Error marking onboarding as completed:', error);
    }
  };

  const handleGoToStep = (stepIndex: number) => {
    setCurrentStep(stepIndex);
  };

  const progressPercentage =
    ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <View
            style={[styles.progressFill, { width: `${progressPercentage}%` }]}
          />
        </View>
        <Text style={styles.progressText}>
          Paso {currentStep + 1} de {ONBOARDING_STEPS.length}
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Step Icon */}
        <View style={styles.iconContainer}>
          <LinearGradient
            colors={['#7c3aed', '#ec4899']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconBackground}
          >
            {step.icon}
          </LinearGradient>
        </View>

        {/* Title & Description */}
        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.description}>{step.description}</Text>

        {/* Content */}
        <View style={styles.contentSection}>
          {step.content.map((line, idx) => (
            <Text key={idx} style={styles.contentText}>
              {line}
            </Text>
          ))}
        </View>

        {/* Tips */}
        <View style={styles.tipsSection}>
          <View style={styles.tipsHeader}>
            <AlertCircle size={18} color={colors.warning} />
            <Text style={styles.tipsTitle}>Tips Rápidos</Text>
          </View>

          {step.tips.map((tip, idx) => (
            <View key={idx} style={styles.tipItem}>
              <CheckCircle2 size={16} color={colors.success} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>

        {/* Step Indicators */}
        <View style={styles.indicatorsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.indicatorsList}
          >
            {ONBOARDING_STEPS.map((_, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => handleGoToStep(idx)}
                style={[
                  styles.indicator,
                  {
                    width: idx === currentStep ? 32 : 8,
                    backgroundColor:
                      idx === currentStep
                        ? colors.primary
                        : idx < currentStep
                          ? colors.success
                          : colors.card,
                  },
                ]}
              />
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            !isFirstStep && styles.actionButtonActive,
          ]}
          onPress={handlePrevious}
          disabled={isFirstStep}
        >
          <ChevronLeft
            size={20}
            color={isFirstStep ? colors.textSecondary : colors.text}
          />
          <Text
            style={[
              styles.actionButtonText,
              !isFirstStep && styles.actionButtonTextActive,
            ]}
          >
            Atrás
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.actionButtonActive,
            styles.primaryButton,
          ]}
          onPress={handleNext}
        >
          <Text style={styles.actionButtonText}>
            {isLastStep ? 'Completar' : 'Siguiente'}
          </Text>
          <ChevronRight size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Skip Button */}
      {!isLastStep && (
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <SkipForward size={18} color={colors.textSecondary} />
          <Text style={styles.skipButtonText}>Saltar Tutorial</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  progressBackground: {
    height: 4,
    backgroundColor: colors.card,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconBackground: {
    width: 120,
    height: 120,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  contentSection: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  contentText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: 8,
  },
  tipsSection: {
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  tipText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    flex: 1,
    marginTop: 1,
  },
  indicatorsContainer: {
    marginVertical: 8,
    marginHorizontal: -16,
  },
  indicatorsList: {
    paddingHorizontal: 16,
    gap: 6,
  },
  indicator: {
    height: 8,
    borderRadius: 4,
    transition: 'all 300ms ease-out',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.card,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.card,
  },
  actionButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  primaryButton: {
    backgroundColor: 'rgba(124, 58, 237, 0.8)',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  actionButtonTextActive: {
    color: colors.text,
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.card,
    backgroundColor: colors.background,
  },
  skipButtonText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});
