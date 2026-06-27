import { useCallback, useState } from 'react';

const ANSWER_SELECTOR = '.RichContent-inner';

const copyAnswerItems = async (): Promise<{ ok: boolean; message: string; answers: string[] }> => {
  const items = document.querySelectorAll(ANSWER_SELECTOR);
  const answers = Array.from(items)
    .map(el => el.textContent?.trim() ?? '')
    .filter(Boolean);

  if (!answers.length) {
    return { ok: false, message: '未找到答案内容', answers: [] };
  }

  await navigator.clipboard.writeText(answers.join('\n'));

  chrome.runtime.sendMessage({ type: 'ANSWERS_COPIED', answers }).catch(() => {});

  return { ok: true, message: '已复制', answers };
};

export default function App() {
  const [label, setLabel] = useState('复制答案');

  const handleCopy = useCallback(async () => {
    try {
      const { ok, message } = await copyAnswerItems();
      setLabel(message);
      window.setTimeout(() => setLabel('复制答案'), ok ? 1500 : 2000);
    } catch {
      setLabel('复制失败');
      window.setTimeout(() => setLabel('复制答案'), 2000);
    }
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[2147483647]">
      <button
        type="button"
        className="pointer-events-auto fixed bottom-6 right-6 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-lg transition hover:bg-blue-700 active:scale-95"
        onClick={handleCopy}>
        {label}
      </button>
    </div>
  );
}
