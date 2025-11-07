import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState, AppDispatch } from '../../../../store';
import {
  fetchApprovalRequests,
  respondToApprovalRequest,
  createApprovalRequest,
} from '../../store/sharedWalletSlice';
import { BudgetApprovalRequest, SharedTransaction } from '../../types/sharedWallet';
import { SharedWalletService } from '../../services/sharedWalletService';
import { useI18n } from '@/i18n/hooks';

interface ApprovalWorkflowProps {
  familyId: string;
  walletId: string;
  currentUserId: string;
  onClose: () => void;
}

export const ApprovalWorkflow: React.FC<ApprovalWorkflowProps> = ({
  familyId,
  walletId,
  currentUserId,
  onClose,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { approvalRequests, currentWallet, isLoading } = useSelector(
    (state: RootState) => state.sharedWallet
  );
  const { t } = useI18n();

  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<BudgetApprovalRequest | null>(null);
  const [responseComment, setResponseComment] = useState('');

  useEffect(() => {
    loadApprovalRequests();
  }, [familyId, walletId]);

  const loadApprovalRequests = async () => {
    try {
      await dispatch(fetchApprovalRequests({ familyId, walletId }) as any).unwrap();
    } catch (error) {
      console.error('Failed to load approval requests:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadApprovalRequests();
    setRefreshing(false);
  };

  const handleApprove = async (requestId: string, comment?: string) => {
    try {
      await dispatch(
        respondToApprovalRequest({
          familyId,
          walletId,
          requestId,
          response: 'approved',
          comment,
        }) as any
      ).unwrap();

      Alert.alert(
        t('common:success', 'Success'),
        t('budget:sharedWallet.approvalWorkflow.success.approved')
      );
      setSelectedRequest(null);
      setResponseComment('');
    } catch (error) {
      console.error('Failed to approve request:', error);
      Alert.alert(
        t('common:error', 'Error'),
        t('budget:sharedWallet.approvalWorkflow.errors.approveFailed')
      );
    }
  };

  const handleReject = async (requestId: string, comment?: string) => {
    try {
      await dispatch(
        respondToApprovalRequest({
          familyId,
          walletId,
          requestId,
          response: 'rejected',
          comment,
        }) as any
      ).unwrap();

      Alert.alert(
        t('common:success', 'Success'),
        t('budget:sharedWallet.approvalWorkflow.success.rejected')
      );
      setSelectedRequest(null);
      setResponseComment('');
    } catch (error) {
      console.error('Failed to reject request:', error);
      Alert.alert(
        t('common:error', 'Error'),
        t('budget:sharedWallet.approvalWorkflow.errors.rejectFailed')
      );
    }
  };

  const canUserRespond = (request: BudgetApprovalRequest): boolean => {
    // User can respond if they are an approver and haven't responded yet
    return (
      request.approvers.includes(currentUserId) &&
      !request.responses.some(r => r.userId === currentUserId)
    );
  };

  const getUserResponse = (request: BudgetApprovalRequest) => {
    return request.responses.find(r => r.userId === currentUserId);
  };

  const getRequestStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#f59e0b';
      case 'approved':
        return '#10b981';
      case 'rejected':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getRequestStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return 'time-outline';
      case 'approved':
        return 'checkmark-circle';
      case 'rejected':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const renderApprovalRequestCard = (request: BudgetApprovalRequest) => {
    const statusColor = getRequestStatusColor(request.status);
    const statusIcon = getRequestStatusIcon(request.status);
    const userResponse = getUserResponse(request);
    const canRespond = canUserRespond(request);

    return (
      <TouchableOpacity
        key={request.id}
        style={[styles.requestCard, { borderLeftColor: statusColor }]}
        onPress={() => setSelectedRequest(request)}
        activeOpacity={0.7}
      >
        <View style={styles.requestHeader}>
          <View style={styles.requestInfo}>
            <Text style={styles.requestAmount}>
              {SharedWalletService.formatCurrency(request.amount, currentWallet?.currency || 'USD')}
            </Text>
            <Text style={styles.requestCategory}>{request.category}</Text>
          </View>
          <View style={styles.requestStatus}>
            <Ionicons name={statusIcon as any} size={20} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {t(`budget:sharedWallet.approvalWorkflow.status.${request.status}`)}
            </Text>
          </View>
        </View>

        <Text style={styles.requestDescription}>{request.description}</Text>

        <View style={styles.requestDetails}>
          <Text style={styles.requestedBy}>
            {t('budget:sharedWallet.approvalWorkflow.labels.requestedBy', { name: request.requestedByName })}
          </Text>
          <Text style={styles.requestDate}>
            {new Date(request.createdAt).toLocaleDateString()}
          </Text>
        </View>

        {request.reason && (
          <View style={styles.reasonContainer}>
            <Text style={styles.reasonLabel}>
              {t('budget:sharedWallet.approvalWorkflow.labels.reason')}
            </Text>
            <Text style={styles.reasonText}>{request.reason}</Text>
          </View>
        )}

        <View style={styles.approvalProgress}>
          <Text style={styles.approvalLabel}>
            {t('budget:sharedWallet.approvalWorkflow.labels.approvals', {
              approved: request.responses.filter(r => r.status === 'approved').length,
              total: request.approvers.length
            })}
          </Text>

          {userResponse && (
            <View style={styles.userResponseBadge}>
              <Ionicons
                name={userResponse.status === 'approved' ? 'checkmark' : 'close'}
                size={12}
                color="#ffffff"
              />
              <Text style={styles.userResponseText}>
                {t(`budget:sharedWallet.approvalWorkflow.status.user${userResponse.status === 'approved' ? 'Approved' : 'Rejected'}`)}
              </Text>
            </View>
          )}

          {canRespond && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>
                {t('budget:sharedWallet.approvalWorkflow.status.awaitingResponse')}
              </Text>
            </View>
          )}
        </View>

        {request.expiresAt && (
          <Text style={styles.expiryText}>
            {t('budget:sharedWallet.approvalWorkflow.labels.expires', {
              date: new Date(request.expiresAt).toLocaleDateString()
            })}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  const renderRequestDetail = () => {
    if (!selectedRequest) return null;

    const canRespond = canUserRespond(selectedRequest);
    const userResponse = getUserResponse(selectedRequest);

    return (
      <View style={styles.detailModal}>
        <View style={styles.detailHeader}>
          <TouchableOpacity
            onPress={() => setSelectedRequest(null)}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#6b7280" />
          </TouchableOpacity>
          <Text style={styles.detailTitle}>
            {t('budget:sharedWallet.approvalWorkflow.detailTitle')}
          </Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.detailContent}>
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>
              {t('budget:sharedWallet.approvalWorkflow.sections.transactionDetails')}
            </Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {t('budget:sharedWallet.approvalWorkflow.labels.amount')}
              </Text>
              <Text style={styles.detailValue}>
                {SharedWalletService.formatCurrency(
                  selectedRequest.amount,
                  currentWallet?.currency || 'USD'
                )}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {t('budget:sharedWallet.approvalWorkflow.labels.category')}
              </Text>
              <Text style={styles.detailValue}>{selectedRequest.category}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {t('budget:sharedWallet.approvalWorkflow.labels.description')}
              </Text>
              <Text style={styles.detailValue}>{selectedRequest.description}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {t('budget:sharedWallet.approvalWorkflow.labels.requestedBy', { name: '' }).replace(' ', '')}:
              </Text>
              <Text style={styles.detailValue}>{selectedRequest.requestedByName}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {t('budget:sharedWallet.approvalWorkflow.labels.date')}
              </Text>
              <Text style={styles.detailValue}>
                {new Date(selectedRequest.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>

          {selectedRequest.reason && (
            <View style={styles.detailSection}>
              <Text style={styles.detailSectionTitle}>
                {t('budget:sharedWallet.approvalWorkflow.labels.reason').replace(':', '')}
              </Text>
              <Text style={styles.reasonDetailText}>{selectedRequest.reason}</Text>
            </View>
          )}

          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>
              {t('budget:sharedWallet.approvalWorkflow.sections.approvalStatus')}
            </Text>
            {selectedRequest.responses.map(response => (
              <View key={response.userId} style={styles.responseItem}>
                <View style={styles.responseInfo}>
                  <Text style={styles.responseName}>{response.userName}</Text>
                  <Text
                    style={[
                      styles.responseStatus,
                      {
                        color:
                          response.status === 'approved' ? '#10b981' : '#ef4444',
                      },
                    ]}
                  >
                    {t(`budget:sharedWallet.approvalWorkflow.status.${response.status}`)}
                  </Text>
                </View>
                {response.comment && (
                  <Text style={styles.responseComment}>{response.comment}</Text>
                )}
                <Text style={styles.responseDate}>
                  {new Date(response.timestamp).toLocaleDateString()}
                </Text>
              </View>
            ))}

            {selectedRequest.approvers
              .filter(approverId => !selectedRequest.responses.some(r => r.userId === approverId))
              .map(approverId => {
                const participant = currentWallet?.participants.find((p: any) => p.userId === approverId);
                return (
                  <View key={approverId} style={styles.responseItem}>
                    <View style={styles.responseInfo}>
                      <Text style={styles.responseName}>
                        {participant?.userName || t('budget:sharedWallet.approvalWorkflow.unknownUser')}
                      </Text>
                      <Text style={[styles.responseStatus, { color: '#f59e0b' }]}>
                        {t('budget:sharedWallet.approvalWorkflow.status.pending')}
                      </Text>
                    </View>
                  </View>
                );
              })}
          </View>

          {canRespond && (
            <View style={styles.detailSection}>
              <Text style={styles.detailSectionTitle}>
                {t('budget:sharedWallet.approvalWorkflow.sections.yourResponse')}
              </Text>
              <TextInput
                style={styles.commentInput}
                value={responseComment}
                onChangeText={setResponseComment}
                placeholder={t('budget:sharedWallet.approvalWorkflow.inputs.commentPlaceholder')}
                multiline
                numberOfLines={3}
              />
            </View>
          )}
        </ScrollView>

        {canRespond && (
          <View style={styles.detailFooter}>
            <TouchableOpacity
              style={styles.rejectButton}
              onPress={() => handleReject(selectedRequest.id, responseComment)}
            >
              <Text style={styles.rejectButtonText}>
                {t('budget:sharedWallet.approvalWorkflow.buttons.reject')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.approveButton}
              onPress={() => handleApprove(selectedRequest.id, responseComment)}
            >
              <Text style={styles.approveButtonText}>
                {t('budget:sharedWallet.approvalWorkflow.buttons.approve')}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {userResponse && (
          <View style={styles.alreadyRespondedFooter}>
            <Text style={styles.alreadyRespondedText}>
              {t('budget:sharedWallet.approvalWorkflow.status.alreadyResponded', {
                status: userResponse.status
              })}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const pendingRequests = approvalRequests.filter((r: any) => r.status === 'pending');
  const historyRequests = approvalRequests.filter((r: any) => r.status !== 'pending');

  if (selectedRequest) {
    return renderRequestDetail();
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
        <Text style={styles.title}>
          {t('budget:sharedWallet.approvalWorkflow.title')}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'pending' && styles.activeTab]}
          onPress={() => setActiveTab('pending')}
        >
          <Text style={[styles.tabText, activeTab === 'pending' && styles.activeTabText]}>
            {t('budget:sharedWallet.approvalWorkflow.tabs.pending', { count: pendingRequests.length })}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'history' && styles.activeTab]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
            {t('budget:sharedWallet.approvalWorkflow.tabs.history', { count: historyRequests.length })}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {activeTab === 'pending' ? (
          pendingRequests.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="checkmark-circle-outline" size={64} color="#9ca3af" />
              <Text style={styles.emptyTitle}>
                {t('budget:sharedWallet.approvalWorkflow.emptyStates.noPendingTitle')}
              </Text>
              <Text style={styles.emptyMessage}>
                {t('budget:sharedWallet.approvalWorkflow.emptyStates.noPendingMessage')}
              </Text>
            </View>
          ) : (
            <View style={styles.requestsList}>
              {pendingRequests.map(renderApprovalRequestCard)}
            </View>
          )
        ) : historyRequests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="time-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyTitle}>
              {t('budget:sharedWallet.approvalWorkflow.emptyStates.noHistoryTitle')}
            </Text>
            <Text style={styles.emptyMessage}>
              {t('budget:sharedWallet.approvalWorkflow.emptyStates.noHistoryMessage')}
            </Text>
          </View>
        ) : (
          <View style={styles.requestsList}>
            {historyRequests.map(renderApprovalRequestCard)}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  placeholder: {
    width: 32,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#3b82f6',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  activeTabText: {
    color: '#3b82f6',
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  requestsList: {
    padding: 16,
  },
  requestCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  requestInfo: {
    flex: 1,
  },
  requestAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  requestCategory: {
    fontSize: 14,
    color: '#6b7280',
  },
  requestStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  requestDescription: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 12,
  },
  requestDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  requestedBy: {
    fontSize: 14,
    color: '#6b7280',
  },
  requestDate: {
    fontSize: 14,
    color: '#6b7280',
  },
  reasonContainer: {
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  reasonLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 14,
    color: '#111827',
  },
  approvalProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  approvalLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 12,
  },
  userResponseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10b981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  userResponseText: {
    fontSize: 12,
    color: '#ffffff',
    marginLeft: 4,
  },
  pendingBadge: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingText: {
    fontSize: 12,
    color: '#ffffff',
  },
  expiryText: {
    fontSize: 12,
    color: '#ef4444',
    fontStyle: 'italic',
  },
  detailModal: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 4,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  detailContent: {
    flex: 1,
  },
  detailSection: {
    backgroundColor: '#ffffff',
    padding: 20,
    marginBottom: 16,
  },
  detailSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    flex: 2,
    textAlign: 'right',
  },
  reasonDetailText: {
    fontSize: 16,
    color: '#111827',
    lineHeight: 24,
  },
  responseItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  responseInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  responseName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  responseStatus: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  responseComment: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
    fontStyle: 'italic',
  },
  responseDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#ffffff',
    height: 80,
    textAlignVertical: 'top',
  },
  detailFooter: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#ef4444',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  rejectButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  approveButton: {
    flex: 1,
    backgroundColor: '#10b981',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  approveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  alreadyRespondedFooter: {
    padding: 20,
    backgroundColor: '#f3f4f6',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    alignItems: 'center',
  },
  alreadyRespondedText: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
  },
});