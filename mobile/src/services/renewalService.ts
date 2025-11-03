import AsyncStorage from '@react-native-async-storage/async-storage';
import { Renewal, RenewalStats, RenewalAlert, UpdateRenewalInput } from '../types/renewal';

const STORAGE_KEYS = {
    RENEWALS: 'renewals',
    RENEWAL_ALERTS: 'renewal_alerts',
};

// Mock data for development
const MOCK_RENEWALS: Renewal[] = [
    {
        id: 'renewal_1',
        name: 'Netflix',
        title: 'Netflix',
        description: 'Streaming service subscription',
        amount: 15.99,
        currency: 'USD',
        frequency: 'monthly',
        recurrence: 'monthly',
        nextDueDate: '2024-02-15',
        dueDate: '2024-02-15',
        nextBillingDate: '2024-02-15',
        lastPaidDate: '2024-01-15',
        category: 'subscription',
        type: 'subscription',
        status: 'active',
        autoRenew: true,
        reminderDays: [7, 3, 1],
        alertDaysBefore: [7, 3, 1],
        paymentMethod: 'Credit Card ending in 1234',
        vendor: 'Netflix Inc.',
        provider: 'Netflix Inc.',
        isPaid: false,
        createdAt: '2023-01-15T00:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z',
        userId: 'user_123',
    },
    {
        id: 'renewal_2',
        name: 'Car Insurance',
        title: 'Car Insurance',
        description: 'Auto insurance premium',
        amount: 1200,
        currency: 'USD',
        frequency: 'yearly',
        recurrence: 'yearly',
        nextDueDate: '2024-06-01',
        dueDate: '2024-06-01',
        nextBillingDate: '2024-06-01',
        lastPaidDate: '2023-06-01',
        category: 'insurance',
        type: 'insurance',
        status: 'upcoming',
        autoRenew: false,
        reminderDays: [30, 14, 7],
        alertDaysBefore: [30, 14, 7],
        paymentMethod: 'Bank Transfer',
        vendor: 'State Farm',
        provider: 'State Farm',
        isPaid: false,
        createdAt: '2023-06-01T00:00:00Z',
        updatedAt: '2023-06-01T15:20:00Z',
        userId: 'user_123',
    },
];

