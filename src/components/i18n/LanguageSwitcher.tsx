import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const langs = [
  { code: 'ru', labelKey: 'lang.ru' },
  { code: 'en', labelKey: 'lang.en' },
  { code: 'et', labelKey: 'lang.et' },
] as const;

type Props = {
  size?: 'sm' | 'default';
  className?: string;
};

export function LanguageSwitcher({ size = 'sm', className }: Props) {
  const { t } = useTranslation();
  const current = i18n.language || 'ru';

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      {langs.map((l) => (
        <Button
          key={l.code}
          type="button"
          variant={current === l.code ? 'default' : 'ghost'}
          size={size}
          onClick={() => i18n.changeLanguage(l.code)}
        >
          {t(l.labelKey)}
        </Button>
      ))}
    </div>
  );
}
