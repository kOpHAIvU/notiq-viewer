import { Button, cn, Text } from '@vulh/dsys';

import { useTranslation } from '~/hooks/useTranslation';

import type { ColorProp } from './blockCommands';
import { COLORS } from './blocks';

interface ColorGridProps {
  prop: ColorProp;
  value: string;
  onChange: (color: string) => void;
}

/** One row of swatches: an "A" in each color, or on each background. */
export function ColorGrid({ prop, value, onChange }: ColorGridProps) {
  const { t } = useTranslation();
  const label = t(`editor.color.${prop}`);

  return (
    <div role="group" aria-label={label} className="p-1">
      <Text size="xs" variant="muted" aria-hidden className="mb-1 font-medium">
        {label}
      </Text>
      <div className="flex gap-1">
        {COLORS.map((color) => (
          <Button
            key={color}
            variant="ghost"
            size="icon-sm"
            aria-label={t(`editor.color.${color}`)}
            aria-pressed={color === value}
            className={cn('notiq-swatch border border-border', color === value && 'ring-2 ring-ring')}
            data-text-color={prop === 'textColor' ? color : undefined}
            data-background-color={prop === 'backgroundColor' ? color : undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onChange(color)}
          >
            A
          </Button>
        ))}
      </div>
    </div>
  );
}
