import { ExternalLink, Train, TicketCheck, AlertCircle } from 'lucide-react';
import { ToolShell } from '@/components/tool-shell';

export default function IrctcPage() {
  return (
    <ToolShell
      breadcrumbs={[
        { label: 'Web', href: '/tools' },
        { label: 'Rail Status' },
      ]}
      eyebrow="RAIL ENQUIRY · SERVICE NOTICE"
      title="Rail status is unavailable on ToolOut."
      italicTitleWord="unavailable"
      description="ToolOut does not currently have a connected source for live train or PNR information. Use the official Indian Railways services below to check your journey."
      processingMode="server"
      trustItems={[
        'Official portal links',
        'No PNR stored here',
        'Free forever',
      ]}
      workspace={
        <div className="space-y-5">
          <div
            className="rounded-2xl border-[1.5px] border-[var(--border)] bg-[var(--warning-soft)] p-4 sm:p-5 flex items-start gap-3"
            style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
          >
            <AlertCircle
              className="w-5 h-5 text-[var(--warning)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-sm text-[var(--text)] leading-relaxed">
              <p className="font-semibold">
                Live rail data is served directly by Indian Railways
              </p>
              <p className="text-xs text-[var(--text-2)] mt-1">
                ToolOut does not proxy, scrape, or retain PNR numbers. Select an official Indian Railways portal below to open it in a new tab.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <a
              href="https://enquiry.indianrail.gov.in/mntes/"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-6 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 flex flex-col justify-between no-underline"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div>
                <div
                  className="w-11 h-11 rounded-xl bg-[var(--art-marigold)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center mb-4"
                  style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
                  aria-hidden="true"
                >
                  <Train className="w-5 h-5" />
                </div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                  <span>Train running status</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--text-2)]">
                  Open the National Train Enquiry System to find a train by number or name and check its route or running information.
                </p>
              </div>
              <span className="theme-link mt-5 inline-flex items-center gap-1.5 text-xs font-semibold">
                <span>Open NTES enquiry</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>

            <a
              href="https://www.indianrail.gov.in/enquiry/PNR/PnrEnquiry.html?locale=en"
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-[18px] border-[1.5px] border-[var(--border)] bg-[var(--surface)] p-6 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 flex flex-col justify-between no-underline"
              style={{ boxShadow: '4px 4px 0 var(--shadow-hard)' }}
            >
              <div>
                <div
                  className="w-11 h-11 rounded-xl bg-[var(--art-sage)] border-[1.5px] border-[var(--border)] text-[var(--text)] flex items-center justify-center mb-4"
                  style={{ boxShadow: '2px 2px 0 var(--shadow-hard)' }}
                  aria-hidden="true"
                >
                  <TicketCheck className="w-5 h-5" />
                </div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                  <span>PNR booking status</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </h2>
                <p className="mt-2 text-sm leading-6 text-[var(--text-2)]">
                  Enter the PNR from your ticket on Indian Railways&apos; passenger enquiry page to view the current booking status.
                </p>
              </div>
              <span className="theme-link mt-5 inline-flex items-center gap-1.5 text-xs font-semibold">
                <span>Open PNR enquiry</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      }
      whyUseTitle="Official Indian Railways Enquiry Portals"
      whyUseIntro="Checking train schedules and PNR confirmation directly through official government portals guarantees up-to-date status without unofficial scraping delays."
      whyUseFeatures={[
        {
          title: 'NTES Live Train Running',
          description:
            'Look up real-time train arrival, departure, and delay status directly on enquiry.indianrail.gov.in.',
        },
        {
          title: 'Official PNR Confirmation',
          description:
            'Verify RAC, Waitlist, or Confirmed berth updates on the authoritative Indian Railways passenger enquiry page.',
        },
        {
          title: 'Zero Data Collection Here',
          description:
            'ToolOut is not affiliated with Indian Railways or IRCTC and never asks for or stores your 10-digit PNR.',
        },
      ]}
      idealWorkflowsTitle="Essential Journey Checks"
      workflowsTone="sage"
      idealWorkflows={[
        {
          title: 'Live Train Spotter',
          description:
            'Search by train number or station code on NTES to see current location and expected platform arrival.',
        },
        {
          title: 'Chart Preparation Status',
          description:
            'Confirm whether final booking charts have been prepared and inspect updated coach/berth allocations.',
        },
        {
          title: 'Route & Schedule Verification',
          description:
            'Review scheduled halts, distance, and diversion alerts straight from official Indian Railways notices.',
        },
      ]}
      disclaimer="These links open external services. ToolOut is not affiliated with Indian Railways or IRCTC and does not collect your PNR here."
      relatedToolIds={['age-calculator', 'doc-to-pdf', 'exam-photo-resizer']}
    />
  );
}
