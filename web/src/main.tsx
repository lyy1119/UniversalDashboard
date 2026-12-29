import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ConfigProvider,
  theme,
  Button,
  Modal,
  Switch,
  Result,
  Segmented,
  Input,
  message,
} from "antd";
import {
  ApartmentOutlined,
  AppstoreOutlined,
  ShareAltOutlined,
  SettingOutlined,
  LeftOutlined,
  RightOutlined,
  MoonOutlined,
  SunOutlined,
  FolderOpenOutlined,
  BlockOutlined,
  CloseOutlined,
  GithubOutlined,
  UserOutlined,
  LogoutOutlined,
  ControlOutlined,
} from "@ant-design/icons";
import { flows, Canvas, Board, nodes } from "./Flow";
import "./style.css";

function useSaved<T>(key: string, initial: T) {
  const [value, set] = useState<T>(
    () => JSON.parse(localStorage.getItem(key) ?? "null") ?? initial,
  );
  useEffect(
    () => localStorage.setItem(key, JSON.stringify(value)),
    [key, value],
  );
  return [value, set] as const;
}
function Editor({
  admin = false,
  id,
  choose,
  preview,
  panel,
  show,
  open,
}: {
  admin?: boolean;
  id: number;
  choose: (id: number) => void;
  preview: boolean;
  panel: string;
  show: (p: string) => void;
  open: (i: number) => void;
}) {
  const [collapsed, fold] = useState(false);
  const flow = flows[id];
  const drawer = panel === "文件" || panel === "节点";
  const edit = admin ? "admin/1" : "edit";
  const controls = [
    {
      label: "工作流",
      icon: ApartmentOutlined,
      action: () => {
        if (preview) location.hash = edit;
        else show("文件");
      },
    },
    {
      label: "面板",
      icon: AppstoreOutlined,
      action: () =>
        (location.hash = preview
          ? edit
          : admin
            ? "admin/1/preview"
            : "preview"),
    },
    { label: "分享", icon: ShareAltOutlined, action: () => show("分享") },
    { label: "设置", icon: SettingOutlined, action: () => show("设置") },
  ].filter((_, i) => !admin || i < 2);
  return (
    <>
      {drawer ? (
        <aside>
          <div>
            {[ApartmentOutlined, FolderOpenOutlined, BlockOutlined].map(
              (Icon, i) => {
                const name = ["工作流", "文件", "节点"][i];
                return (
                  <button
                    className={panel === name ? "active" : ""}
                    key={i}
                    onClick={() => show(i ? name : "")}
                  >
                    <Icon />
                    {name}
                  </button>
                );
              },
            )}
          </div>
          <section>
            <div className="row">
              <h3>{panel}</h3>
              <Button
                danger
                type="text"
                aria-label="关闭"
                icon={<CloseOutlined />}
                onClick={() => show("")}
              />
            </div>
            {panel === "文件"
              ? flows.map((f, i) => (
                  <button
                    key={i}
                    className={i === id ? "active" : ""}
                    onClick={() => {
                      choose(i);
                      show("");
                    }}
                  >
                    {f.title}
                    <small>{f.time}</small>
                  </button>
                ))
              : nodes(flow).map((n, i) => (
                  <button key={i} onClick={() => open(i)}>
                    {n.label}
                    <small>{n.kind}</small>
                  </button>
                ))}
          </section>
        </aside>
      ) : (
        <div className={"rail" + (collapsed ? " folded" : "")}>
          {!collapsed &&
            controls.map(({ label, icon: Icon, action }, i) => (
              <button
                key={i}
                className={i === Number(preview) ? "active" : ""}
                onClick={action}
              >
                <Icon />
                {label}
              </button>
            ))}
          <Button
            shape="circle"
            aria-label="折叠工具栏"
            icon={collapsed ? <RightOutlined /> : <LeftOutlined />}
            onClick={() => fold(!collapsed)}
          />
        </div>
      )}
      <section className={drawer ? "shift" : collapsed ? "" : "inset"}>
        {preview ? (
          <Board flow={flow} />
        ) : (
          <Canvas key={id} flow={flow} open={open} />
        )}
      </section>
    </>
  );
}
function App() {
  const [hash, route] = useState(location.hash);
  const [dark, toggle] = useSaved(
    "ud.dark",
    matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [login, sign] = useSaved("ud.demo", true);
  const [id, choose] = useSaved("ud.flow", 0);
  const [adminId, assign] = useSaved("ud.admin", 2);
  const [panel, show] = useState("");
  const [node, inspect] = useState(-1);
  const [scope, share] = useState("private");
  const [enabled, enable] = useSaved("ud.member", true);
  const [msg, holder] = message.useMessage();
  useEffect(() => {
    function change() {
      route(location.hash);
      show("");
      inspect(-1);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const [page, mode, key] = hash.slice(1).split("/");
  const admin = page === "admin",
    view = page === "view",
    preview = page === "preview" || (admin && key === "preview");
  const flow = flows[admin ? adminId : view ? Number(key) : id];
  const night = !admin && dark;
  const link = location.href.split("#")[0] + "#view/" + scope + "/" + id;
  const open = (i: number) => inspect(i);
  const blocked = !login && !(view && mode === "public");
  const shared = { panel, show, open, preview };
  return (
    <ConfigProvider
      theme={{
        algorithm: night ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: { colorPrimary: "#0084fa", borderRadius: 9 },
      }}
    >
      <div className={"app" + (night ? " dark" : "")}>
        {holder}
        <header className={view ? "plain" : ""}>
          <b>
            <img src="./icon.svg" />
            UniversalDashboard{admin ? " · 后台管理" : ""}
          </b>
          <strong>
            {!admin && flow?.title}
            {!view && !admin && (preview ? " · 预览" : " · 编辑")}
          </strong>
          <div>
            {!admin && (
              <Button
                type="text"
                aria-label="切换主题"
                icon={night ? <SunOutlined /> : <MoonOutlined />}
                onClick={() => toggle(!dark)}
              />
            )}
            <Button
              type="text"
              icon={login ? <LogoutOutlined /> : <UserOutlined />}
              onClick={() => sign(!login)}
            >
              {login ? "退出" : "登录"}
            </Button>
          </div>
        </header>
        <main>
          {!flow ? (
            <Result status="404" title="面板不存在" />
          ) : blocked ? (
            <Result
              status="403"
              title="需要登录"
              extra={<Button onClick={() => sign(true)}>登录演示账号</Button>}
            />
          ) : view ? (
            <Board flow={flow} />
          ) : admin ? (
            <>
              <nav>
                {["仪表盘", "工作流", "用户管理", "返回编辑器"].map((s, i) => (
                  <button
                    key={s}
                    className={(mode || "0") === String(i) ? "active" : ""}
                    onClick={() =>
                      (location.hash = i === 3 ? "edit" : "admin/" + i)
                    }
                  >
                    {s}
                  </button>
                ))}
              </nav>
              <section>
                {mode === "2" ? (
                  <div className="users">
                    <h2>用户管理</h2>
                    <p>Lycarus　管理员</p>
                    <p>
                      演示成员　
                      <Switch
                        checkedChildren="启用"
                        unCheckedChildren="停用"
                        checked={enabled}
                        onChange={enable}
                      />
                    </p>
                  </div>
                ) : mode === "1" ? (
                  <Editor {...shared} admin id={adminId} choose={assign} />
                ) : (
                  <>
                    <Button
                      className="binding"
                      onClick={() => (location.hash = "admin/1")}
                    >
                      修改仪表盘工作流
                    </Button>
                    <Board flow={flow} />
                  </>
                )}
              </section>
            </>
          ) : (
            <Editor {...shared} id={id} choose={choose} />
          )}
        </main>
        <footer>
          <a href="https://github.com/lyy1119/UniversalDashboard">
            UniversalDashboard@{import.meta.env.VITE_APP_VERSION || "v0.0.0"}
          </a>{" "}
          by{" "}
          <a href="https://github.com/lyy1119">
            <GithubOutlined /> Lycarus
          </a>
        </footer>
        <Modal
          open={node >= 0}
          title="节点详情"
          footer={null}
          onCancel={() => inspect(-1)}
        >
          {flow && node >= 0 && (
            <>
              <h3>{nodes(flow)[node].label}</h3>
              {nodes(flow)[node].kind} · {nodes(flow)[node].desc}
              <p>示例节点，仅供预览</p>
            </>
          )}
        </Modal>
        <Modal
          open={panel === "设置" || panel === "分享"}
          title={panel}
          footer={null}
          onCancel={() => show("")}
        >
          {panel === "设置" ? (
            <>
              <p>
                深色模式　
                <Switch checked={dark} onChange={toggle} />
              </p>
              <Button
                icon={<ControlOutlined />}
                onClick={() => (location.hash = "admin/0")}
              >
                后台管理
              </Button>
            </>
          ) : (
            <>
              <Segmented
                value={scope}
                onChange={share}
                options={[
                  { value: "private", label: "仅自己" },
                  { value: "internal", label: "内部共享" },
                  { value: "public", label: "公开共享" },
                ]}
              />
              <p>演示链接仅用于查看样例，未接入服务端权限校验。</p>
              <Input readOnly value={link} />
              <p>
                <Button
                  type="primary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      msg.success("链接已复制");
                    } catch {
                      msg.warning("请手动复制链接");
                    }
                  }}
                >
                  复制链接
                </Button>
                　
                <Button href={link} target="_blank">
                  打开面板
                </Button>
              </p>
            </>
          )}
        </Modal>
      </div>
    </ConfigProvider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
