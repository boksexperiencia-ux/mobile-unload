# mobile-go-fam

## Internationalization (i18n)

This app supports three languages: English (en), Spanish (es), and French (fr).

### Quick Start

```typescript
import { useI18n } from '@/i18n/hooks';

const MyComponent = () => {
  const { t } = useI18n();
  
  return <Text>{t('namespace:key', 'Fallback text')}</Text>;
};
```

### Documentation

See [mobile/I18N_DOCUMENTATION.md](mobile/I18N_DOCUMENTATION.md) for complete i18n documentation including:
- Translation key naming conventions
- Available namespaces
- Usage examples
- Adding new translations
- Testing procedures

### Validation

Check translation consistency:

```bash
cd mobile
node scripts/validate-i18n-keys.js
```

### Available Languages

- 🇺🇸 English (en) - Default
- 🇪🇸 Spanish (es)
- 🇫🇷 French (fr)