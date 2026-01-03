import React, { useEffect, useRef } from 'react';
import renderCss from './assets/bue-render/render.css?raw';
import renderJs from './assets/bue-render/render.js?raw';

interface BlueprintViewerProps {
  blueprintData: string;
  height?: string;
  type?: string;
  onReady?: (success: boolean, error?: any) => void;
}

const BlueprintViewer: React.FC<BlueprintViewerProps> = ({
  blueprintData,
  height = '643px',
  type = 'blueprint',
  onReady
}) => {

  // 使用 useRef 来引用 DOM 元素
  const playgroundRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    let renderInstance: any = null;
    
    const loadAndRender = async () => {
      try {
        // 应用CSS样式
        applyCSS();
        
        // 初始化 BlueprintUE 渲染引擎
        initializeBlueprintUE();
        
        // 确保容器元素存在
        if (!playgroundRef.current) {
          throw new Error('Playground container not found');
        }
        
        // 创建渲染实例并启动
        renderInstance = new window.blueprintUE.render.Main(
          blueprintData,
          playgroundRef.current,
          { type: type, height: height }
        );
        
        renderInstance.start();
        
        // 通知初始化成功
        onReady?.(true);
      } catch (error) {
        console.error('Failed to render blueprint:', error);
        onReady?.(false, error);
      }
    };
    
    loadAndRender();
    
    // 组件卸载时清理
    return () => {
      if (renderInstance && renderInstance.stop) {
        renderInstance.stop();
      }
    };
  }, [blueprintData, height, type]);

  function initializeBlueprintUE() {
    try {
      // 执行render.js代码
      const script = new Function(renderJs);
      script();

      // 验证BlueprintUE是否正确初始化
      if (!window.blueprintUE || !window.blueprintUE.render || !window.blueprintUE.render.Main) {
        throw new Error('BlueprintUE render engine failed to initialize');
      }

    } catch (error) {
      console.error('Failed to initialize BlueprintUE render engine:', error);
      throw error;
    }
  }

  // 应用CSS样式到页面
  function applyCSS() {
    const styleId = 'blueprintue-render-css';
    
    // 检查是否已经添加过样式
    if (document.getElementById(styleId)) {
      return;
    }
    
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = renderCss;
    document.head.appendChild(style);
  }

  return (
    <div 
      ref={playgroundRef} 
      style={{ 
        height,
        margin: 0,
        padding: 0,
        overflow: 'hidden'
      }}
      className="blueprint-viewer-container"
    />
  );
};

export default BlueprintViewer;