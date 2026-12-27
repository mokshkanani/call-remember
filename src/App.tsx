import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type {
  ActiveCallSession,
  ActiveView,
  ActivityItem,
  ActivityType,
  AppSettings,
  CallOutcome,
  CrmState,
  IncomingCallRequest,
  Lead,
  LeadLanguage,
  PipelineStage,
  Sentiment,
} from './types';
import { analyzeConversationText, parseDiarizedTurns, type AnalyzedSummary } from './utils/aiSummary';
import { createId, generateNextLeadCode, getTodayIsoDate } from './utils/format';
import { FOLLOW_UP_PRESET_LABELS, type FollowUpPreset } from './utils/followUpTemplates';
import { computeLeadPriority } from './utils/priority';
import { clearCrmState, getSeedState, loadCrmState, saveCrmState } from './utils/storage';
import { ActiveCallDrawer } from './components/ActiveCallDrawer';
import { AnalyticsView } from './components/AnalyticsView';
import { CallQueueView } from './components/CallQueueView';
import { CommandPalette } from './components/CommandPalette';
import { DashboardView } from './components/DashboardView';
import { FollowUpModal } from './components/FollowUpModal';
import { IncomingCallOverlay } from './components/IncomingCallOverlay';
import { LeadDetailView } from './components/LeadDetailView';
import { LogActivityModal } from './components/LogActivityModal';
import { NewLeadModal } from './components/NewLeadModal';
import { PipelineView } from './components/PipelineView';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';

