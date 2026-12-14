import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusPill } from '../components/StatusPill';
import { usePortal } from '../store/PortalContext';
import { COLORS } from '../theme/tokens';
import { Attachment } from '../types/portal';

export const ReviewTaskScreen: React.FC<{
  taskId: string;
  onBack: () => void;
  isDesktopWide?: boolean;
}> = ({ taskId, onBack, isDesktopWide = false }) => {
  const {
    tasks,
    projects,
    reviews,
    currentUser,
    submitCustomerReview,
    showToast,
  } = usePortal();

  const task = tasks.find((t) => t.id === taskId) || tasks[0];
  const project = projects.find((p) => p.id === task?.projectId);

  const [rating, setRating] = useState(4);
  const [opinion, setOpinion] = useState('');

  if (!task) return null;

  const canReview =
    currentUser?.role === 'customer' &&
    (task.status === 'Under Review' || task.status === 'Submitted');

  const pastCustomerReviews = reviews.filter(
    (r) => currentUser?.role === 'admin' || r.customerId === currentUser?.id
  );

  const handleDownload = (att: Attachment) => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const content = [
        `Sanctions Portal — Deliverable Preview`,
        `File: ${att.name} (${att.size})`,
        `Task: ${task.title}`,
        `Project: ${project?.name || 'Project'}`,
        `Uploaded By: ${att.uploadedBy}`,
        `Scope Summary: ${task.scope.summary}`,
      ].join('\n');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${att.name}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
    showToast(`Downloaded ${att.name}`);
  };

  const handleDecision = (decision: 'Approved' | 'Rework') => {
    submitCustomerReview(task.id, rating, opinion, decision);
    setOpinion('');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, isDesktopWide && styles.contentWide]}
      showsVerticalScrollIndicator={false}
    >
      {/* Screen Header */}
      <View style={styles.titleRow}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={18} color={COLORS.text900} />
        </Pressable>
        <Text style={styles.pageTitle}>Review Task</Text>
      </View>

      <View style={[styles.layoutGrid, isDesktopWide && styles.layoutGridWide]}>
        <View style={{ flex: 1.15, gap: 16 }}>
          {/* Task Summary Card (Exact Screen 4 match) */}
          <View style={styles.card}>
            <View style={styles.taskHeader}>
              <View style={styles.folderIcon}>
                <Ionicons name="folder-outline" size={24} color={COLORS.blue600} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <Text style={styles.projectSub}>
                  Project: {project?.name || 'Website Revamp'}
                </Text>
                <View style={{ marginTop: 8 }}>
                  <StatusPill status={task.status} />
                </View>
              </View>
            </View>

            {task.scope.summary ? (
              <View style={styles.scopeNote}>
                <Text style={styles.scopeLabel}>Approved Scope of Work</Text>
                <Text style={styles.scopeText}>{task.scope.summary}</Text>
              </View>
            ) : null}
          </View>

          {/* Work Submitted Files (Exact Screen 4 match) */}
          <View>
            <Text style={styles.sectionTitle}>Work Submitted</Text>
            <View style={{ gap: 10 }}>
              {task.attachments.length === 0 ? (
                <View style={styles.emptyFiles}>
                  <Text style={styles.emptyText}>No files uploaded yet for this task.</Text>
                </View>
              ) : (
                task.attachments.map((file) => (
                  <Pressable
                    key={file.id}
                    onPress={() => handleDownload(file)}
                    style={styles.fileCard}
                  >
                    <View style={styles.fileIconBox}>
                      <Ionicons
                        name={file.type === 'zip' ? 'archive-outline' : 'image-outline'}
                        size={20}
                        color={COLORS.blue600}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fileName} numberOfLines={1}>
                        {file.name}
                      </Text>
                      <Text style={styles.fileSize}>{file.size}</Text>
                    </View>
                    <Ionicons name="download-outline" size={20} color={COLORS.blue600} />
                  </Pressable>
                ))
              )}
            </View>
          </View>
        </View>

        {/* Your Review Section (Exact Screen 4 match) */}
        <View style={{ flex: 1, gap: 16 }}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Your Review</Text>

            {/* 5-Star Rating */}
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable key={star} onPress={() => setRating(star)} hitSlop={6}>
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={28}
                    color={star <= rating ? '#F59E0B' : '#94A3B8'}
                  />
                </Pressable>
              ))}
            </View>

            <TextInput
              value={opinion}
              onChangeText={setOpinion}
              placeholder="Share your opinion or feedback..."
              placeholderTextColor={COLORS.text400}
              multiline
              numberOfLines={4}
              editable={canReview}
              style={styles.textArea}
            />

            {canReview ? (
              <View style={{ gap: 10, marginTop: 14 }}>
                <Pressable
                  onPress={() => handleDecision('Approved')}
                  style={styles.approveBtn}
                >
                  <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                  <Text style={styles.approveBtnText}>Approve Work</Text>
                </Pressable>

                <Pressable
                  onPress={() => handleDecision('Rework')}
                  style={styles.reworkBtn}
                >
                  <Ionicons name="refresh" size={17} color={COLORS.blue600} />
                  <Text style={styles.reworkBtnText}>Request Changes</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.readOnlyInfo}>
                <Ionicons name="information-circle-outline" size={18} color={COLORS.blue600} />
                <Text style={styles.readOnlyText}>
                  {task.latestReview
                    ? `Latest Review: ${task.latestReview.decision} (${task.latestReview.rating}★) — "${task.latestReview.opinion}"`
                    : `Task is currently "${task.status}". Customer review unlocks once Admin forwards submission.`}
                </Text>
              </View>
            )}
          </View>

          {/* Past Reviews History */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Past Review History</Text>
            <View style={{ gap: 10 }}>
              {pastCustomerReviews.slice(0, 4).map((rev) => (
                <View key={rev.id} style={styles.historyRow}>
                  <View style={styles.historyTop}>
                    <Text style={styles.historyTask}>{rev.taskTitle}</Text>
                    <Text style={styles.historyStars}>{'★'.repeat(rev.rating)}</Text>
                  </View>
                  <Text style={styles.historyOpinion}>{rev.opinion}</Text>
                  <Text style={styles.historyMeta}>
                    {rev.projectName} • {rev.decision}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
    gap: 14,
  },
  contentWide: {
    padding: 26,
    maxWidth: 1180,
    width: '100%',
    alignSelf: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text900,
    letterSpacing: -0.4,
  },
  layoutGrid: {
    gap: 16,
  },
  layoutGridWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  taskHeader: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  folderIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text900,
  },
  projectSub: {
    fontSize: 13,
    color: COLORS.text500,
    marginTop: 2,
  },
  scopeNote: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  scopeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text500,
  },
  scopeText: {
    fontSize: 13,
    color: COLORS.text700,
    marginTop: 4,
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.text900,
    marginBottom: 10,
  },
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fileIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.text900,
  },
  fileSize: {
    fontSize: 11.5,
    color: COLORS.text500,
    marginTop: 2,
  },
  emptyFiles: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.text500,
    textAlign: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginVertical: 8,
  },
  textArea: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    minHeight: 88,
    textAlignVertical: 'top',
    fontSize: 13.5,
    color: COLORS.text900,
    backgroundColor: '#FAFCFF',
  },
  approveBtn: {
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.blue600,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  approveBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  reworkBtn: {
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: COLORS.blue600,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reworkBtnText: {
    color: COLORS.blue600,
    fontSize: 14,
    fontWeight: '700',
  },
  readOnlyInfo: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.blue50,
    padding: 12,
    borderRadius: 12,
  },
  readOnlyText: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.blue700,
    lineHeight: 18,
    fontWeight: '600',
  },
  historyRow: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyTask: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text900,
  },
  historyStars: {
    fontSize: 13,
    color: '#F59E0B',
  },
  historyOpinion: {
    fontSize: 12.5,
    color: COLORS.text700,
    marginTop: 4,
  },
  historyMeta: {
    fontSize: 11,
    color: COLORS.text500,
    marginTop: 4,
  },
});
