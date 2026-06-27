import '@src/SidePanel.css';
import { useStorage, withErrorBoundary, withSuspense } from '@extension/shared';
import { exampleThemeStorage } from '@extension/storage';
import { cn, ErrorDisplay, LoadingSpinner } from '@extension/ui';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

const URL_REGEX = /(https?:\/\/[^\s\u3000-\u9fff，。！？、；：""''（）【】《》]+)/g;

const renderTextWithLinks = (text: string, isLight: boolean): ReactNode[] => {
  const parts = text.split(URL_REGEX);
  return parts.map((part, i) => {
    if (URL_REGEX.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noreferrer"
          className={cn(
            'break-all underline',
            isLight ? 'text-blue-500 hover:text-blue-700' : 'text-blue-400 hover:text-blue-300',
          )}
          onClick={e => {
            e.preventDefault();
            chrome.tabs.create({ url: part });
          }}>
          {part}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

interface AnswerItem {
  id: number;
  text: string;
  visible: boolean;
}

const SidePanel = () => {
  const { isLight } = useStorage(exampleThemeStorage);
  const [answers, setAnswers] = useState<AnswerItem[]>([]);
  const [isEmpty, setIsEmpty] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (message: { type: string; answers: string[] }) => {
      if (message.type !== 'ANSWERS_COPIED' || !message.answers?.length) return;

      setIsEmpty(false);

      const newItems: AnswerItem[] = message.answers.map((text, i) => ({
        id: Date.now() + i,
        text,
        visible: false,
      }));

      setAnswers(newItems);

      // 逐条延迟显示，每条间隔 120ms
      newItems.forEach((item, i) => {
        window.setTimeout(() => {
          setAnswers(prev => prev.map(a => (a.id === item.id ? { ...a, visible: true } : a)));
        }, i * 120);
      });
    };

    chrome.runtime.onMessage.addListener(handler);
    return () => chrome.runtime.onMessage.removeListener(handler);
  }, []);

  // 新答案出现后滚到底部
  useEffect(() => {
    if (answers.length) {
      window.setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 200);
    }
  }, [answers.length]);

  const handleClear = () => {
    setAnswers([]);
    setIsEmpty(true);
  };

  return (
    <div className={cn('flex h-screen flex-col', isLight ? 'bg-slate-50 text-gray-900' : 'bg-gray-900 text-gray-100')}>
      {/* 顶栏 */}
      <div
        className={cn(
          'flex items-center justify-between border-b px-4 py-3',
          isLight ? 'border-gray-200' : 'border-gray-700',
        )}>
        <span className="text-sm font-semibold">答案列表</span>
        {!isEmpty && (
          <button
            type="button"
            onClick={handleClear}
            className={cn(
              'rounded px-2 py-1 text-xs transition hover:opacity-80',
              isLight ? 'bg-gray-100 text-gray-500' : 'bg-gray-700 text-gray-400',
            )}>
            清空
          </button>
        )}
      </div>

      {/* 内容区 */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {isEmpty ? (
          <div className="flex h-full items-center justify-center">
            <p className={cn('text-center text-sm', isLight ? 'text-gray-400' : 'text-gray-500')}>
              点击页面右下角「复制答案」按钮
              <br />
              答案将逐条显示在这里
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {answers.map((item, index) => (
              <div
                key={item.id}
                style={{ transitionDelay: `${index * 60}ms` }}
                className={cn(
                  'rounded-lg border p-3 text-sm leading-relaxed transition-all duration-500',
                  item.visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
                  isLight ? 'border-blue-100 bg-white shadow-sm' : 'border-gray-700 bg-gray-800',
                )}>
                <div className={cn('mb-1.5 text-xs font-medium', isLight ? 'text-blue-500' : 'text-blue-400')}>
                  答案 {index + 1}
                </div>
                <p className={cn('whitespace-pre-wrap break-words', isLight ? 'text-gray-700' : 'text-gray-300')}>
                  {renderTextWithLinks(item.text, isLight)}
                </p>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </div>
  );
};

export default withErrorBoundary(withSuspense(SidePanel, <LoadingSpinner />), ErrorDisplay);
