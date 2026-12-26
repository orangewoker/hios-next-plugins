export interface ScultaPreset {
  id: string;
  title: string;
  summary: string;
  unit: string;
  code: string;
}

export const SCULTA_PRESETS: ScultaPreset[] = [
  {
    id: 'flange',
    title: '法兰盘',
    summary: '一次布尔批量打孔 + 截面面积查询',
    unit: 'm',
    code: `flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (-1.4,0.5,0), (1.4,-0.5,0), (1.4,0.5,0)])
section(flange, 0.0)`,
  },
  {
    id: 'enclosure',
    title: '斜角外壳',
    summary: '竖边倒角 + 抽壳，环形保持倒角不塌陷',
    unit: 'mm',
    code: `units("mm")

enclosure = box(80, 60, 40, z0=0)
  | bevel(vertical, 6, segs=3)
  | shell(2.5)
  | mat("abs_graphite", color=(0.2, 0.23, 0.27), metallic=0.15, roughness=0.5)`,
  },
  {
    id: 'mug',
    title: '陶瓷马克杯',
    summary: '抽壳杯体 + 弧形把手 + 平滑着色',
    unit: 'mm',
    code: `units("mm")

_body = cyl(40, 90, segs=48, z0=0) | shell(4, open_top=true)
_handle = arc_tube(center=(38, 0, 45), rx=22, rz=26, start=-85, end=85, r=5.5)
mug = _body | add(_handle) | smooth(40)
  | mat("ceramic", color=(0.84, 0.4, 0.26), metallic=0.0, roughness=0.35)`,
  },
  {
    id: 'gear-pair',
    title: '啮合双齿轮',
    summary: '参数化渐开线齿轮 + 减重孔阵列',
    unit: 'mm',
    code: `units("mm")
m = 2.0
z1 = 12
z2 = 24
h = 8.0
cd = m * (z1 + z2) / 2

def ring(n, r, z=0) = [(r * cos(2 * pi * i / n), r * sin(2 * pi * i / n), z) for i in range(n)]

_hole = cyl(2.5, h + 4)
pinion = gear(z1, module=m, h=h, bore=3, z0=0)
  | mat("steel", color=(0.62, 0.68, 0.76), metallic=0.9, roughness=0.25)

wheel = gear(z2, module=m, h=h, bore=4, z0=0)
  | cut(_hole, at=ring(6, 13, h / 2))
  | rot(0, 0, 180 / z2)
  | move(cd, 0, 0)
  | mat("brass", color=(0.82, 0.66, 0.28), metallic=0.88, roughness=0.28)`,
  },
  {
    id: 'hex-nut',
    title: '六角螺母',
    summary: '六边形柱体 + 顶缘倒角 + 中心通孔',
    unit: 'mm',
    code: `units("mm")

nut = cyl(12, 10, segs=6, z0=0)
  | bevel(top_rim, 0.8)
  | cut(cyl(5, 24))
  | mat("steel", color=(0.72, 0.75, 0.79), metallic=0.95, roughness=0.3)`,
  },
  {
    id: 'pipe-tee',
    title: '管道三通',
    summary: 'pipe() 原语 + 布尔并集与正交流道打通',
    unit: 'mm',
    code: `units("mm")

tee = pipe(12, 9, 60)
  | add(cyl(12, 44) | rot(0, 90, 0))
  | cut(cyl(9, 80))
  | cut(cyl(9, 44) | rot(0, 90, 0))
  | mat("pvc", color=(0.3, 0.62, 0.78), metallic=0.1, roughness=0.45)`,
  },
  {
    id: 'assembly',
    title: '两零件装配',
    summary: '命名零件 + 装配接触图（CONTACT / INTERSECTING）',
    unit: 'mm',
    code: `units("mm")

base = box(60, 40, 8, z0=0)
  | cut(cyl(6, 20))
  | mat("alu", color=(0.7, 0.73, 0.76), metallic=0.9, roughness=0.35)

pin = cyl(6, 24, z0=8)
  | mat("steel_blue", color=(0.36, 0.52, 0.82), metallic=0.9, roughness=0.3)`,
  },
  {
    id: 'thread-bolt',
    title: '螺纹螺栓',
    summary: 'thread() 螺旋螺纹 + 六角头',
    unit: 'mm',
    code: `units("mm")

_head = cyl(7, 5, segs=6, z0=0)
_shank = thread(3.2, 4.0, 1.5, 8) | align_z0(4.6)
bolt = _head | add(_shank)
  | mat("zinc", color=(0.66, 0.69, 0.72), metallic=0.92, roughness=0.32)`,
  },
  {
    id: 'heatsink',
    title: '鳍片散热器',
    summary: '参数化数组散热鳍片 + 四角安装孔',
    unit: 'mm',
    code: `units("mm")

_base = box(60, 50, 6, z0=0)
_fin = box(2.2, 46, 22, z0=5.5)
_fins = [_fin | move(-24 + i * 6, 0, 0) for i in range(9)]
heatsink = _base
  | add(_fins)
  | cut(cyl(2.2, 16), at=[(-25, -20, 3), (-25, 20, 3), (25, -20, 3), (25, 20, 3)])
  | mat("anodized_alu", color=(0.18, 0.22, 0.28), metallic=0.85, roughness=0.32)`,
  },
];

export const SCULTA_SNIPPETS: Array<{ label: string; code: string }> = [
  { label: 'units("mm")', code: 'units("mm")\n' },
  { label: 'box', code: 'part = box(40, 30, 20, z0=0)\n' },
  { label: 'cyl', code: '  | cut(cyl(5, 30))\n' },
  { label: 'bevel', code: '  | bevel(vertical, 3, segs=3)\n' },
  { label: 'shell', code: '  | shell(2.5, open_top=true)\n' },
  { label: 'mat', code: '  | mat("metal", color=(0.68, 0.72, 0.78), metallic=0.85, roughness=0.3)\n' },
  { label: 'on()', code: 'top_part = cyl(10, 15) | on(base)\n' },
  { label: 'gear', code: 'g = gear(20, module=2, h=8, bore=6, z0=0)\n' },
];

export function presetById(id: string | undefined): ScultaPreset {
  return SCULTA_PRESETS.find((item) => item.id === id) || SCULTA_PRESETS[0];
}
