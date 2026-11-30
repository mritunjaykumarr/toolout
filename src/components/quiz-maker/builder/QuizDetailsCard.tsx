'use client';

import { useId } from 'react';
import { Clock, Eye } from 'lucide-react';
import {
  Card,
  FieldLabel,
  CharCounter,
  Helper,
  QB_INPUT_CLASS,
  QB_INPUT_INVALID_CLASS,
} from './primitives';
import { TITLE_MAX, DESCRIPTION_MAX } from './constants';
import type { ResultsVisibility } from '@/lib/quiz/types';

export default function QuizDetailsCard({
  title,
  description,
  timeLimitMin,
  visibility,
  readOnly,
  titleInvalid,
  onTitle,
  onDescription,
  onTimeLimit,
  onVisibility,
}: {
  title: string;
  description: string;
  timeLimitMin: string;
  visibility: ResultsVisibility;
  readOnly: boolean;
  titleInvalid: boolean;
  onTitle: (v: string) => void;
  onDescription: (v: string) => void;
  onTimeLimit: (v: string) => void;
  onVisibility: (v: ResultsVisibility) => void;
}) {
  const titleId = useId();
  const descId = useId();
  const timeId = useId();
  const visId = useId();

  return (
    <Card
      title="Quiz details"
      subtitle="Add a title, description and basic settings for your quiz."
    >
      <div className="space-y-5">
        <div>
          <FieldLabel
            htmlFor={titleId}
            required
            hint={<CharCounter value={title.length} max={TITLE_MAX} />}
          >
            Quiz title
          </FieldLabel>
          <input
            id={titleId}
            className={`${QB_INPUT_CLASS} ${
              titleInvalid ? QB_INPUT_INVALID_CLASS : ''
            }`}
            value={title}
            onChange={(e) => onTitle(e.target.value)}
            placeholder="e.g. JavaScript Basics — Week 1"
            disabled={readOnly}
            aria-invalid={titleInvalid}
            maxLength={TITLE_MAX}
          />
        </div>

        <div>
          <FieldLabel
            htmlFor={descId}
            hint={
              <CharCounter value={description.length} max={DESCRIPTION_MAX} />
            }
          >
            Description (optional)
          </FieldLabel>
          <textarea
            id={descId}
            className={`${QB_INPUT_CLASS} min-h-[84px] resize-y`}
            value={description}
            onChange={(e) => onDescription(e.target.value)}
            placeholder="Shown to participants before they start."
            disabled={readOnly}
            maxLength={DESCRIPTION_MAX}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor={timeId}>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--text-2)]" aria-hidden="true" />
                <span>Time limit (minutes)</span>
              </span>
            </FieldLabel>
            <input
              id={timeId}
              type="number"
              min={0}
              className={QB_INPUT_CLASS}
              value={timeLimitMin}
              onChange={(e) => onTimeLimit(e.target.value)}
              placeholder="Leave blank for untimed"
              disabled={readOnly}
            />
            <Helper>
              Set a time limit for the entire quiz. Leave blank for no time limit.
            </Helper>
          </div>

          <div>
            <FieldLabel htmlFor={visId}>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[var(--text-2)]" aria-hidden="true" />
                <span>Show results to participants</span>
              </span>
            </FieldLabel>
            <select
              id={visId}
              className={QB_INPUT_CLASS}
              value={visibility}
              onChange={(e) =>
                onVisibility(e.target.value as ResultsVisibility)
              }
              disabled={readOnly}
            >
              <option value="immediate">Immediately after submitting</option>
              <option value="after_close">Only after I close the quiz</option>
              <option value="never">Never (only I see scores)</option>
            </select>
            <Helper>Choose when participants can see their results.</Helper>
          </div>
        </div>
      </div>
    </Card>
  );
}
