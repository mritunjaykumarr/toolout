import Link from "next/link";
import { ArrowLeft, ExternalLink, Train } from "lucide-react";

export default function IrctcPage() {
  return (
    <div className="tool-screen max-w-3xl">
      <Link href="/#tool-directory" className="inline-flex items-center gap-2 text-sm text-sky-600 dark:text-sky-300"><ArrowLeft className="h-4 w-4" /> Browse available tools</Link>
      <Train className="mt-8 h-8 w-8 text-sky-600 dark:text-sky-300" />
      <h1 className="mt-4 text-3xl font-semibold text-slate-900 dark:text-white">Rail status is unavailable on ToolOut</h1>
      <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">ToolOut does not currently have a connected source for live train or PNR information. Use the official Indian Railways services below to check your journey.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <a href="https://enquiry.indianrail.gov.in/mntes/" className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
          <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">Train running status <ExternalLink className="h-4 w-4" /></h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Open the National Train Enquiry System to find a train by number or name and check its route or running information.</p>
        </a>
        <a href="https://www.indianrail.gov.in/enquiry/PNR/PnrEnquiry.html?locale=en" className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
          <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">PNR booking status <ExternalLink className="h-4 w-4" /></h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Enter the PNR from your ticket on Indian Railways&apos; passenger enquiry page to view the current booking status.</p>
        </a>
      </div>
      <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">These links open external services. ToolOut is not affiliated with Indian Railways or IRCTC and does not collect your PNR here.</p>
    </div>
  );
}
