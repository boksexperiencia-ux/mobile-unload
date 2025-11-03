# Fase 1: Critical Fixes - Plan de Implementación

**Objetivo:** Resolver errores que bloquean funcionalidad crítica
**Tiempo estimado:** 15-20 horas
**Errores a resolver:** ~120 errores
**Prioridad:** 🔴 Alta

---

## 📋 Tareas de la Fase 1

### 1. Expo FileSystem API Migration (~40 errores)
**Tiempo:** 2-3 horas
**Prioridad:** 🔴 Crítica

**Archivos afectados:**
- ✅ `src/features/calendar/services/calendarBackupService.ts`
- ✅ `src/features/calendar/services/icsService.ts`
- ✅ `src/features/calendar/services/mobileCalendarExportService.ts`
- ✅ `src/features/chat/components/Media/MediaViewer.tsx`
- ✅ Otros archivos en `src/services/`

**Problema:**
```typescript
// ❌ Error en Expo SDK 54:
Property 'documentDirectory' does not exist on type 'typeof FileSystem'

// Expo SDK 48 (antiguo):
import * as FileSystem from 'expo-file-system';
const path = FileSystem.documentDirectory + 'backup.json';

// Expo SDK 54 (nuevo):
import * as FileSystem from 'expo-file-system';
const path = FileSystem.documentDirectory! + 'backup.json';
// O mejor:
const { documentDirectory } = FileSystem;
if (documentDirectory) {
  const path = documentDirectory + 'backup.json';
}
```

**Pasos de implementación:**
1. Buscar todos los usos de `FileSystem.documentDirectory`
2. Agregar verificación de nullability
3. Usar destructuring cuando sea apropiado
4. Actualizar tipos de retorno de funciones que usan FileSystem

**Archivos a modificar:**
```bash
grep -r "FileSystem.documentDirectory" mobile/src/
```

---

### 2. expo-notifications API Updates (~30 errores)
**Tiempo:** 3-4 horas
**Prioridad:** 🔴 Crítica

**Archivos afectados:**
- ✅ `src/features/calendar/services/notificationService.ts`
- ✅ `src/features/chat/screens/ChatSettingsScreen.tsx`
- ✅ `src/services/notifications/`

**Problema 1: NotificationBehavior faltante propiedades**
```typescript
// ❌ Error:
Type '{ shouldShowAlert: true; shouldPlaySound: true; shouldSetBadge: true; }'
is missing the following properties: shouldShowBanner, shouldShowList

// ✅ Solución:
return {
  shouldShowAlert: true,
  shouldPlaySound: true,
  shouldSetBadge: true,
  shouldShowBanner: true,  // ← Agregar
  shouldShowList: true,    // ← Agregar
};
```

**Problema 2: NotificationTriggerInput requiere 'type'**
```typescript
// ❌ Error:
Property 'type' is missing in type '{ date: Date; }'

// Antes:
const trigger = { date: new Date() };

// ✅ Después:
const trigger: NotificationTriggerInput = {
  type: 'date',
  date: new Date(),
};
```

**Pasos de implementación:**
1. Actualizar `notificationService.ts` - agregar propiedades faltantes
2. Corregir todos los triggers para incluir `type: 'date'`
3. Actualizar interfaces de configuración de notificaciones
4. Verificar que `expo-notifications` esté en versión correcta

---

### 3. Missing Exports & Implementations (~50 errores)
**Tiempo:** 8-12 horas
**Prioridad:** 🔴 Crítica

#### 3.1 LocalCalendarService - Métodos faltantes (8 errores)
**Archivo:** `src/features/calendar/services/LocalCalendarService.ts`

**Métodos a implementar:**
```typescript
class LocalCalendarService {
  // ✅ A implementar:
  static async getEvents(familyId: string): Promise<CalendarEvent[]> {
    // Implementar lógica
  }

  static async createEvent(event: Partial<CalendarEvent>): Promise<CalendarEvent> {
    // Implementar lógica
  }

  static async updateEvent(eventId: string, updates: Partial<CalendarEvent>): Promise<CalendarEvent> {
    // Implementar lógica
  }

  static async deleteEvent(eventId: string): Promise<void> {
    // Implementar lógica
  }

  static async getReminders(familyId: string): Promise<Reminder[]> {
    // Implementar lógica
  }

  static async createReminder(reminder: Partial<Reminder>): Promise<Reminder> {
    // Implementar lógica
  }

  static async updateReminder(reminderId: string, updates: Partial<Reminder>): Promise<Reminder> {
    // Implementar lógica
  }

  static async deleteReminder(reminderId: string): Promise<void> {
    // Implementar lógica
  }
}
```

#### 3.2 Missing Exports en Screens (2 errores)
**Archivo:** `src/features/calendar/screens/index.ts`

```typescript
// ❌ Error:
Module '"./CreateEventScreen"' has no exported member 'CreateEventScreen'
Did you mean to use 'import CreateEventScreen from "./CreateEventScreen"' instead?

// ✅ Solución:
// Opción A: Usar default export
export { default as CreateEventScreen } from './CreateEventScreen';
export { default as EventDetailScreen } from './EventDetailScreen';

// Opción B: Verificar que los archivos usen named export
// En CreateEventScreen.tsx:
export const CreateEventScreen = () => { ... };
```

#### 3.3 GoogleCalendarService Missing (1 error)
**Archivo:** `src/features/calendar/screens/CalendarIntegrationsScreen.tsx`

