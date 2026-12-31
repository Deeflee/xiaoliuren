export const palaces = [
  {
    name: '大安',
    title: '穩定而緩慢',
    meaning: '適合先蒐集資訊，以穩健步調處理眼前事項。',
    traditionalNote: '安穩守成；傳本稱「事事昌」，但行人之占也可能尚未到達。',
    advice: '按部就班，先確認手邊資源與可行步驟。',
    tone: 'steady',
  },
  {
    name: '留連',
    title: '宜耐心梳理',
    meaning: '進展可能需要時間，適合整理線索並保留彈性。',
    traditionalNote: '事情較難迅速完成，離去的人可能尚未回程。',
    advice: '不妨多留一點時間，釐清卡住的環節再往前。',
    tone: 'waiting',
  },
  {
    name: '速喜',
    title: '留意新進展',
    meaning: '事情有機會出現正向消息，可把握合適的行動時機。',
    traditionalNote: '傳本以喜訊、來人或較快的進展為象徵。',
    advice: '保持開放，也用具體資訊確認下一步。',
    tone: 'bright',
  },
  {
    name: '赤口',
    title: '留意溝通摩擦',
    meaning: '事情可能因言語或節奏差異受阻，宜清楚確認條件。',
    traditionalNote: '傳本提示是非口舌與爭執，宜留意溝通。',
    advice: '重要對話先整理重點，必要時用文字再次確認。',
    tone: 'caution',
  },
  {
    name: '小吉',
    title: '小幅順遂',
    meaning: '進展不一定一蹴可幾，但持續整理可累積正向成果。',
    traditionalNote: '傳本以小吉、和合為主，較適合解作平順的小進展。',
    advice: '從可完成的小步驟開始，持續觀察實際回饋。',
    tone: 'bright',
  },
  {
    name: '空亡',
    title: '先核實再決定',
    meaning: '目前資訊可能還不完整，適合先觀察並補足重要細節。',
    traditionalNote: '傳本提示消息稀少、事情難成；此處作資訊不足或結果未定的提醒。',
    advice: '暫緩重大承諾，待關鍵資訊明朗後再評估。',
    tone: 'quiet',
  },
] as const;

export type Palace = (typeof palaces)[number];
export type PalaceTone = Palace['tone'];
export type ReadingInput = readonly [number, number, number];

export interface PalaceReading {
  position: number;
  value: number;
  palace: Palace;
}

export interface Reading {
  input: ReadingInput;
  palaces: readonly [PalaceReading, PalaceReading, PalaceReading];
  summary: string;
  guidance: string;
  createdAt: string;
}

export function validateInput(values: readonly number[]): string | null {
  if (values.length !== 3) return '請輸入三個數字。';
  if (values.some((value) => !Number.isInteger(value) || value < 0 || value > 99)) {
    return '每個數字都必須是 00 到 99 的整數。';
  }
  return null;
}

export function palaceFor(value: number): Palace {
  const index = ((value - 1) % palaces.length + palaces.length) % palaces.length;
  return palaces[index];
}

export function createReading(values: ReadingInput, now = new Date()): Reading {
  const error = validateInput(values);
  if (error) throw new Error(error);

  const results = values.map((value, index) => ({
    position: index + 1,
    value,
    palace: palaceFor(value),
  })) as unknown as Reading['palaces'];
  const names = results.map(({ palace }) => palace.name);
  const hasCaution = names.includes('赤口') || names.includes('空亡');
  const hasPositive = names.includes('速喜') || names.includes('小吉');
  const summary = hasCaution
    ? hasPositive
      ? '先釐清條件，再穩步推進'
      : '暫緩判斷，先補足資訊'
    : hasPositive
      ? '保持步調，把握可行進展'
      : '宜先評估再行動';

  return {
    input: values,
    palaces: results,
    summary,
    guidance: hasCaution
      ? '先確認溝通內容與可驗證的資訊，再選擇風險可控的小步驟。'
      : '整理現有資源，依照可確認的條件安排下一步。',
    createdAt: now.toISOString(),
  };
}
