import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Flag, XCircle } from 'lucide-react';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminSectionNav } from '../../components/admin/AdminSectionNav';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Textarea } from '../../components/forms/Textarea';
import type { ModerationReport, ModerationReportStatus } from '../../types/prompt3';

const REPORT_BADGE: Record<ModerationReportStatus, 'warning' | 'primary' | 'success' | 'neutral'> = {
  Pending: 'warning',
  'Under Review': 'primary',
  Resolved: 'success',
  Dismissed: 'neutral',
};

export const AdminReportsPage: React.FC = () => {
  useDocumentTitle('Reports & Moderation (Demo)');
  const { adminReports, updateReportStatus } = usePrompt3();
  const { showToast } = useToast();

  const [selectedReport, setSelectedReport] = useState<ModerationReport | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');

  const openReview = (report: ModerationReport) => {
    setSelectedReport(report);
    setResolutionNote(report.resolutionNote ?? '');
  };

  const applyAction = (status: ModerationReportStatus) => {
    if (!selectedReport) return;
    updateReportStatus(
      selectedReport.id,
      status,
      resolutionNote.trim() || `Marked as ${status} in local demo preview.`
    );
    showToast({
      title: `Report ${status.toLowerCase()} (Demo)`,
      description: `Ticket ${selectedReport.id} updated in session state.`,
      type: status === 'Resolved' ? 'success' : 'info',
    });
    setSelectedReport(null);
  };

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
          Platform Administration (Demo)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Reports &amp; Moderation
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Inspect submitted demo flags, open case details, and simulate resolve or dismiss actions.
        </p>
      </section>

      <AdminSectionNav />

      <div className="space-y-4">
        {adminReports.map((report) => (
          <Card key={report.id} padding="md" className="space-y-3">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={REPORT_BADGE[report.status]}>{report.status}</Badge>
                  <Badge variant="neutral">{report.category}</Badge>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {report.id}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
                  {report.summary}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Related election:{' '}
                  <Link
                    to={`/election/${report.electionId}`}
                    className="font-medium text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                  >
                    {report.electionTitle}
                  </Link>{' '}
                  · Reported by {report.reportedBy} on {report.submittedAt}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => openReview(report)}
                >
                  Review
                </Button>
                {report.status !== 'Resolved' && report.status !== 'Dismissed' && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => {
                        updateReportStatus(report.id, 'Resolved', 'Resolved in demo moderation queue.');
                        showToast({ title: 'Report resolved (Demo)', type: 'success' });
                      }}
                      className="text-[#059669] dark:text-[#34D399]"
                    >
                      Resolve
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<XCircle className="h-3.5 w-3.5" aria-hidden="true" />}
                      onClick={() => {
                        updateReportStatus(report.id, 'Dismissed', 'Dismissed in demo moderation queue.');
                        showToast({ title: 'Report dismissed (Demo)', type: 'info' });
                      }}
                    >
                      Dismiss
                    </Button>
                  </>
                )}
              </div>
            </div>
            {report.resolutionNote && (
              <p className="text-xs text-slate-600 dark:text-slate-300 bg-[#F4F6FB] dark:bg-[#0F1526] rounded-lg px-3 py-2">
                <strong>Resolution note:</strong> {report.resolutionNote}
              </p>
            )}
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title={selectedReport ? `Review Report ${selectedReport.id}` : 'Review Report'}
        description={selectedReport?.category}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => applyAction('Dismissed')}>
              Dismiss Report
            </Button>
            <Button variant="primary" onClick={() => applyAction('Resolved')}>
              Mark Resolved
            </Button>
          </>
        }
      >
        {selectedReport && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Flag className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
              <span>{selectedReport.electionTitle}</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {selectedReport.details}
            </p>
            <Textarea
              label="Resolution Note (Demo)"
              rows={3}
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
              placeholder="Document the moderation decision for the demo audit view..."
            />
          </div>
        )}
      </Modal>
    </div>
  );
};
