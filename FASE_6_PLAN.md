# FASE 6 - PLAN DE EJECUCIÓN

## Objetivo Principal
Reducir errores de TypeScript de 221 → <100 (meta: ~91 errores)

**Reducción Esperada**: 130 errores (59% reducción)
**Tiempo Estimado**: 3.5 horas
**Estrategia**: Aplicar patterns probados de Fase 5 a múltiples archivos

## Estado Inicial
- **Errores Actuales**: 221
- **Meta**: <100 errores
- **Errores a Eliminar**: 121+ errores

## Fases de Ejecución

### Phase 6.1: Toast API Cleanup
**Duración**: 1 hora
**Errores a Resolver**: ~60
**Prioridad**: ALTA

#### Problema
Múltiples screens usan `toast()` con propiedad `status` que no existe en NativeBase API.

#### Solución Probada (de BudgetTransactionsScreen)
```typescript
// ❌ ANTES
toast.show({
  title: 'Error',
  description: 'Message',
  status: 'error', // No soportado - IToastProps no tiene 'status'
});

// ✅ DESPUÉS - Usar bg (background color) en su lugar
toast.show({
  title: 'Error',
  description: 'Message',
  bg: 'error.500', // ✅ Soportado - rojo para errores
});

// Color mapping:
// status: 'error' → bg: 'error.500' (rojo)
// status: 'success' → bg: 'success.500' (verde)
// status: 'warning' → bg: 'warning.500' (naranja)
```

#### Archivos a Corregir (Top 10)
1. **BudgetRecommendationsScreen.tsx** - 23 errores
2. **RenewalBudgetScreen.tsx** - 19 errores
3. **BudgetGoalsScreen.tsx** - 19 errores
4. **BudgetOverviewScreen.tsx** - 14 errores
5. **RenewalSettingsScreen.tsx** - 7 errores
6. **NotificationSettingsScreen.tsx** - 7 errores
7. **HouseholdSettingsScreen.tsx** - 8 errores
8. **RemindersScreen.tsx** - 4 errores
9. **ParentalControlsScreen.tsx** - 4 errores
10. **NotificationAnalyticsScreen.tsx** - 3 errores

#### Pasos de Implementación
1. Para cada archivo:
   - Buscar todos los `toast.show({` o `toast({`
   - Eliminar propiedad `status: 'error' | 'success' | 'warning'`
   - Mantener `title` y `description`
2. Verificar compilación después de cada 3-4 archivos
3. Ejecutar type-check al finalizar

### Phase 6.2: Budget Service Standardization
**Duración**: 1 hora
**Errores a Resolver**: ~40
**Prioridad**: ALTA

#### Problema
Múltiples screens llaman funciones budgetService con signatures incorrectas:
- `createTransaction(householdId, userId, data)` → debe ser `createTransaction(data)`
- `updateTransaction(id, data)` → debe ser `updateTransaction(data)` con id incluido
- `deleteTransaction(id)` → correcto (ya acepta solo id)
- `getTransactions(householdId)` → correcto pero puede tener filters opcionales

#### Solución Probada (de BudgetTransactionsScreen)
```typescript
// ❌ ANTES
await createTransaction(householdId, userId, formData); // 3 params
await updateTransaction(editingId, formData); // 2 params

// ✅ DESPUÉS
await createTransaction({
  householdId,
  userId,
  ...formData,
}); // 1 param (objeto)

await updateTransaction({
  id: editingId,
  ...formData,
}); // 1 param (objeto con id)
```

#### Archivos a Corregir
1. **BudgetGoalsScreen.tsx** - 19 errores
   - `createGoal()`, `updateGoal()`, `deleteGoal()` signatures
2. **BudgetOverviewScreen.tsx** - 14 errores
   - Transaction management functions
3. **BudgetRecommendationsScreen.tsx** - 23 errores
   - AI recommendations + budget functions
4. **CreateGoalScreen.tsx** - 9 errores
   - `createGoal()` signature

#### Pasos de Implementación
1. Para cada archivo:
   - Identificar todas las llamadas a budgetService functions
   - Convertir a object parameter pattern
   - Incluir `id` dentro del objeto para update/delete
   - Incluir `householdId` y `userId` para create
2. Verificar tipos de CreateTransactionInput/UpdateTransactionInput
3. Ejecutar type-check progresivamente

