import { useRef, useState, type FormEvent } from 'react';
import {
  Button,
  Field,
  Input,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Subtitle2,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { ArrowRightRegular, ArrowResetRegular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    padding: '20px 22px',
    backgroundColor: tokens.colorNeutralBackground1,
  },
  heading: { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: tokens.spacingHorizontalM },
  range: { color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200 },
  fields: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: tokens.spacingVerticalS,
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalM,
    paddingTop: tokens.spacingVerticalS,
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  input: { fontSize: tokens.fontSizeBase500, height: '48px' },
});

interface ReadingFormProps {
  error: string | null;
  onSubmit: (numbers: readonly [number, number, number]) => Promise<void>;
  onExample: () => Promise<void>;
}

export function ReadingForm({ error, onSubmit, onExample }: ReadingFormProps) {
  const styles = useStyles();
  const [values, setValues] = useState(['8', '23', '47']);
  const [submitting, setSubmitting] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = values.map((value) => Number(value));
    const invalidIndex = values.findIndex((value) => value.trim() === '' || !Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 99);
    if (invalidIndex >= 0) {
      inputRefs.current[invalidIndex]?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(parsed as [number, number, number]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className={styles.root} onSubmit={handleSubmit} noValidate aria-label="三數起課" aria-busy={submitting}>
      <div className={styles.heading}>
        <Subtitle2>三數起課</Subtitle2>
        <span className={styles.range}>輸入 00–99 整數</span>
      </div>
      <div className={styles.fields}>
        {values.map((value, index) => {
          const invalid = value.trim() === '' || !Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 99;
          return (
            <Field
              key={index}
              label={['初數', '中數', '末數'][index]}
              validationState={invalid ? 'error' : 'none'}
              validationMessage={invalid ? '請輸入 00 到 99 的整數。' : undefined}
            >
              <Input
                className={styles.input}
                ref={(element) => { inputRefs.current[index] = element; }}
                aria-label={`第${index + 1}個數字`}
                name={['initial-number', 'middle-number', 'final-number'][index]}
                type="number"
                min={0}
                max={99}
                step={1}
                inputMode="numeric"
                autoComplete="off"
                value={value}
                onChange={(_, data) => setValues((current) => current.map((item, itemIndex) => itemIndex === index ? data.value : item))}
              />
            </Field>
          );
        })}
      </div>
      {error && (
        <MessageBar intent="error" role="alert">
          <MessageBarBody>
            <MessageBarTitle>無法完成占測</MessageBarTitle>
            {error}
          </MessageBarBody>
        </MessageBar>
      )}
      <div className={styles.actions}>
        <Button appearance="subtle" icon={<ArrowResetRegular />} onClick={() => {
          setValues(['8', '23', '47']);
          void onExample();
        }} type="button">帶入範例</Button>
        <Button appearance="primary" icon={<ArrowRightRegular />} type="submit" disabled={submitting}>
          {submitting ? '整理結果中…' : '查看三宮結果'}
        </Button>
      </div>
    </form>
  );
}
