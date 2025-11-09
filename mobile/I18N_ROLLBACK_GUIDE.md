# I18N Rollback Guide

This document provides detailed procedures for rolling back i18n changes if issues are discovered.

---

## Quick Reference

| Scenario | Action | Command |
|----------|--------|---------|
| **Emergency: App broken in production** | Disable i18n | See [Emergency Rollback](#emergency-rollback) |
| **Rollback single phase** | Revert specific commits | `git revert <commit-hash>` |
| **Rollback all i18n work** | Revert to pre-i18n state | `git revert <first-commit>..<last-commit>` |
| **Rollback specific file** | Restore from git history | `git checkout <commit> -- <file>` |

---

## Pre-Rollback Checklist

Before performing any rollback:

1. ✅ **Create a backup branch**
   ```bash
   git branch i18n-backup-$(date +%Y%m%d)
   git push origin i18n-backup-$(date +%Y%m%d)
   ```

2. ✅ **Document the issue**
   - What went wrong?
   - Which features are affected?
   - Error messages or logs
   - Steps to reproduce

3. ✅ **Notify the team**
   - Alert developers
   - Inform QA team
   - Update project management tools

4. ✅ **Assess impact**
   - Is the app completely broken?
   - Are only certain features affected?
   - Can users still use the app?

---

## Rollback Scenarios

### Scenario 1: Emergency Rollback (Production Down)

**When to use**: The app is completely broken in production and users cannot access it.

**Time to execute**: 5-10 minutes

**Steps**:

1. **Disable i18n temporarily** (fastest option):

   ```bash
   cd mobile/src/i18n
   ```

   Edit `config.ts`:
   ```typescript
   // Temporarily disable language detection
   i18n.init({
     fallbackLng: 'en',
     lng: 'en', // Force English
     // Comment out language detection
     // detection: { ... }
   });
   ```

2. **Deploy immediately**:
   ```bash
   npm run build
   # Deploy to production
   ```

3. **Verify app is working**:
   - Test critical user flows
   - Check error logs
   - Monitor user reports

4. **Plan proper fix**:
   - Identify root cause
   - Create fix branch
   - Test thoroughly
   - Deploy fix

### Scenario 2: Rollback Single Phase

**When to use**: A specific phase has issues but earlier phases are working fine.

**Time to execute**: 15-30 minutes

**Steps**:

1. **Identify the problematic phase**:
   ```bash
   git log --oneline --grep="i18n" | grep "Phase"
   ```

   Output example:
   ```
   abc1234 feat(i18n): Complete Phase 10 - Remaining Screens
   def5678 feat(i18n): Complete Phase 9 - UI Components
   ghi9012 feat(i18n): Complete Phase 8 - Meals & Health
   ```

2. **Create a rollback branch**:
   ```bash
   git checkout -b rollback-phase-10
   ```

3. **Revert the phase commit**:
   ```bash
   git revert abc1234
   ```

4. **Resolve conflicts** (if any):
   ```bash
   # Edit conflicting files
   git add .
   git revert --continue
   ```

5. **Test the rollback**:
   ```bash
   npm run type-check
   npm run lint
   npm test
   npm run build
   ```

6. **Deploy**:
   ```bash
   git push origin rollback-phase-10
   # Create PR and merge
   ```

### Scenario 3: Rollback Multiple Phases

**When to use**: Multiple phases have issues or you need to rollback to a specific point.

**Time to execute**: 30-60 minutes

**Steps**:

1. **Identify the target state**:
   ```bash
   git log --oneline --grep="i18n"
   ```

2. **Find the last good commit**:
   ```bash
   # Example: Rollback to after Phase 5
   git log --oneline | grep "Phase 5"
   # Output: xyz7890 feat(i18n): Complete Phase 5 - Analytics & Debug
   ```

3. **Create rollback branch**:
   ```bash
   git checkout -b rollback-to-phase-5
   ```

4. **Revert range of commits**:
   ```bash
   # Revert phases 6-10
   git revert xyz7890..HEAD
   ```

5. **Resolve conflicts**:
   ```bash
   # Edit conflicting files
   git add .
   git revert --continue
   ```

6. **Test thoroughly**:
   ```bash
   npm run type-check
   npm run lint
   npm test
   npm run build
   ```

7. **Deploy**:
   ```bash
   git push origin rollback-to-phase-5
   # Create PR and merge
   ```

### Scenario 4: Rollback Specific Files

**When to use**: Only certain files have issues, not entire phases.

**Time to execute**: 10-20 minutes

**Steps**:

1. **Identify problematic files**:
   ```bash
   # Example: BudgetScreen.tsx has issues
   git log --oneline -- mobile/src/screens/BudgetScreen.tsx
   ```

2. **Find the last good version**:
   ```bash
   git log -p -- mobile/src/screens/BudgetScreen.tsx
   # Review changes and find good commit
   ```

3. **Restore the file**:
   ```bash
   git checkout <good-commit-hash> -- mobile/src/screens/BudgetScreen.tsx
   ```

4. **Test the file**:
   ```bash
   npm run type-check
   npm run lint
   ```

5. **Commit the rollback**:
   ```bash
   git add mobile/src/screens/BudgetScreen.tsx
   git commit -m "fix(i18n): Rollback BudgetScreen.tsx to working version"
   git push
   ```

### Scenario 5: Complete Rollback (Remove All i18n)

**When to use**: The entire i18n implementation needs to be removed.

**Time to execute**: 1-2 hours

**Steps**:

1. **Create backup**:
   ```bash
   git branch i18n-complete-backup
   git push origin i18n-complete-backup
   ```

2. **Find first i18n commit**:
   ```bash
   git log --oneline --grep="i18n" --reverse | head -1
   # Output: aaa1111 feat(i18n): Complete Phase 1 - Setup & Infrastructure
   ```

3. **Find commit before i18n work**:
   ```bash
   git log --oneline aaa1111^
   # Output: bbb2222 Previous commit before i18n
   ```

4. **Create rollback branch**:
   ```bash
   git checkout -b complete-i18n-rollback
   ```

5. **Revert all i18n commits**:
   ```bash
   git revert bbb2222..HEAD
   ```

6. **Resolve conflicts** (will be many):
   ```bash
   # This will take time - resolve each conflict
   git add .
   git revert --continue
   ```

7. **Alternative: Hard reset** (if revert is too complex):
   ```bash
   git reset --hard bbb2222
   git push origin complete-i18n-rollback --force
   ```

8. **Test extensively**:
   ```bash
   npm install
   npm run type-check
   npm run lint
   npm test
   npm run build
   ```

9. **Deploy with caution**:
   ```bash
   # Create PR
   # Get team review
   # Deploy to staging first
   # Test thoroughly
   # Deploy to production
   ```

---

## Post-Rollback Actions

After any rollback:

### 1. Verify App Functionality

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Tests
npm test

# Build
npm run build
```

### 2. Test Critical User Flows

- [ ] User can log in
- [ ] User can view dashboard
- [ ] User can create budget items
- [ ] User can view calendar
- [ ] User can send messages
- [ ] User can complete tasks

### 3. Monitor Production

- Check error logs
- Monitor user reports
- Track performance metrics
- Watch for crashes

### 4. Document the Rollback

Create a rollback report:

```markdown
# Rollback Report

**Date**: [Date]
**Performed by**: [Name]
**Reason**: [Why rollback was needed]

## What was rolled back
- Phase(s): [List phases]
- Commits: [List commit hashes]
- Files affected: [Number of files]

## Issues encountered
- [List issues that triggered rollback]

## Resolution
- [How issues were resolved]
- [What was learned]

## Prevention
- [How to prevent similar issues]
```

### 5. Plan the Fix

- Identify root cause
- Create fix plan
- Set up better testing
- Schedule re-implementation

---

## Common Issues and Solutions

### Issue: Merge Conflicts During Revert

**Solution**:
```bash
# Accept their changes (keep current code)
git checkout --theirs <file>

# Accept our changes (use reverted code)
git checkout --ours <file>

# Manual resolution
# Edit the file, resolve conflicts
git add <file>
git revert --continue
```

### Issue: App Won't Build After Rollback

**Solution**:
```bash
# Clean install
rm -rf node_modules
npm install

# Clear cache
npm cache clean --force
rm -rf .expo
rm -rf android/build
rm -rf ios/build

# Rebuild
npm run build
```

### Issue: Tests Fail After Rollback

**Solution**:
```bash
# Update snapshots
npm test -- -u

# Clear test cache
npm test -- --clearCache

# Run tests again
npm test
```

### Issue: TypeScript Errors After Rollback

**Solution**:
```bash
# Regenerate types
npm run type-check

# Check for missing dependencies
npm install

# Verify tsconfig.json is correct
cat tsconfig.json
```

---

## Prevention Strategies

To minimize the need for rollbacks:

### 1. Better Testing Before Merge

```bash
# Always run before committing
npm run type-check
npm run lint
npm test
npm run build
```

### 2. Gradual Rollout

- Deploy to staging first
- Test with small user group
- Monitor for 24-48 hours
- Gradually increase rollout

### 3. Feature Flags

```typescript
// Use feature flags for i18n
const I18N_ENABLED = process.env.EXPO_PUBLIC_I18N_ENABLED === 'true';

if (I18N_ENABLED) {
  // Use i18n
  return t('key', 'fallback');
} else {
  // Use hardcoded strings
  return 'fallback';
}
```

### 4. Automated Testing

```yaml
# .github/workflows/i18n-check.yml
name: I18N Check
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm run type-check
      - run: npm run lint
      - run: npm test
      - run: node scripts/validate-i18n-keys.js
```

### 5. Canary Deployments

- Deploy to 5% of users first
- Monitor for issues
- Gradually increase to 100%
- Rollback if issues detected

---

## Emergency Contacts

In case of emergency rollback:

- **Tech Lead**: [Contact info]
- **DevOps**: [Contact info]
- **On-call Engineer**: [Contact info]
- **Product Manager**: [Contact info]

---

## Rollback Decision Matrix

| Severity | Impact | Action | Timeline |
|----------|--------|--------|----------|
| **Critical** | App completely broken | Emergency rollback | Immediate (5-10 min) |
| **High** | Major features broken | Rollback affected phases | Within 1 hour |
| **Medium** | Minor features broken | Fix forward or rollback | Within 4 hours |
| **Low** | Cosmetic issues | Fix forward | Within 24 hours |

---

## Lessons Learned

Document lessons learned from each rollback:

1. **What went wrong?**
2. **Why wasn't it caught earlier?**
3. **How can we prevent it?**
4. **What testing was missing?**
5. **What process improvements are needed?**

---

## Additional Resources

- [Git Revert Documentation](https://git-scm.com/docs/git-revert)
- [Git Reset Documentation](https://git-scm.com/docs/git-reset)
- [Rollback Best Practices](https://www.atlassian.com/git/tutorials/undoing-changes)

---

**Last Updated**: November 9, 2025
**Version**: 1.0
