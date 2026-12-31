import {
  Body1,
  Button,
  Card,
  Caption1,
  MessageBar,
  MessageBarBody,
  Skeleton,
  SkeletonItem,
  Subtitle2,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { CheckmarkCircleRegular, InfoRegular } from '@fluentui/react-icons';
import { palaces, type Reading } from '../domain/liuren';
import { PalaceCard } from './PalaceCard';

const useStyles = makeStyles({
  root: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL },
  titleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: tokens.spacingHorizontalM, paddingBottom: tokens.spacingVerticalS, borderBottom: `1px solid ${tokens.colorNeutralStroke2}` },
  cycle: { display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', padding: 0, margin: 0, listStyle: 'none', '@media (max-width: 540px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', rowGap: tokens.spacingVerticalS } },
  node: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: tokens.spacingVerticalXS, padding: '4px 2px', color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200, textAlign: 'center' },
  nodeMarker: { display: 'grid', placeItems: 'center', width: '24px', height: '24px', border: `1px solid ${tokens.colorNeutralStroke1}`, borderRadius: tokens.borderRadiusCircular, backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground2, fontSize: '11px', fontWeight: tokens.fontWeightSemibold },
  nodeActive: { backgroundColor: tokens.colorBrandBackground, color: tokens.colorNeutralForegroundOnBrand },
  nodeName: { fontWeight: tokens.fontWeightSemibold },
  sectionLabel: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacingHorizontalM, marginTop: tokens.spacingVerticalS },
  list: { padding: 0, margin: 0, listStyle: 'none' },
  summary: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '17px 20px', border: 0, borderLeft: `3px solid ${tokens.colorBrandStroke1}`, borderRadius: tokens.borderRadiusSmall, backgroundColor: tokens.colorNeutralBackground3, textAlign: 'center' },
  summaryHeader: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: tokens.spacingHorizontalS },
  summaryText: { width: '100%', margin: `${tokens.spacingVerticalS} 0 0`, color: tokens.colorNeutralForeground2, lineHeight: 1.6, textAlign: 'center' },
  empty: { minHeight: '200px', display: 'grid', placeContent: 'center', justifyItems: 'center', textAlign: 'center', gap: tokens.spacingVerticalM, padding: tokens.spacingVerticalXXL, backgroundColor: tokens.colorNeutralBackground1 },
  emptyIcon: { fontSize: '42px', color: tokens.colorBrandForeground1 },
  skeletonList: { display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL, padding: `${tokens.spacingVerticalL} 0` },
  hint: { color: tokens.colorNeutralForeground3 },
});

interface ReadingResultProps {
  reading: Reading;
  isDemonstration?: boolean;
}

export function ReadingResult({ reading, isDemonstration = false }: ReadingResultProps) {
  const styles = useStyles();
  const selectedByPalace = new Map<string, number[]>();
  reading.palaces.forEach(({ palace, position }) => {
    const positions = selectedByPalace.get(palace.name) ?? [];
    positions.push(position);
    selectedByPalace.set(palace.name, positions);
  });
  return (
    <section className={styles.root} aria-live="polite">
      <div className={styles.titleRow}>
        <Subtitle2>{isDemonstration ? '範例落點' : '本次落點'}</Subtitle2>
        <Caption1>三數依序循六宮</Caption1>
      </div>
      <ol className={styles.cycle} aria-label="六宮循環；標示本次三數落點">
        {palaces.map((palace, index) => {
          const positions = selectedByPalace.get(palace.name) ?? [];
          return (
            <li className={styles.node} key={palace.name} aria-current={positions.length > 0 ? 'step' : undefined}>
              <span className={`${styles.nodeMarker} ${positions.length > 0 ? styles.nodeActive : ''}`}>
                {positions.length > 0 ? positions.map((position) => ['初', '中', '末'][position - 1]).join('') : index + 1}
              </span>
              <span className={styles.nodeName}>{palace.name}</span>
            </li>
          );
        })}
      </ol>
      <div className={styles.sectionLabel}>
        <Subtitle2>三宮解讀</Subtitle2>
        <Caption1>輸入 {reading.input.map((value) => String(value).padStart(2, '0')).join(' / ')}</Caption1>
      </div>
      <ol className={styles.list} aria-label="三宮逐項解讀">
        {reading.palaces.map((result) => <li key={result.position}><PalaceCard result={result} /></li>)}
      </ol>
      <Card className={styles.summary}>
        <div className={styles.summaryHeader}>
          <CheckmarkCircleRegular aria-hidden="true" />
          <Subtitle2>整體傾向：{reading.summary}</Subtitle2>
        </div>
        <Body1 className={styles.summaryText}>{reading.guidance}</Body1>
      </Card>
    </section>
  );
}

interface ResultStateProps {
  error: string | null;
  onRetry: () => void;
}

export function LoadingResult() {
  const styles = useStyles();
  return (
    <section aria-label="正在載入示範解讀" aria-busy="true" className={styles.root}>
      <Subtitle2>正在整理示範落點</Subtitle2>
      <div className={styles.skeletonList}>
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} aria-hidden="true"><SkeletonItem size={24} /><SkeletonItem /><SkeletonItem /></Skeleton>
        ))}
      </div>
    </section>
  );
}

export function ErrorResult({ error, onRetry }: ResultStateProps) {
  return (
    <MessageBar intent="error" role="alert">
      <MessageBarBody>
        <strong>示範落點無法載入。</strong> {error}
        <Button appearance="subtle" size="small" onClick={onRetry}>重試</Button>
      </MessageBarBody>
    </MessageBar>
  );
}

export function EmptyResult({ onRetry }: ResultStateProps) {
  const styles = useStyles();
  return (
    <Card className={styles.empty}>
      <InfoRegular aria-hidden="true" className={styles.emptyIcon} />
      <Subtitle2>還沒有示範落點</Subtitle2>
      <Body1>載入一組範例，查看數字如何循序落在六宮。</Body1>
      <Button appearance="primary" onClick={onRetry}>載入範例落點</Button>
    </Card>
  );
}
