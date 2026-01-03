import React, { useState } from 'react';
import BlueprintViewer from './BlueprintViewer.js';

// 示例蓝图数据
const sampleBlueprintData = `Begin Object Class=/Script/BlueprintGraph.K2Node_Event Name="K2Node_Event_0"
   EventReference=(MemberName="BeginPlay")
   NodePosX=0
   NodePosY=0
   NodeGuid=A1B2C3D4-E5F6-7890-ABCD-EF1234567890
   CustomProperties Pin (PinId=12345678-90AB-CDEF-1234-567890ABCDEF,PinName="exec",Direction="EGPD_Output",PinType.PinCategory="exec")
End Object

Begin Object Class=/Script/BlueprintGraph.K2Node_CallFunction Name="K2Node_CallFunction_0"
   FunctionReference=(MemberName="Print String")
   NodePosX=300
   NodePosY=0
   NodeGuid=B2C3D4E5-F6G7-8901-BCDE-F12345678901
   CustomProperties Pin (PinId=23456789-01BC-DEF1-2345-6789ABCDEF01,PinName="exec",Direction="EGPD_Input",PinType.PinCategory="exec",LinkedTo=(K2Node_Event_0 12345678-90AB-CDEF-1234-567890ABCDEF,))
   CustomProperties Pin (PinId=45678901-23DE-F123-4567-89ABCDEF0123,PinName="In String",Direction="EGPD_Input",PinType.PinCategory="string",DefaultValue="Hello World!")
End Object`;

const App: React.FC = () => {
  const [blueprintData, setBlueprintData] = useState<string>(sampleBlueprintData);
  const height = '500px'; // 添加缺失的高度变量定义
  
  const handleBlueprintChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setBlueprintData(e.target.value);
  };

  // 定义 onReady 回调函数
  const onReady = (success: boolean, error?: any) => {
    console.log('Blueprint viewer ready:', success, error);
  };

  return (
    <div className="app">
      <h1>Blueprint Viewer Component</h1>
      <div style={{ height: height }}>
        <h2>Blueprint Viewer</h2>
        <textarea
          value={blueprintData}
          onChange={handleBlueprintChange}
          style={{ width: '100%', height: '150px', marginBottom: '10px', fontFamily: 'monospace' }}
          placeholder="Enter blueprint data here..."
        />
        <div style={{ border: '1px solid #ccc', height: '500px' }}>
          <BlueprintViewer 
            blueprintData={sampleBlueprintData} 
            height={height}
            onReady={onReady}
          />
        </div>
      </div>
    </div>
  );
};

export default App;