const generateId = () => `renewal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const fetchRenewals = async (): Promise<{ success: boolean; data?: Renewal[]; error?: string }> => {
    try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.RENEWALS);
        const renewals = stored ? JSON.parse(stored) : MOCK_RENEWALS;

        // Save mock data if not exists
        if (!stored) {
            await AsyncStorage.setItem(STORAGE_KEYS.RENEWALS, JSON.stringify(MOCK_RENEWALS));
        }

        return { success: true, data: renewals };
    } catch (error) {
        return { success: false, error: 'Failed to fetch renewals' };
    }
};

export const fetchRenewalById = async (renewalId: string): Promise<{ success: boolean; data?: Renewal; error?: string }> => {
    try {
        const renewalsResult = await fetchRenewals();
        if (!renewalsResult.success || !renewalsResult.data) {
            return { success: false, error: 'Failed to load renewals' };
        }

        const renewal = renewalsResult.data.find(r => r.id === renewalId);

        if (!renewal) {
            return { success: false, error: 'Renewal not found' };
        }

        return { success: true, data: renewal };
    } catch (error) {
        return { success: false, error: 'Failed to fetch renewal' };
    }
};

export const getRenewalStats = async (): Promise<{ success: boolean; data?: RenewalStats; error?: string }> => {
    try {
        const renewalsResult = await fetchRenewals();
        if (!renewalsResult.success || !renewalsResult.data) {
            return { success: false, error: 'Failed to load renewals' };
        }

        const renewals = renewalsResult.data;
        const activeRenewals = renewals.filter(r => r.status === 'active');

        // Calculate monthly total (convert all to monthly)
        const monthlyTotal = activeRenewals.reduce((total, renewal) => {
            let monthlyAmount = renewal.amount;
            switch (renewal.frequency) {
                case 'yearly':
                    monthlyAmount = renewal.amount / 12;
                    break;
                case 'quarterly':
                    monthlyAmount = renewal.amount / 3;
                    break;
                case 'weekly':
                    monthlyAmount = renewal.amount * 4.33; // average weeks per month
                    break;
                default:
                    monthlyAmount = renewal.amount;
            }
            return total + monthlyAmount;
        }, 0);

        const yearlyTotal = monthlyTotal * 12;

        // Calculate upcoming renewals (next 30 days)
        const now = new Date();
        const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const upcomingRenewals = activeRenewals.filter(renewal => {
            const dueDate = new Date(renewal.nextDueDate);
            return dueDate >= now && dueDate <= thirtyDaysFromNow;
        }).length;

        // Calculate overdue renewals
        const overdueRenewals = activeRenewals.filter(renewal => {
            const dueDate = new Date(renewal.nextDueDate);
            return dueDate < now;
        }).length;

        // Calculate counts by status
        const countByStatus = renewals.reduce((counts, renewal) => {
            counts[renewal.status] = (counts[renewal.status] || 0) + 1;
            return counts;
        }, {} as Record<string, number>);

        const stats: RenewalStats = {
            totalRenewals: renewals.length,
            activeRenewals: activeRenewals.length,
            monthlyTotal: Math.round(monthlyTotal * 100) / 100,
            yearlyTotal: Math.round(yearlyTotal * 100) / 100,
            upcomingRenewals,
            overdueRenewals,
            upcomingCount: upcomingRenewals,
            expiredCount: overdueRenewals,
            countByStatus,
        };

        return { success: true, data: stats };
    } catch (error) {
        return { success: false, error: 'Failed to calculate renewal stats' };
    }
};

export const markAsPaid = async (renewalId: string): Promise<{ success: boolean; data?: Renewal; error?: string }> => {
    try {
        const renewalsResult = await fetchRenewals();
        if (!renewalsResult.success || !renewalsResult.data) {
            return { success: false, error: 'Failed to load renewals' };
        }

        const renewals = renewalsResult.data;
        const renewalIndex = renewals.findIndex(r => r.id === renewalId);

        if (renewalIndex === -1) {
            return { success: false, error: 'Renewal not found' };
        }

        const renewal = renewals[renewalIndex];
        const now = new Date();

        // Calculate next due date based on frequency
        let nextDueDate = new Date(renewal.nextDueDate);
        switch (renewal.frequency) {
            case 'monthly':
                nextDueDate.setMonth(nextDueDate.getMonth() + 1);
                break;
            case 'quarterly':
                nextDueDate.setMonth(nextDueDate.getMonth() + 3);
                break;
            case 'yearly':
                nextDueDate.setFullYear(nextDueDate.getFullYear() + 1);
                break;
            case 'weekly':
                nextDueDate.setDate(nextDueDate.getDate() + 7);
                break;
        }

        renewals[renewalIndex] = {
            ...renewal,
            lastPaidDate: now.toISOString(),
            nextDueDate: nextDueDate.toISOString(),
            updatedAt: now.toISOString(),
        };

        await AsyncStorage.setItem(STORAGE_KEYS.RENEWALS, JSON.stringify(renewals));

        return { success: true, data: renewals[renewalIndex] };
    } catch (error) {
        return { success: false, error: 'Failed to mark renewal as paid' };
    }
};

export const deleteRenewal = async (renewalId: string): Promise<{ success: boolean; error?: string }> => {
    try {
        const renewalsResult = await fetchRenewals();
        if (!renewalsResult.success || !renewalsResult.data) {
            return { success: false, error: 'Failed to load renewals' };
        }

        const renewals = renewalsResult.data.filter(r => r.id !== renewalId);
        await AsyncStorage.setItem(STORAGE_KEYS.RENEWALS, JSON.stringify(renewals));

        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to delete renewal' };
    }
};

export const updateRenewal = async (renewalId: string, input: UpdateRenewalInput): Promise<{ success: boolean; data?: Renewal; error?: string }> => {
    try {
        const renewalsResult = await fetchRenewals();
        if (!renewalsResult.success || !renewalsResult.data) {
            return { success: false, error: 'Failed to load renewals' };
        }

        const renewals = renewalsResult.data;
        const renewalIndex = renewals.findIndex(r => r.id === renewalId);

        if (renewalIndex === -1) {
            return { success: false, error: 'Renewal not found' };
        }

        const updatedRenewal = {
            ...renewals[renewalIndex],
            ...input,
            updatedAt: new Date().toISOString(),
        };

        // Sync aliases
        if (input.title) updatedRenewal.name = input.title;
        if (input.name) updatedRenewal.title = input.name;
        if (input.provider) updatedRenewal.vendor = input.provider;
        if (input.vendor) updatedRenewal.provider = input.vendor;
        if (input.dueDate) updatedRenewal.nextDueDate = input.dueDate;
        if (input.nextDueDate) updatedRenewal.dueDate = input.nextDueDate;
        if (input.recurrence) updatedRenewal.frequency = input.recurrence;
        if (input.frequency) updatedRenewal.recurrence = input.frequency;
        if (input.alertDaysBefore) updatedRenewal.reminderDays = input.alertDaysBefore;
        if (input.reminderDays) updatedRenewal.alertDaysBefore = input.reminderDays;

        renewals[renewalIndex] = updatedRenewal;

        await AsyncStorage.setItem(STORAGE_KEYS.RENEWALS, JSON.stringify(renewals));

        return { success: true, data: renewals[renewalIndex] };
    } catch (error) {
        return { success: false, error: 'Failed to update renewal' };
    }
};

export const checkAlertsToSend = async (): Promise<{ success: boolean; data?: RenewalAlert[]; error?: string }> => {
    try {
        const renewalsResult = await fetchRenewals();
        if (!renewalsResult.success || !renewalsResult.data) {
            return { success: false, error: 'Failed to load renewals' };
        }

        const renewals = renewalsResult.data;
        const now = new Date();
        const alerts: RenewalAlert[] = [];

        renewals.forEach(renewal => {
            const dueDate = new Date(renewal.nextDueDate);
            const timeDiff = dueDate.getTime() - now.getTime();
            const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

            // Check if we should send alerts based on reminder days
            if (renewal.reminderDays.includes(daysRemaining) && daysRemaining >= 0) {
                const alert: RenewalAlert = {
                    id: `alert_${renewal.id}_${daysRemaining}`,
                    renewalId: renewal.id,
                    type: daysRemaining === 0 ? 'overdue' : 'upcoming',
                    message: `Your ${renewal.title} renewal is ${daysRemaining === 0 ? 'due today' : `due in ${daysRemaining} day${daysRemaining > 1 ? 's' : ''}`}`,
                    daysUntilDue: daysRemaining,
                    daysRemaining: daysRemaining,
                    dismissed: false,
                    createdAt: now.toISOString(),
                    title: renewal.title,
                    provider: renewal.provider,
                    amount: renewal.amount,
                    dueDate: renewal.nextDueDate,
                };
                alerts.push(alert);
            }
        });

        return { success: true, data: alerts };
    } catch (error) {
        return { success: false, error: 'Failed to check alerts' };
    }
};

export const muteAlerts = async (renewalId: string, muteUntilDate: string): Promise<{ success: boolean; error?: string }> => {
    try {
        // In a real implementation, this would update alert preferences
        // For now, we'll just simulate success
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to mute alerts' };
    }
};

export const unmuteAlerts = async (renewalId: string): Promise<{ success: boolean; error?: string }> => {
    try {
        // In a real implementation, this would update alert preferences
        // For now, we'll just simulate success
        return { success: true };
    } catch (error) {
        return { success: false, error: 'Failed to unmute alerts' };
    }
};