import { useState } from "react";
import { Button, Modal, Progress, Tag } from "antd";
import {
  CloudServerOutlined,
  DatabaseOutlined,
  LineChartOutlined,
  DashboardOutlined,
  PlayCircleOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";

export const flows = [
  {
    title: "服务器监控",
    source: "主机指标",
    metric: "CPU 使用率",
    unit: "%",
    value: 38.6,
    time: "12-29 14:20",
  },
  {
    title: "实验室环境",
    source: "温度传感器",
    metric: "室内温度",
    unit: "°C",
    value: 24.8,
    time: "12-28 09:35",
  },
  {
    title: "服务健康度",
    source: "接口探测",
    metric: "响应时间",
    unit: "ms",
    value: 86,
    time: "12-26 16:10",
  },
];
type Flow = (typeof flows)[number];
export function nodes(f: Flow) {
  return [
    {
      label: f.source,
      icon: CloudServerOutlined,
      desc: "HTTPS · 每 30 秒",
      kind: "数据源",
      color: "#1684ef",
    },
    {
      label: "历史记录",
      icon: DatabaseOutlined,
      desc: "分段 CSV · 24 小时",
      kind: "存储",
      color: "#8155d9",
    },
    {
      label: f.metric,
      icon: DashboardOutlined,
      desc: f.value + " " + f.unit,
      kind: "实时卡片",
      color: "#009d86",
    },
    {
      label: "变化趋势",
      icon: LineChartOutlined,
      desc: "最近 1 小时",
      kind: "折线图",
      color: "#e98a22",
    },
  ];
}
export function Canvas({
  flow,
  open,
}: {
  flow: Flow;
  open: (i: number) => void;
}) {
  const [result, set] = useState(false);
  return (
    <div className="canvas">
      <Button
        className="test"
        type="primary"
        icon={<PlayCircleOutlined />}
        onClick={() => set(true)}
      >
        测试
      </Button>
      <div className="graph">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path
            className="wide"
            d="M15 50 C50 50 50 23 85 23 M15 50 C32 50 33 77 50 77 H85"
          />
          <path
            className="small"
            d="M50 10 V30 Q50 35 25 35 V85 M50 30 Q50 35 75 35 V58"
          />
        </svg>
        {nodes(flow).map(({ label, icon: Icon, desc, kind, color }, i) => (
          <button key={kind} className={"node n" + i} onClick={() => open(i)}>
            <span>
              <Icon style={{ color }} />
              {kind}
            </span>
            <strong>{label}</strong>
            <small>{desc}</small>
          </button>
        ))}
      </div>
      <Modal
        open={result}
        title="模拟测试结果"
        footer={null}
        onCancel={() => set(false)}
      >
        {nodes(flow).map((n) => (
          <p key={n.label}>
            <CheckCircleFilled style={{ color: "#52aa28" }} />　{n.label} ·{" "}
            {n.desc}
          </p>
        ))}
        仅使用示例数据，未连接外部服务。
      </Modal>
    </div>
  );
}
export function Board({ flow: f }: { flow: Flow }) {
  return (
    <div className="board">
      <article>
        <h3>
          <DashboardOutlined /> {f.metric}
        </h3>
        <div className="meter">
          <Progress
            type="dashboard"
            percent={f.value}
            strokeColor="#1485fa"
            format={() => (
              <b>
                {f.value} <small>{f.unit}</small>
              </b>
            )}
          />
        </div>
      </article>
      <article>
        <h3>
          <LineChartOutlined /> 变化趋势 <small>近 1 小时 · {f.unit}</small>
        </h3>
        <svg
          viewBox="0 0 320 130"
          preserveAspectRatio="none"
          role="img"
          aria-label={f.metric + "示例走势"}
        >
          <defs>
            <linearGradient id="fill" x2="0" y2="1">
              <stop stopColor="#1684ef" stopOpacity=".28" />
              <stop offset="1" stopColor="#1684ef" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[20, 60, 100].map((y) => (
            <path
              key={y}
              d={"M0 " + y + "h320"}
              stroke="currentColor"
              opacity=".12"
              strokeDasharray="4"
            />
          ))}
          {[true, false].map((fill) => (
            <path
              key={String(fill)}
              d={
                "M0 90 L" +
                Array.from({ length: 32 }, (_, i) =>
                  [
                    (i + 1) * 10,
                    120 -
                      f.value +
                      Math.sin(i * 1.2) * 9 +
                      Math.sin(i * 0.4) * 16,
                  ].join(" "),
                ).join(" ") +
                (fill ? " V130 H0 Z" : "")
              }
              fill={fill ? "url(#fill)" : "none"}
              stroke={fill ? "none" : "#1684ef"}
              strokeWidth="2.5"
            />
          ))}
        </svg>
        <div className="row">
          <small>60 分钟前</small>
          <small>30 分钟前</small>
          <small>现在</small>
        </div>
      </article>
      <article className="row">
        <b>{f.source}</b>
        <small>采集周期 30 秒</small>
        <Tag color="green">模拟运行</Tag>
      </article>
    </div>
  );
}
