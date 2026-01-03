import React, { useEffect, useRef } from 'react';
import renderJsUrl from './assets/bue-render/render.js?url';
import renderCssUrl from './assets/bue-render/render.css?url';

interface BlueprintViewerProps {
  blueprintData: string;
  height?: string;
  type?: string;
  bueRenderPath?: string;
  onReady?: (success: boolean, error?: any) => void;
}

const BlueprintViewer: React.FC<BlueprintViewerProps> = ({
  blueprintData,
  height = '643px',
  type = 'blueprint',
  onReady
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // 清空容器
    containerRef.current.innerHTML = '';

    // 创建 playground 容器
    const playgroundDiv = document.createElement('div');
    playgroundDiv.className = 'block__element--iframe';
    playgroundDiv.id = 'blueprint-render-playground';
    playgroundDiv.style.height = height; // 关键：设置高度
    playgroundDiv.style.width = '100%'; // 关键：设置宽度
    playgroundDiv.style.display = 'block'; // 兼容性更好
    playgroundDiv.style.minHeight = height; // 确保有最小高度

    // 创建 handler
    const handlerDiv = document.createElement('div');
    handlerDiv.className = 'expander-bar-handler';
    handlerDiv.id = 'handler';
    // 可选：设置 handlerDiv 的样式
    // handlerDiv.style.width = '100%';

    // 创建 textarea 存储蓝图数据
    const textarea = document.createElement('textarea');
    textarea.id = 'code_to_copy';
    textarea.style.display = 'none';
    textarea.value = blueprintData;

    containerRef.current.appendChild(playgroundDiv);
    containerRef.current.appendChild(handlerDiv);
    containerRef.current.appendChild(textarea);

    // 动态加载 CSS
    function ensureCssLoaded(callback: () => void) {
      let css = document.getElementById('bue-render-css') as HTMLLinkElement | null;
      if (css) {
        // 已经加载过
        if ((css as any)._loaded) {
          callback();
        } else {
          css.addEventListener('load', callback, { once: true });
        }
      } else {
        css = document.createElement('link');
        css.id = 'bue-render-css';
        css.rel = 'stylesheet';
        css.href = renderCssUrl;
        (css as any)._loaded = false;
        css.onload = () => {
          (css as any)._loaded = true;
          callback();
        };
        document.head.appendChild(css);
      }
    }

    function setBueRenderHeight() {
      // 强制设置 .bue-render 容器高度
      const bueRender = playgroundDiv.querySelector('.bue-render') as HTMLElement;
      if (bueRender) {
        bueRender.style.height = height;
        bueRender.style.minHeight = height;
        bueRender.style.maxHeight = height;
        bueRender.style.width = '100%';
        bueRender.style.display = 'block';
      }
    }

    // 确保 playgroundDiv 有高度再初始化
    function waitForLayoutAndStart(fn: () => void, retry = 0) {
      setTimeout(() => {
        if (playgroundDiv.offsetHeight > 0 || retry > 5) {
          fn();
        } else {
          waitForLayoutAndStart(fn, retry + 1);
        }
      }, 20);
    }

    function startRender() {
      waitForLayoutAndStart(() => {
        try {
          new (window as any).blueprintUE.render.Main(
            textarea.value,
            playgroundDiv,
            { type: type, height: height } // 确保传递字符串形式的高度
          ).start(function(success: boolean, err?: any) {
            setTimeout(setBueRenderHeight, 0); // 渲染后再设置一次
            if (onReady) onReady(success, err);
          });
        } catch (err) {
          if (onReady) onReady(false, err);
        }
      });
    }

    function ensureJsLoadedAndRender() {
      if (
        typeof (window as any).blueprintUE !== 'undefined' &&
        typeof (window as any).blueprintUE.render !== 'undefined' &&
        typeof (window as any).blueprintUE.render.Main !== 'undefined'
      ) {
        startRender();
      } else {
        // 动态加载 JS
        const script = document.createElement('script');
        script.src = renderJsUrl;
        script.async = true;
        script.onload = startRender;
        script.onerror = (e) => onReady && onReady(false, e);
        document.body.appendChild(script);
      }
    }

    ensureCssLoaded(ensureJsLoadedAndRender);

    return () => {
      containerRef.current && (containerRef.current.innerHTML = '');
    };
  }, [blueprintData, height, type, onReady]);

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: height,
        height: height,
        width: '100%',
        display: 'block',
        position: 'relative'
      }}
    />
  );
};

export default BlueprintViewer;