```typescript
// ❌ Error:
'"../services"' has no exported member 'GoogleCalendarService'

// ✅ Solución: Crear stub o comentar el código
// Opción A: Crear stub service
// src/features/calendar/services/GoogleCalendarService.ts
export class GoogleCalendarService {
  static async connect(): Promise<boolean> {
    console.warn('GoogleCalendarService not yet implemented');
    return false;
  }
  // ... otros métodos stub
}

// Opción B: Comentar código que lo usa y agregar TODO
/*
// TODO: Implement Google Calendar integration
import { GoogleCalendarService } from '../services';
*/
```

#### 3.4 EventInvitation Not Exported (1 error)
**Archivo:** `src/features/calendar/services/eventSharingService.ts`

```typescript
// ❌ Error:
Module declares 'EventInvitation' locally, but it is not exported

// ✅ Solución: Agregar export
export interface EventInvitation {
  id: string;
  eventId: string;
  // ... propiedades
}
```

#### 3.5 ChatNotificationService Missing Methods (2 errores)
**Archivo:** `src/features/chat/services/notificationService.ts`

```typescript
// ✅ Agregar métodos faltantes:
export class ChatNotificationService {
  static async getSettings(): Promise<NotificationSettings> {
    // Implementar
  }

  static async updateSettings(settings: Partial<NotificationSettings>): Promise<void> {
    // Implementar
  }
}

// Y exportar el tipo:
export interface NotificationSettings {
  enabled: boolean;
  sound: boolean;
  vibration: boolean;
  // ... otras propiedades
}
```

---

### 4. Syntax Errors & Quick Fixes (~5 errores)
**Tiempo:** 30 minutos
**Prioridad:** 🔴 Crítica

#### 4.1 mobileCalendarExportService.ts Syntax Error
```typescript
// ❌ Error: Línea quebrada
const gen
erateICSContent(...)

// ✅ Solución:
const generateICSContent = (...) => {
  // ...
};
```

#### 4.2 expo-sharing Missing Module
```typescript
// ❌ Error:
Cannot find module 'expo-sharing'

// ✅ Solución:
// Opción A: Instalar el paquete
npm install expo-sharing

// Opción B: Usar Share API nativa
import { Share } from 'react-native';
// Reemplazar uso de expo-sharing con Share.share()
```

---

## 🎯 Orden de Implementación

### Paso 1: Preparación (10 min)
```bash
cd mobile
git checkout -b fix/typescript-phase-1-critical
npm run type-check 2>&1 | tee errors-before.log
```

### Paso 2: FileSystem API (2-3h)
1. Buscar todos los usos: `grep -r "FileSystem.documentDirectory" src/`
2. Actualizar cada archivo
3. Verificar: `npm run type-check | grep "documentDirectory"`

### Paso 3: Notifications API (3-4h)
1. Actualizar `notificationService.ts`
2. Agregar propiedades a NotificationBehavior
3. Actualizar todos los triggers
4. Verificar: `npm run type-check | grep "notification"`

### Paso 4: Missing Implementations (8-12h)
1. LocalCalendarService - implementar 8 métodos
2. Corregir exports en screens
3. Crear stubs para servicios faltantes
4. Exportar tipos faltantes
5. Verificar: `npm run type-check | grep "has no exported"`

### Paso 5: Syntax Fixes (30min)
1. Corregir syntax errors
2. Instalar/reemplazar expo-sharing
3. Verificar: `npm run type-check`

### Paso 6: Validación Final
```bash
npm run type-check 2>&1 | tee errors-after.log
# Comparar:
wc -l errors-before.log errors-after.log
```

---

## 📊 Métricas de Éxito

| Métrica | Antes | Meta Después |
|---------|-------|--------------|
| **Total Errores** | 484 | ~364 (-120) |
| **FileSystem Errors** | ~40 | 0 |
| **Notification Errors** | ~30 | 0 |
| **Missing Export Errors** | ~50 | 0 |
| **Features Bloqueadas** | 8-10 | 2-3 |

---

## ⚠️ Riesgos y Mitigaciones

### Riesgo 1: LocalCalendarService implementación incompleta
**Mitigación:** Crear métodos stub que retornen datos mock o promesas vacías

### Riesgo 2: Breaking changes en APIs de Expo
**Mitigación:** Revisar documentación oficial de Expo SDK 54 antes de cada cambio

### Riesgo 3: Tiempo excedido en implementaciones
**Mitigación:** Priorizar stubs sobre implementaciones completas; se puede refinar en Fase 3

---

## 🚀 Después de Fase 1

Una vez completada la Fase 1:
- ✅ App compilará sin errores críticos
- ✅ Features principales funcionarán (calendar, notifications, chat)
- ✅ Reducción del 25% de errores TypeScript
- ✅ Base sólida para Fase 2 (Quick Wins)

**Próximo paso:** Fase 2 - Style Types & Duplicate Exports (~170 errores fáciles)

---

## 📝 Notas de Implementación

- Usar commits atómicos por cada archivo/categoría
- Escribir mensajes de commit descriptivos
- Ejecutar `npm run type-check` después de cada cambio mayor
- Documentar decisiones técnicas en comentarios de código
- Si algo no está claro, crear stub y agregar TODO con issue number

---

**Estado:** 🟡 Pendiente
**Asignado a:** Claude Code
**Fecha inicio:** 2025-11-02
**Fecha estimada fin:** 2025-11-03
