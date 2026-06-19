import type { Level } from '../../../shared/types';

export const levels: Level[] = [
  {
    "id": 1,
    "name": "初入工坊",
    "description": "一只简单的怀表。输入转速60 RPM，目标输出30 RPM。从零件库选择合适的齿轮，放在两个孔位上让它们正确啮合。",
    "inputSpeed": 60,
    "targetOutputSpeed": 30,
    "tolerance": 1,
    "inputHoleId": "h1",
    "outputHoleId": "h2",
    "holes": [
      {
        "id": "h1",
        "x": 180,
        "y": 225
      },
      {
        "id": "h2",
        "x": 360,
        "y": 225
      }
    ],
    "availableGears": [
      {
        "id": "g1",
        "teeth": 20,
        "radius": 60,
        "color": "#c9a66b"
      },
      {
        "id": "g2",
        "teeth": 30,
        "radius": 90,
        "color": "#a08060"
      },
      {
        "id": "g3",
        "teeth": 40,
        "radius": 120,
        "color": "#8b7355"
      },
      {
        "id": "g4",
        "teeth": 60,
        "radius": 180,
        "color": "#6b5344"
      }
    ]
  },
  {
    "id": 2,
    "name": "三齿轮传动",
    "description": "这只老钟需要三个齿轮传动。输入60 RPM，目标输出20 RPM。中间的齿轮是惰轮，只改变方向不改变转速。小心生锈齿轮会增加阻力！",
    "inputSpeed": 60,
    "targetOutputSpeed": 20,
    "tolerance": 2,
    "inputHoleId": "h1",
    "outputHoleId": "h3",
    "holes": [
      {
        "id": "h1",
        "x": 80,
        "y": 225
      },
      {
        "id": "h2",
        "x": 230,
        "y": 225
      },
      {
        "id": "h3",
        "x": 500,
        "y": 225
      }
    ],
    "availableGears": [
      {
        "id": "g1",
        "teeth": 15,
        "radius": 45,
        "color": "#d4b896"
      },
      {
        "id": "g2",
        "teeth": 20,
        "radius": 60,
        "color": "#c9a66b"
      },
      {
        "id": "g3",
        "teeth": 30,
        "radius": 90,
        "color": "#a08060"
      },
      {
        "id": "g4",
        "teeth": 40,
        "radius": 120,
        "color": "#8b7355"
      },
      {
        "id": "g5",
        "teeth": 60,
        "radius": 180,
        "color": "#6b5344",
        "isRusty": true,
        "rustLevel": 0.3
      },
      {
        "id": "g6",
        "teeth": 80,
        "radius": 240,
        "color": "#4a3728"
      }
    ]
  },
  {
    "id": 3,
    "name": "复杂机芯",
    "description": "复杂的钟表机芯，有多个孔位可选。输入90 RPM，目标输出10 RPM。找到最佳路径，注意生锈齿轮会降低转速！",
    "inputSpeed": 90,
    "targetOutputSpeed": 10,
    "tolerance": 2,
    "inputHoleId": "h1",
    "outputHoleId": "h5",
    "holes": [
      {
        "id": "h1",
        "x": 60,
        "y": 250
      },
      {
        "id": "h2",
        "x": 210,
        "y": 100
      },
      {
        "id": "h3",
        "x": 350,
        "y": 280
      },
      {
        "id": "h4",
        "x": 490,
        "y": 100
      },
      {
        "id": "h5",
        "x": 640,
        "y": 250
      }
    ],
    "availableGears": [
      {
        "id": "g1",
        "teeth": 10,
        "radius": 30,
        "color": "#d4b896"
      },
      {
        "id": "g2",
        "teeth": 20,
        "radius": 60,
        "color": "#c9a66b"
      },
      {
        "id": "g3",
        "teeth": 30,
        "radius": 90,
        "color": "#a08060"
      },
      {
        "id": "g4",
        "teeth": 40,
        "radius": 120,
        "color": "#8b7355"
      },
      {
        "id": "g5",
        "teeth": 50,
        "radius": 150,
        "color": "#7b6345"
      },
      {
        "id": "g6",
        "teeth": 60,
        "radius": 180,
        "color": "#6b5344",
        "isRusty": true,
        "rustLevel": 0.4
      },
      {
        "id": "g7",
        "teeth": 90,
        "radius": 270,
        "color": "#4a3728",
        "isRusty": true,
        "rustLevel": 0.2
      }
    ]
  }
];