export function App() {
  const [state, setState] = useState<CrmState>(() => loadCrmState());
  const [activeView, setActiveView] = useState<ActiveView>('lead');
  const [selectedLeadId, setSelectedLeadId] = useState<string>(
    () => loadCrmState().leads[0]?.id ?? 'lead-ld-0009'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [newLeadOpen, setNewLeadOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [followUpLeadId, setFollowUpLeadId] = useState<string | null>(null);
  const [logActivityLeadId, setLogActivityLeadId] = useState<string | null>(null);
  const [incomingCall, setIncomingCall] = useState<IncomingCallRequest | null>(null);
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist CRM state to localStorage cleanly
  useEffect(() => {
    const res = saveCrmState(state);
    if (!res.ok && res.error) {
      showToast(res.error);
    }
  }, [state, showToast]);

  const selectedLead = useMemo(
    () => state.leads.find((l) => l.id === selectedLeadId) ?? state.leads[0] ?? null,
    [state.leads, selectedLeadId]
  );

  const incomingLead = useMemo(
    () => (incomingCall?.leadId ? state.leads.find((l) => l.id === incomingCall.leadId) ?? null : null),
    [incomingCall, state.leads]
  );

  const activeCallLead = useMemo(
    () => (activeCall ? state.leads.find((l) => l.id === activeCall.leadId) ?? null : null),
    [activeCall, state.leads]
  );

  const followUpLead = useMemo(
    () => (followUpLeadId ? state.leads.find((l) => l.id === followUpLeadId) ?? null : null),
    [followUpLeadId, state.leads]
  );

  const logActivityLead = useMemo(
    () => (logActivityLeadId ? state.leads.find((l) => l.id === logActivityLeadId) ?? null : null),
    [logActivityLeadId, state.leads]
  );

  const missedCount = useMemo(
    () =>
      state.leads.filter((l) => {
        const latest = l.activities.find((a) => a.type === 'call_in' || a.type === 'call_out');
        return latest?.outcome === 'Missed';
      }).length,
    [state.leads]
  );

  const queueCount = useMemo(
    () => state.leads.filter((l) => computeLeadPriority(l).score >= 50).length,
    [state.leads]
  );

  const mutateLead = useCallback((leadId: string, updater: (lead: Lead) => Lead) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? updater(l) : l)),
    }));
  }, []);

  const triggerSimulateCall = useCallback(
    (leadId?: string) => {
      const target =
        (leadId ? state.leads.find((l) => l.id === leadId) : null) ??
        state.leads[0];
      if (!target) return;
      setIncomingCall({
        leadId: target.id,
        phone: target.phone,
        callerLabel: target.name,
        ringStartedAtMs: Date.now(),
      });
    },
    [state.leads]
  );

  const triggerUnknownCall = useCallback(() => {
    const suffix = String(Math.floor(10000 + Math.random() * 89999));
    setIncomingCall({
      leadId: null,
      phone: `+91 98250 ${suffix}`,
      callerLabel: 'Unknown Caller',
      ringStartedAtMs: Date.now(),
    });
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
        return;
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
        setNewLeadOpen(false);
        setSettingsOpen(false);
        setFollowUpLeadId(null);
        setLogActivityLeadId(null);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'c') {
        if (!incomingCall && !activeCall) {
          triggerSimulateCall(selectedLead?.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [incomingCall, activeCall, selectedLead?.id, triggerSimulateCall]);

  const createLeadFromPhone = useCallback(
    (phone: string, initialNote?: string): Lead => {
      const nowIso = new Date().toISOString();
      const code = generateNextLeadCode(state.leads.map((l) => l.code));
      const newLead: Lead = {
        id: `lead-${createId()}`,
        code,
        name: `Caller ${phone.slice(-4)}`,
        company: 'New Phone Inquiry',
        phone,
        email: '',
        city: 'India',
        stage: 'New',
        owner: state.settings.defaultOwner,
        language: state.settings.defaultLanguage,
        quoteAmount: null,
        paidAmount: 0,
        dueAmount: 0,
        dealValue: 25000,
        dealSourceLabel: 'phone call',
        sentiment: 'Warm',
        tags: ['Auto-Captured'],
        nextFollowUpDate: getTodayIsoDate(),
        lastConversationAt: nowIso,
        lastConversationSummary: initialNote
          ? [initialNote]
          : ['Auto-created from incoming caller ID. Update name & requirements after call.'],
        attribution: {
          source: 'Inbound Phone Call',
          campaign: 'Auto-Capture Caller ID',
          adset: '—',
          ad: '—',
          form: 'Auto-created from Call Log',
          createdAt: nowIso,
          firstContactAt: nowIso,
        },
        tasks: [],
        activities: [
          {
            id: createId(),
            type: 'created',
            timestamp: nowIso,
            title: 'Lead created from Phone call',
          },
        ],
      };
      setState((prev) => ({
        ...prev,
        leads: [newLead, ...prev.leads],
      }));
      return newLead;
    },
    [state.leads, state.settings.defaultLanguage, state.settings.defaultOwner]
  );

  const handleOpenLead = (leadId: string) => {
    setSelectedLeadId(leadId);
    setActiveView('lead');
  };

  const handleChangeStage = (leadId: string, stage: PipelineStage) => {
    mutateLead(leadId, (lead) => {
      if (lead.stage === stage) return lead;
      const act: ActivityItem = {
        id: createId(),
        type: 'stage_change',
        timestamp: new Date().toISOString(),
        title: `Stage moved from ${lead.stage} to ${stage}`,
      };
      return {
        ...lead,
        stage,
        activities: [act, ...lead.activities],
      };
    });
    showToast(`Stage updated to ${stage}.`);
  };

  const handleUpdateLead = (leadId: string, patch: Partial<Lead>) => {
    mutateLead(leadId, (lead) => ({ ...lead, ...patch }));
  };

  const handleToggleTask = (leadId: string, taskId: string) => {
    mutateLead(leadId, (lead) => ({
      ...lead,
      tasks: lead.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  };

  const handleAddTask = (leadId: string, title: string, dueDate: string) => {
    mutateLead(leadId, (lead) => ({
      ...lead,
      tasks: [
        { id: createId(), title, dueDate: dueDate || getTodayIsoDate(), done: false },
        ...lead.tasks,
      ],
    }));
    showToast('Follow-up task added.');
  };

  const handleDeleteTask = (leadId: string, taskId: string) => {
    mutateLead(leadId, (lead) => ({
      ...lead,
      tasks: lead.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleIncomingAnswer = () => {
    if (!incomingCall) return;
    let targetLeadId = incomingCall.leadId;
    if (!targetLeadId) {
      const created = createLeadFromPhone(incomingCall.phone);
      targetLeadId = created.id;
      showToast(`Auto-created ${created.code} for unknown caller!`);
    }
    setIncomingCall(null);
    setSelectedLeadId(targetLeadId);
    setActiveView('lead');
    setActiveCall({
      leadId: targetLeadId,
      direction: 'inbound',
      startedAtMs: Date.now(),
      muted: false,
      onHold: false,
      notes: '',
      selectedTags: [],
      liveTranscript: [],
    });
  };

  const handleIncomingDecline = () => {
    if (!incomingCall) return;
    if (incomingCall.leadId) {
      const id = incomingCall.leadId;
      mutateLead(id, (lead) => ({
        ...lead,
        activities: [
          {
            id: createId(),
            type: 'call_in',
            timestamp: new Date().toISOString(),
            title: 'received a call',
            outcome: 'No answer',
            durationSec: 0,
          },
          ...lead.activities,
        ],
      }));
      showToast('Declined call logged as "No answer".');
    } else {
      const created = createLeadFromPhone(
        incomingCall.phone,
        'Missed unknown call — callback required.'
      );
      mutateLead(created.id, (lead) => ({
        ...lead,
        activities: [
          {
            id: createId(),
            type: 'call_in',
            timestamp: new Date().toISOString(),
            title: 'received a call',
            outcome: 'Missed',
            durationSec: 0,
          },
          ...lead.activities,
        ],
      }));
      showToast(`Auto-created ${created.code} from missed call!`);
    }
    setIncomingCall(null);
  };

  const handleCreateAndOpenUnknown = () => {
    if (!incomingCall) return;
    const created = createLeadFromPhone(incomingCall.phone);
    setIncomingCall(null);
    setSelectedLeadId(created.id);
    setActiveView('lead');
    showToast(`Created ${created.code} (${created.phone}).`);
  };

  const handleStartOutboundCall = (leadId: string) => {
    if (activeCall) {
      showToast('End the current active call before starting a new one.');
      return;
    }
    setSelectedLeadId(leadId);
    setActiveView('lead');
    setActiveCall({
      leadId,
      direction: 'outbound',
      startedAtMs: Date.now(),
      muted: false,
      onHold: false,
      notes: '',
      selectedTags: [],
      liveTranscript: [],
    });
  };

  const handleEndActiveCall = (durationSec: number) => {
    if (!activeCall) return;
    const leadId = activeCall.leadId;
    const combinedText = [
      activeCall.notes.trim(),
      activeCall.selectedTags.length > 0 ? `Tags: ${activeCall.selectedTags.join(', ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const analysis = combinedText ? analyzeConversationText(combinedText) : null;
    const nowIso = new Date().toISOString();

    mutateLead(leadId, (lead) => {
      const turns = activeCall.notes.trim()
        ? parseDiarizedTurns(activeCall.notes, lead.name)
        : undefined;

      const activity: ActivityItem = {
        id: createId(),
        type: activeCall.direction === 'inbound' ? 'call_in' : 'call_out',
        timestamp: nowIso,
        title: activeCall.direction === 'inbound' ? 'received a call' : 'called',
        outcome: 'Connected',
        durationSec,
        hasAudio: true,
        sentiment: analysis?.sentiment ?? lead.sentiment,
        detectedAmounts: analysis?.detectedAmounts,
        nextAction: analysis?.nextAction,
        summaryBullets: analysis?.bullets ?? ['Connected call completed with no extra notes recorded.'],
        transcriptLanguage: analysis?.detectedLanguage ?? lead.language,
        transcript: turns,
      };

      const nextTags = Array.from(new Set([...lead.tags, ...activeCall.selectedTags]));
      return {
        ...lead,
        tags: nextTags,
        sentiment: analysis?.sentiment ?? lead.sentiment,
        lastConversationAt: nowIso,
        lastConversationSummary: activity.summaryBullets ?? lead.lastConversationSummary,
        nextFollowUpDate: analysis?.suggestedFollowUpDate ?? lead.nextFollowUpDate,
        activities: [activity, ...lead.activities],
      };
    });

    setActiveCall(null);
    showToast('Call ended — AI summary & activity logged to timeline.');
  };

  const handleSaveManualActivity = (payload: {
    leadId: string;
    type: ActivityType;
    outcome?: CallOutcome;
    durationSec?: number;
    rawText: string;
    analysis: AnalyzedSummary | null;
    applyQuote: boolean;
    createTask: boolean;
    sentimentOverride?: Sentiment;
  }) => {
    const nowIso = new Date().toISOString();
    mutateLead(payload.leadId, (lead) => {
      const titleMap: Record<ActivityType, string> = {
        call_in: 'received a call',
        call_out: 'called',
        meeting: 'logged meeting',
        note: 'added note',
        quote_sent: 'Quotation sent',
        whatsapp: 'Sent WhatsApp message',
        stage_change: 'Stage updated',
        created: 'Lead created',
      };

      const turns =
        payload.rawText && (payload.type === 'call_in' || payload.type === 'call_out' || payload.type === 'meeting')
          ? parseDiarizedTurns(payload.rawText, lead.name)
          : undefined;

      const activity: ActivityItem = {
        id: createId(),
        type: payload.type,
        timestamp: nowIso,
        title: titleMap[payload.type],
        outcome: payload.outcome,
        durationSec: payload.durationSec,
        hasAudio: payload.type === 'call_in' || payload.type === 'call_out' || payload.type === 'meeting',
        summaryBullets: payload.analysis?.bullets,
        detectedAmounts: payload.analysis?.detectedAmounts,
        sentiment: payload.analysis?.sentiment,
        nextAction: payload.analysis?.nextAction,
        transcriptLanguage: payload.analysis?.detectedLanguage ?? lead.language,
        transcript: turns,
        body: payload.type === 'note' ? payload.rawText : undefined,
      };

      const nextQuote =
        payload.applyQuote && payload.analysis?.suggestedQuote !== null
          ? payload.analysis!.suggestedQuote
          : lead.quoteAmount;

      const nextDue =
        nextQuote !== null ? Math.max(0, nextQuote - lead.paidAmount) : lead.dueAmount;

      const nextTasks =
        payload.createTask && payload.analysis?.nextAction
          ? [
              {
                id: createId(),
                title: payload.analysis.nextAction,
                dueDate: payload.analysis.suggestedFollowUpDate,
                done: false,
              },
              ...lead.tasks,
            ]
          : lead.tasks;

      return {
        ...lead,
        quoteAmount: nextQuote,
        dueAmount: nextDue,
        sentiment: payload.sentimentOverride ?? lead.sentiment,
        lastConversationAt:
          payload.type === 'call_in' || payload.type === 'call_out' || payload.type === 'meeting'
            ? nowIso
            : lead.lastConversationAt,
        lastConversationSummary:
          payload.analysis?.bullets && payload.analysis.bullets.length > 0
            ? payload.analysis.bullets
            : lead.lastConversationSummary,
        nextFollowUpDate:
          payload.analysis?.suggestedFollowUpDate ?? lead.nextFollowUpDate,
        tasks: nextTasks,
        activities: [activity, ...lead.activities],
      };
    });
    showToast('Activity analyzed and saved to timeline.');
  };

  const handleCreateLead = (input: {
    name: string;
    company: string;
    phone: string;
    city: string;
    owner: string;
    language: LeadLanguage;
    dealValue: number;
    quoteAmount: number | null;
    source: string;
    initialNote: string;
  }) => {
    const nowIso = new Date().toISOString();
    const code = generateNextLeadCode(state.leads.map((l) => l.code));
    const newLead: Lead = {
      id: `lead-${createId()}`,
      code,
      name: input.name,
      company: input.company,
      phone: input.phone,
      email: '',
      city: input.city,
      stage: 'New',
      owner: input.owner,
      language: input.language,
      quoteAmount: input.quoteAmount,
      paidAmount: 0,
      dueAmount: input.quoteAmount ?? 0,
      dealValue: input.dealValue,
      dealSourceLabel: input.source.toLowerCase(),
      sentiment: 'Warm',
      tags: [],
      nextFollowUpDate: getTodayIsoDate(),
      lastConversationAt: input.initialNote ? nowIso : null,
      lastConversationSummary: input.initialNote ? [input.initialNote] : [],
      attribution: {
        source: input.source,
        campaign: 'Manual Entry',
        adset: '—',
        ad: '—',
        form: 'CRM Quick Add',
        createdAt: nowIso,
        firstContactAt: nowIso,
      },
      tasks: [],
      activities: [
        {
          id: createId(),
          type: 'created',
          timestamp: nowIso,
          title: `Lead created from ${input.source}`,
          body: input.initialNote || undefined,
        },
      ],
    };
    setState((prev) => ({
      ...prev,
      leads: [newLead, ...prev.leads],
    }));
    setSelectedLeadId(newLead.id);
    setActiveView('lead');
    showToast(`Created ${newLead.code} — ${newLead.name}.`);
  };

  const handleFollowUpSent = (
    leadId: string,
    message: string,
    language: LeadLanguage,
    preset: FollowUpPreset
  ) => {
    mutateLead(leadId, (lead) => ({
      ...lead,
      activities: [
        {
          id: createId(),
          type: 'whatsapp',
          timestamp: new Date().toISOString(),
          title: `Sent WhatsApp (${FOLLOW_UP_PRESET_LABELS[preset]} • ${language})`,
          body: message,
        },
        ...lead.activities,
      ],
    }));
    showToast('WhatsApp opened & logged in timeline.');
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleResetDemo = () => {
    clearCrmState();
    const fresh = getSeedState();
    setState(fresh);
    setSelectedLeadId(fresh.leads[0]?.id ?? '');
    showToast('Demo CRM data restored.');
  };

  return (
    <div className="flex min-h-screen bg-[#090d16] text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        missedCount={missedCount}
        queueCount={queueCount}
        onSimulateCall={() => triggerSimulateCall(selectedLead?.id)}
        onOpenSettings={() => setSettingsOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCommand={() => setCommandOpen(true)}
          onSimulateCall={() => triggerSimulateCall(selectedLead?.id)}
          onSimulateUnknownCall={triggerUnknownCall}
          onOpenNewLead={() => setNewLeadOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 lg:p-6">
          {activeView === 'dashboard' && (
            <DashboardView
              leads={state.leads}
              dailyCallGoal={state.settings.dailyCallGoal}
              onOpenLead={handleOpenLead}
              onSimulateCall={triggerSimulateCall}
              onSimulateUnknown={triggerUnknownCall}
              onOpenQueue={() => setActiveView('queue')}
              onOpenFollowUp={(id) => setFollowUpLeadId(id)}
            />
          )}

          {activeView === 'queue' && (
            <CallQueueView
              leads={state.leads}
              onCallNow={handleStartOutboundCall}
              onSimulateIncoming={triggerSimulateCall}
              onOpenLead={handleOpenLead}
              onOpenFollowUp={(id) => setFollowUpLeadId(id)}
            />
          )}

          {activeView === 'pipeline' && (
            <PipelineView
              leads={state.leads}
              owners={state.settings.teamMembers}
              onOpenLead={handleOpenLead}
              onChangeStage={handleChangeStage}
              onSimulateCall={triggerSimulateCall}
            />
          )}

          {activeView === 'lead' && selectedLead && (
            <LeadDetailView
              lead={selectedLead}
              allLeads={state.leads}
              onSelectLead={(id) => setSelectedLeadId(id)}
              onBack={() => setActiveView('pipeline')}
              onChangeStage={handleChangeStage}
              onUpdateLead={handleUpdateLead}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onCallNow={handleStartOutboundCall}
              onSimulateIncoming={triggerSimulateCall}
              onOpenFollowUp={(id) => setFollowUpLeadId(id)}
              onOpenLogActivity={(id) => setLogActivityLeadId(id)}
              onToast={showToast}
            />
          )}

          {activeView === 'analytics' && <AnalyticsView leads={state.leads} />}
        </main>
      </div>

      {/* Incoming Call Floating CRM Overlay Simulator */}
      {incomingCall && (
        <IncomingCallOverlay
          request={incomingCall}
          lead={incomingLead}
          ringtoneEnabled={state.settings.ringtoneEnabled}
          onToggleRingtone={() =>
            handleUpdateSettings({ ringtoneEnabled: !state.settings.ringtoneEnabled })
          }
          onAnswer={handleIncomingAnswer}
          onDecline={handleIncomingDecline}
          onDismiss={() => setIncomingCall(null)}
          onOpenInCrm={(leadId) => {
            setIncomingCall(null);
            handleOpenLead(leadId);
          }}
          onCreateAndOpen={handleCreateAndOpenUnknown}
        />
      )}

      {/* Docked Active Call Console */}
      {activeCall && activeCallLead && (
        <ActiveCallDrawer
          session={activeCall}
          lead={activeCallLead}
          onUpdate={(patch) => setActiveCall((prev) => (prev ? { ...prev, ...patch } : prev))}
          onEndCall={handleEndActiveCall}
        />
      )}

      {/* Modals */}
      {commandOpen && (
        <CommandPalette
          leads={state.leads}
          onClose={() => setCommandOpen(false)}
          onOpenLead={handleOpenLead}
          onSimulateCall={triggerSimulateCall}
          onSimulateUnknown={triggerUnknownCall}
          onSelectView={setActiveView}
        />
      )}

      {followUpLead && (
        <FollowUpModal
          lead={followUpLead}
          onClose={() => setFollowUpLeadId(null)}
          onSent={handleFollowUpSent}
        />
      )}

      {logActivityLead && (
        <LogActivityModal
          lead={logActivityLead}
          onClose={() => setLogActivityLeadId(null)}
          onSave={handleSaveManualActivity}
        />
      )}

      {newLeadOpen && (
        <NewLeadModal
          owners={state.settings.teamMembers}
          defaultOwner={state.settings.defaultOwner}
          defaultLanguage={state.settings.defaultLanguage}
          onClose={() => setNewLeadOpen(false)}
          onCreate={handleCreateLead}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          state={state}
          onClose={() => setSettingsOpen(false)}
          onUpdateSettings={handleUpdateSettings}
          onImportState={(next) => {
            setState(next);
            setSelectedLeadId(next.leads[0]?.id ?? '');
            showToast('Backup restored successfully.');
          }}
          onResetDemo={handleResetDemo}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-emerald-500/35 bg-[#0f1a2b] px-4 py-2.5 text-xs font-medium text-emerald-200 shadow-xl animate-slide-up"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
