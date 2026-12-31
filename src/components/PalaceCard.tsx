import { Badge, Caption1, makeStyles, tokens } from '@fluentui/react-components';
import { CheckmarkCircleRegular, SparkleRegular } from '@fluentui/react-icons';
import type { PalaceReading } from '../domain/liuren';

const useStyles = makeStyles({
  row: {
    display: 'grid',
    gridTemplateColumns: '62px minmax(120px, .9fr) minmax(180px, 1.4fr) minmax(160px, 1fr)',
    alignItems: 'center',
    gap: tokens.spacingHorizontalL,
    padding: '15px 0',
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    '@media (max-width: 760px)': { gridTemplateColumns: '48px 1fr 1fr', gap: tokens.spacingHorizontalM },
    '@media (max-width: 500px)': { gridTemplateColumns: '42px 1fr', rowGap: tokens.spacingVerticalS },
  },
  position: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '2px',
    color: tokens.colorNeutralForeground3,
    fontVariantNumeric: 'tabular-nums',
  },
  index: { color: tokens.colorBrandForeground1, fontFamily: '"Noto Serif TC", serif', fontSize: tokens.fontSizeBase500, fontWeight: tokens.fontWeightSemibold },
  palace: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: tokens.spacingVerticalXS },
  title: { margin: 0, fontSize: tokens.fontSizeBase300, fontWeight: tokens.fontWeightSemibold },
  body: { margin: 0, color: tokens.colorNeutralForeground2, fontSize: tokens.fontSizeBase300, lineHeight: 1.6 },
  advice: { display: 'flex', alignItems: 'flex-start', gap: tokens.spacingHorizontalXS, margin: 0, color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200, lineHeight: 1.55 },
  adviceIcon: { flexShrink: 0, marginTop: '2px', color: tokens.colorBrandForeground1 },
  small: { '@media (max-width: 760px)': { gridColumn: '2 / 4' }, '@media (max-width: 500px)': { gridColumn: '2' } },
});

interface PalaceCardProps {
  result: PalaceReading;
}

const badgeColor: Record<PalaceReading['palace']['tone'], 'success' | 'warning' | 'danger' | 'informative'> = {
  steady: 'success',
  waiting: 'informative',
  bright: 'success',
  caution: 'warning',
  quiet: 'danger',
};

export function PalaceCard({ result }: PalaceCardProps) {
  const styles = useStyles();
  const { palace, position, value } = result;
  const positionName = ['初', '中', '末'][position - 1];
  return (
    <article className={styles.row} aria-label={`${positionName}數 ${String(value).padStart(2, '0')} 對應 ${palace.name}`}>
      <div className={styles.position}>
        <span className={styles.index}>{positionName}</span>
        <Caption1>{String(value).padStart(2, '0')}</Caption1>
      </div>
      <div className={styles.palace}>
        <Badge appearance="tint" color={badgeColor[palace.tone]}>{palace.name}</Badge>
        <h3 className={styles.title}>{palace.title}</h3>
      </div>
      <p className={`${styles.body} ${styles.small}`}>{palace.meaning}</p>
      <p className={`${styles.advice} ${styles.small}`}>
        {palace.tone === 'bright' || palace.tone === 'steady'
          ? <CheckmarkCircleRegular className={styles.adviceIcon} aria-hidden="true" />
          : <SparkleRegular className={styles.adviceIcon} aria-hidden="true" />}
        <span>{palace.advice}</span>
      </p>
    </article>
  );
}
