import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  FluentProvider,
  Toolbar,
  createDarkTheme,
  createLightTheme,
  makeStyles,
  tokens,
  type BrandVariants,
  type Theme,
} from '@fluentui/react-components';
import {
  BookOpenRegular,
  InfoRegular,
  WeatherMoonRegular,
  WeatherSunnyRegular,
} from '@fluentui/react-icons';
import { MotionConfig, motion } from 'motion/react';
import { api } from './api';
import { getPreviewDataState, setPreviewDataState, subscribePreviewDataState } from './api/previewState';
import type { PreviewDataState } from './api/types';
import { createReading, palaces, validateInput, type Reading, type ReadingInput } from './domain/liuren';
import { EmptyResult, ErrorResult, LoadingResult, ReadingResult } from './components/ReadingResult';
import { ReadingForm } from './components/ReadingForm';

const brandRamp: BrandVariants = {
  10: '#061F13', 20: '#0A3520', 30: '#104A2C', 40: '#155B35',
  50: '#166534', 60: '#287943', 70: '#3D8C53', 80: '#579F66',
  90: '#73B27C', 100: '#91C594', 110: '#B0D7B2', 120: '#CAE5CA',
  130: '#DDEEDC', 140: '#EAF5EA', 150: '#F3FAF3', 160: '#FAFDFA',
};

const uiFont = "Inter, 'Segoe UI Variable', 'Noto Sans TC', system-ui, sans-serif";
const lightTheme: Theme = {
  ...createLightTheme(brandRamp),
  colorNeutralBackground1: '#FCFBF7',
  colorNeutralBackground2: '#F7F5EE',
  colorNeutralBackground3: '#EFEDDF',
  colorNeutralForeground1: '#1F2933',
  colorNeutralForeground2: '#3D4A43',
  colorNeutralForeground3: '#667085',
  colorNeutralStroke2: '#DDD8CA',
  fontFamilyBase: uiFont,
};
const darkTheme: Theme = {
  ...createDarkTheme(brandRamp),
  colorNeutralBackground1: '#29332D',
  colorNeutralBackground2: '#202923',
  colorNeutralBackground3: '#303B34',
  colorNeutralForeground1: '#E8E8DC',
  colorNeutralForeground2: '#C6CEC4',
  colorNeutralForeground3: '#ACB5AA',
  colorNeutralStroke2: '#465148',
  fontFamilyBase: uiFont,
};

const useStyles = makeStyles({
  shell: { minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: tokens.colorNeutralBackground2, color: tokens.colorNeutralForeground1 },
  header: { position: 'sticky', top: 0, zIndex: 5, borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: tokens.colorNeutralBackground1, padding: '0 max(20px, calc((100vw - 1080px) / 2))' },
  brand: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM, fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.02em' },
  logo: { width: '30px', height: '30px', display: 'grid', placeItems: 'center', borderRadius: '3px', color: '#fff', backgroundColor: tokens.colorBrandBackground, fontFamily: '"Noto Serif TC", serif', fontSize: '17px' },
  headerActions: { marginLeft: 'auto', display: 'flex', gap: tokens.spacingHorizontalS },
  main: { width: 'min(1080px, calc(100% - 40px))', margin: '0 auto', padding: '20px 0 32px', display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL, flex: 1, '@media (max-width: 560px)': { width: 'calc(100% - 28px)', paddingTop: tokens.spacingVerticalM } },
  hero: { padding: '14px 0 20px', borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, color: tokens.colorNeutralForeground1 },
  heroContent: { maxWidth: '720px', margin: '0 auto', textAlign: 'center' },
  heroTitle: { margin: 0, fontFamily: '"Noto Serif TC", "PMingLiU", serif', fontSize: 'clamp(32px, 4vw, 42px)', fontWeight: 600, lineHeight: 1.3, letterSpacing: '0.025em' },
  heroSubtitle: { maxWidth: '64ch', margin: `${tokens.spacingVerticalS} auto 0`, color: tokens.colorNeutralForeground3, lineHeight: 1.65, textAlign: 'center' },
  layout: { display: 'grid', gridTemplateColumns: 'minmax(270px, .72fr) minmax(0, 1.55fr)', gap: '28px', alignItems: 'start', '@media (max-width: 820px)': { gridTemplateColumns: '1fr', gap: tokens.spacingVerticalL } },
  formCard: { overflow: 'hidden', border: 0, borderTop: `2px solid ${tokens.colorBrandStroke1}`, borderRadius: tokens.borderRadiusSmall, boxShadow: 'none' },
  resultPanel: { minWidth: 0, display: 'flex', flexDirection: 'column', gap: tokens.spacingVerticalL },
  sectionTitle: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, marginBottom: tokens.spacingVerticalS },
  footer: { padding: '14px 24px', borderTop: `1px solid ${tokens.colorNeutralStroke2}`, color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200, textAlign: 'center' as const },
  stateSwitch: { position: 'fixed', zIndex: 20, right: '16px', bottom: '16px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', maxWidth: 'min(520px, calc(100% - 32px))', padding: '8px', border: `1px solid ${tokens.colorNeutralStroke1}`, borderRadius: tokens.borderRadiusLarge, backgroundColor: tokens.colorNeutralBackground1, boxShadow: tokens.shadow16 },
  stateLabel: { width: '100%', padding: '0 6px', color: tokens.colorNeutralForeground3, fontSize: '11px' },
});

