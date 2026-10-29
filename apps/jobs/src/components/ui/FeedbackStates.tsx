"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, FolderSearch, RefreshCw } from "lucide-react";
import { Button } from "./Button";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-slate-200/80 dark:bg-slate-800",
        className
      )}
      {...props}
    />
  );
}

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon = <FolderSearch className="w-12 h-12 text-slate-400" />,
  title,
  description,
  actionText,
  actionHref,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-center rounded-full bg-slate-100 p-3 dark:bg-slate-800 text-slate-500">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
        {title}
      </h3>
      <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400 mb-5">
        {description}
      </p>
      {actionText && actionHref && (
        <a href={actionHref}>
          <Button variant="outline" size="sm">
            {actionText}
          </Button>
        </a>
      )}
      {actionText && onAction && !actionHref && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message?: string;
  retry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message = "An error occurred while loading this section. Please try again.",
  retry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20",
        className
      )}
    >
      <div className="mb-4 flex items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50 p-3 text-red-600 dark:text-red-400">
        <AlertCircle className="w-10 h-10" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
        {title}
      </h3>
      <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400 mb-5">
        {message}
      </p>
      {retry && (
        <Button variant="outline" size="sm" onClick={retry} className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Try Again
        </Button>
      )}
    </div>
  );
}
