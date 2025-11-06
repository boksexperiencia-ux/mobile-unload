import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@/utils/navigation';
import { Card, CardHeader, CardContent } from '../ui/Card';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import { useI18n } from '@/i18n/hooks';

export function FamilyWidget() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useI18n();
  const { family, members } = useAppSelector(state => state.family);
  
  const onlineMembers = members.filter((m: any) => m.isOnline).length;
  const totalMembers = members.length;
  
  // Get recent activity (simplified for now)
  const recentActivities = [
    { member: 'Mom', action: 'completed a mission', time: '2h ago' },
    { member: 'Alex', action: 'earned 50 XP', time: '4h ago' },
  ];

  const handlePress = () => {
    navigation.navigate('Family' as never);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Card style={styles.container}>
        <CardHeader>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              {t('dashboard:family.title', 'Family')}
            </Text>
            <View style={[styles.badge, { backgroundColor: '#8B5CF6' }]}>
              <Text style={styles.badgeText}>{onlineMembers}/{totalMembers}</Text>
            </View>
          </View>
        </CardHeader>

        <CardContent>
          <View style={styles.familyInfo}>
            <Text style={[styles.familyName, { color: colors.foreground }]}>
              {family?.name || t('dashboard:family.myFamily', 'My Family')}
            </Text>
            <Text style={[styles.membersText, { color: colors.mutedForeground }]}>
              {t('dashboard:family.membersOnline', {
                online: onlineMembers,
                total: totalMembers,
                count: totalMembers,
                defaultValue: `${onlineMembers} of ${totalMembers} member${totalMembers !== 1 ? 's' : ''} online`
              })}
            </Text>
          </View>
          
          <View style={styles.membersSection}>
            <View style={styles.membersList}>
              {members.slice(0, 4).map((member: any, index: number) => (
                <View key={member.id} style={styles.memberItem}>
                  <View style={[
                    styles.memberAvatar,
                    { backgroundColor: member.isOnline ? '#10B981' : colors.border }
                  ]}>
                    <Text style={styles.memberInitial}>
                      {member.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={[
                    styles.onlineIndicator,
                    { backgroundColor: member.isOnline ? '#10B981' : '#6B7280' }
                  ]} />
                </View>
              ))}
              {totalMembers > 4 && (
                <View style={[styles.memberAvatar, { backgroundColor: colors.border }]}>
                  <Text style={[styles.memberInitial, { color: colors.mutedForeground }]}>
                    +{totalMembers - 4}
                  </Text>
                </View>
              )}
            </View>
          </View>
          
          {recentActivities.length > 0 && (
            <View style={styles.activitySection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {t('dashboard:family.recentActivity', 'Recent Activity')}
              </Text>
              <View style={styles.activitiesList}>
                {recentActivities.slice(0, 2).map((activity, index) => (
                  <View key={index} style={styles.activityItem}>
                    <Text style={[styles.activityText, { color: colors.mutedForeground }]} numberOfLines={1}>
                      <Text style={{ fontWeight: '600' }}>{activity.member}</Text> {activity.action}
                    </Text>
                    <Text style={[styles.activityTime, { color: colors.mutedForeground }]}>
                      {activity.time}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </CardContent>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  familyInfo: {
    marginBottom: 12,
    alignItems: 'center',
  },
  familyName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  membersText: {
    fontSize: 12,
  },
  membersSection: {
    marginBottom: 12,
  },
  membersList: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  memberItem: {
    position: 'relative',
  },
  memberAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberInitial: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: 'white',
  },
  activitySection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  activitiesList: {
    gap: 4,
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activityText: {
    fontSize: 11,
    flex: 1,
    marginRight: 8,
  },
  activityTime: {
    fontSize: 10,
  },
});
export default FamilyWidget;