type ThemeMode = 'light' | 'dark' | 'system';

function initialThemeMode(): ThemeMode {
  const stored = window.localStorage.getItem('app-theme');
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
}

export function App() {
  const styles = useStyles();
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialThemeMode);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [previewState, setPreviewState] = useState<PreviewDataState>(getPreviewDataState);
  const [demoReading, setDemoReading] = useState<Reading | null>(null);
  const [activeReading, setActiveReading] = useState<Reading | null>(null);
  const [isDemonstration, setIsDemonstration] = useState(true);
  const [resultError, setResultError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemDark);
  const theme = useMemo<Theme>(() => isDark ? darkTheme : lightTheme, [isDark]);

  useEffect(() => {
    window.localStorage.setItem('app-theme', themeMode);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#202923' : '#F7F5EE');
    if (themeMode !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [themeMode, isDark]);

  useEffect(() => subscribePreviewDataState(setPreviewState), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setResultError(null);
    api.getDemonstration().then((reading) => {
      if (cancelled) return;
      setDemoReading(reading);
      setActiveReading(reading);
      setIsDemonstration(true);
      setLoading(false);
    }).catch((error: unknown) => {
      if (cancelled) return;
      setResultError(error instanceof Error ? error.message : '發生未預期的錯誤。');
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [reloadKey, previewState]);

  const reloadDemo = useCallback(() => {
    setActiveReading(null);
    setReloadKey((value) => value + 1);
  }, []);

  const handleSubmit = useCallback(async (input: ReadingInput) => {
    const validationError = validateInput(input);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    setFormError(null);
    try {
      const reading = await api.calculateReading(input);
      setActiveReading(reading);
      setIsDemonstration(false);
      setResultError(null);
    } catch (error: unknown) {
      setFormError(error instanceof Error ? error.message : '占測時發生錯誤，請再試一次。');
    }
  }, []);

  const loadExample = useCallback(async () => {
    setFormError(null);
    const reading = demoReading ?? createReading([8, 23, 47]);
    setActiveReading(reading);
    setIsDemonstration(true);
  }, [demoReading]);

  const cycleTheme = () => setThemeMode((mode) => mode === 'system' ? 'dark' : mode === 'dark' ? 'light' : 'system');
  const activeState = previewState;

  return (
    <FluentProvider theme={theme}>
      <MotionConfig reducedMotion="user">
        <div className={`${styles.shell} ${isDark ? 'theme-dark' : 'theme-light'}`}>
          <a className="skip-link" href="#main-content">跳至主要內容</a>
          <Toolbar className={styles.header} aria-label="主要工具列">
            <div className={styles.brand}>
              <span className={styles.logo} aria-hidden="true">壬</span>
              <span>小六壬占測</span>
            </div>
            <div className={styles.headerActions}>
              <Button appearance="subtle" icon={<BookOpenRegular />} onClick={() => document.getElementById('culture-note')?.scrollIntoView({ behavior: 'smooth' })}>
                起課方式
              </Button>
              <Button
                appearance="subtle"
                aria-label={`目前${themeMode === 'system' ? '跟隨系統' : themeMode === 'dark' ? '深色' : '淺色'}主題，點擊切換`}
                icon={isDark ? <WeatherSunnyRegular /> : <WeatherMoonRegular />}
                onClick={cycleTheme}
              />
            </div>
          </Toolbar>

          <main className={styles.main} id="main-content" tabIndex={-1}>
            <motion.section className={styles.hero} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.22 }} aria-labelledby="page-title">
              <div className={styles.heroContent}>
                <h1 className={styles.heroTitle} id="page-title">三數觀六宮</h1>
                <p className={styles.heroSubtitle}>依序輸入初、中、末三數，各自循環映射六宮。結果僅供民俗文化與休閒參考。</p>
              </div>
            </motion.section>

            <div className={styles.layout}>
              <Card className={styles.formCard} id="reading-form">
                <ReadingForm error={formError} onSubmit={handleSubmit} onExample={loadExample} />
              </Card>
              <section className={styles.resultPanel} aria-label="占測結果">
                {loading ? <LoadingResult /> : resultError ? <ErrorResult error={resultError} onRetry={reloadDemo} /> : !activeReading ? <EmptyResult error={null} onRetry={reloadDemo} /> : <ReadingResult reading={activeReading} isDemonstration={isDemonstration} />}
              </section>
            </div>

            <details className="method-note" id="culture-note">
              <summary><InfoRegular aria-hidden="true" /><span>小六壬簡介與起課方式</span></summary>
              <div className="method-note__content">
                <section aria-labelledby="traditional-method-title">
                  <h2 id="traditional-method-title">傳本中的「月、日、時」起課</h2>
                  <p>《玉匣記》所收「李淳風六壬時課」記載一種逐層定位法：從大安起數月份，再從該月落宮起數日期，最後從日期落宮起數時辰。六宮依序循環。</p>
                  <p>書中舉「三月初五辰時」為例：三月落速喜，由速喜起數初一，初五落大安；再由大安起數子時，數到辰時落小吉。這是該傳本的示例，不代表所有流派都採用相同規則。</p>
                </section>
                <section aria-labelledby="palace-guide-title">
                  <h2 id="palace-guide-title">六宮次序與傳統意涵</h2>
                  <ol className="method-note__palaces">
                    {palaces.map(({ name, traditionalNote }) => (
                      <li key={name}><strong>{name}</strong><span>{traditionalNote}</span></li>
                    ))}
                  </ol>
                </section>
                <aside className="method-note__app-rule" aria-labelledby="app-rule-title">
                  <h2 id="app-rule-title">本工具的簡化規則</h2>
                  <p>本頁不使用農曆年月日時推課，而是把輸入的三個數字各自映射到六宮：1–6 依序對應六宮，之後循環，00 對應空亡。這是便於體驗的簡化映射，與上方傳統逐層起課法不同。</p>
                </aside>
                <p className="method-note__sources">
                  參考傳本文字：
                  {' '}<a href="https://zh.wikisource.org/wiki/%E7%8E%89%E5%8C%A3%E8%A8%98#%E9%9B%9C%E5%8D%A0%E7%AF%87_%E6%9D%8E%E6%B7%B3%E9%A2%A8%E5%85%AD%E5%A3%AC%E6%99%82%E8%AA%B2" target="_blank" rel="noreferrer">《玉匣記・雜占篇・李淳風六壬時課》</a>；
                  {' '}<a href="https://zh.wikisource.org/wiki/%E9%87%8E%E5%8F%9F%E6%9B%9D%E8%A8%80/033" target="_blank" rel="noreferrer">《野叟曝言》第三十三回</a>亦提及以「大安流連的小六壬課」占問行人。
                  「李淳風」為篇名標示，不能單憑此傳本確證作者。
                </p>
              </div>
            </details>
          </main>

          <footer className={styles.footer}>本工具僅供民俗文化與休閒參考，不構成醫療、法律、財務或重大人生決策建議。</footer>

          {import.meta.env.DEV && (
            <div className={styles.stateSwitch} aria-label="預覽資料狀態切換">
              <span className={styles.stateLabel}>開發預覽狀態</span>
              {(['data', 'loading', 'empty', 'error'] as const).map((state) => (
                <Button key={state} size="small" appearance={activeState === state ? 'primary' : 'subtle'} onClick={() => { setPreviewDataState(state); setActiveReading(null); setResultError(null); setLoading(true); }}>
                  {{ data: '資料', loading: '載入中', empty: '空狀態', error: '錯誤' }[state]}
                </Button>
              ))}
            </div>
          )}
        </div>
      </MotionConfig>
    </FluentProvider>
  );
}