### Phase 6.3: Calendar Type Consolidation
**Duración**: 1.5 horas
**Errores a Resolver**: ~30
**Prioridad**: MEDIA-ALTA

#### Problema 1: CalendarEvent Type Duplication
Hay múltiples definiciones de `CalendarEvent`:
- `src/features/calendar/types/calendar.ts` (main)
- `src/features/calendar/services/calendarService.ts` (duplicate)
- Type incompatibilities causan errores en CreateEventScreen

#### Problema 2: ExportFormat Type Issues
ExportCalendarScreen tiene comparisons que TypeScript marca como impossible:
```typescript
if (format === 'pdf') // ❌ Type comparison error
```

#### Solución
1. **Consolidar CalendarEvent Type**
   - Mantener solo definición en `src/features/calendar/types/calendar.ts`
   - Actualizar calendarService.ts para importar y re-exportar
   - Asegurar todas las propiedades required están presentes

2. **Fix ExportFormat Usage**
   - Revisar ExportCalendarScreen state management
   - Asegurar `format` variable es correctamente tipada como `ExportFormat`
   - Usar type assertion si es necesario

#### Archivos a Corregir
1. **CreateEventScreen.tsx** - 19 errores
   - Type mismatch entre service CalendarEvent y types CalendarEvent
   - Missing required properties (category, familyId, createdBy, isRecurring)
2. **ExportCalendarScreen.tsx** - 8 errores
   - ExportFormat type comparisons
   - Function parameter type mismatches
3. **src/features/calendar/services/calendarService.ts**
   - Consolidar type definition

#### Pasos de Implementación
1. **Consolidación de Tipos**:
   - Mover/mantener CalendarEvent en types/calendar.ts
   - Hacer calendarService importar desde types
   - Re-exportar desde calendarService para backward compatibility

2. **CreateEventScreen Fixes**:
   - Asegurar todos los campos required están en formData
   - Añadir propiedades faltantes: category, familyId, createdBy, isRecurring
   - Usar valores default apropiados

3. **ExportCalendarScreen Fixes**:
   - Revisar state declaration de `format`
   - Asegurar type annotation correcta
   - Fix function calls con parameters correctos

## Métricas de Éxito

### Objetivos Numéricos
- **Inicial**: 221 errores
- **Meta**: <100 errores
- **Reducción Mínima**: 121 errores (54.7%)
- **Reducción Esperada**: 130 errores (59%)

### Distribución Esperada
| Fase | Errores Iniciales | Errores Eliminados | Errores Finales |
|------|------------------|-------------------|----------------|
| 6.1  | 221              | ~60               | ~161           |
| 6.2  | ~161             | ~40               | ~121           |
| 6.3  | ~121             | ~30               | **~91**        |

### Criterios de Aceptación
- ✅ Menos de 100 errores TypeScript
- ✅ Todos los screens con Toast usan API correcta
- ✅ Todos los Budget screens usan service signatures correctas
- ✅ CalendarEvent types consolidados
- ✅ No hay duplicación de type definitions
- ✅ Code compila sin errores críticos

## Plan de Contingencia

### Si no alcanzamos <100 errores
1. Identificar categorías restantes con más errores
2. Aplicar quick fixes para errores de bajo esfuerzo
3. Documentar errores complejos para siguiente fase

### Si encontramos errores inesperados
1. Documentar el error y categoría
2. Buscar pattern similar en otros archivos
3. Considerar crear utility function si el patrón se repite

## Próximos Pasos Después de Fase 6

Si alcanzamos <100 errores:
1. **Fase 7**: Cleanup final - errores restantes misceláneos
2. **Fase 8**: Testing y validación
3. **Fase 9**: Documentación y best practices

Si NO alcanzamos <100:
1. **Fase 6.5**: Quick wins adicionales
2. Continuar con Fase 7

## Timeline

```
Hour 0-1:   Phase 6.1 - Toast API Cleanup (60 errores)
Hour 1-2:   Phase 6.2 - Budget Service Std (40 errores)
Hour 2-3.5: Phase 6.3 - Calendar Types (30 errores)
Hour 3.5:   Final type-check y FASE_6_RESULTADOS.md
```

**Total**: 3.5 horas para alcanzar <100 errores 🎯
