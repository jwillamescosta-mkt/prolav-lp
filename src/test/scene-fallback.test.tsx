import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DropLab } from "@/components/prolav/DropLab";
import { Hero } from "@/components/prolav/Hero";
import { canUseWebGL } from "@/components/prolav/SceneGuard";
import { SofaXray } from "@/components/prolav/SofaXray";
import { HERO, METHOD, PROBLEM } from "@/data/content";

// Cada cena registra se chegou a ser montada e, aqui, sempre quebra (como o Canvas sem WebGL).
const scene = vi.hoisted(() => ({ mounted: vi.fn() }));
const brokenScene = vi.hoisted(() => () => ({
  default: () => {
    scene.mounted();
    throw new Error("Error creating WebGL context.");
  },
}));
vi.mock("@/components/prolav/HeroScene", brokenScene);
vi.mock("@/components/prolav/DropLabScene", brokenScene);
// Simula falha ao baixar o arquivo da cena
vi.mock("@/components/prolav/SofaXrayScene", () => {
  throw new Error("Failed to fetch dynamically imported module");
});
vi.mock("@/components/prolav/ViewportVideo", () => ({
  ViewportVideo: ({ label }: { label: string }) => <div data-testid="video">{label}</div>,
}));

/** Tudo entra na tela assim que é observado. */
class VisibleObserver {
  constructor(private callback: IntersectionObserverCallback) {}
  observe(target: Element) {
    this.callback(
      [{ isIntersecting: true, target } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
  unobserve() {}
  disconnect() {}
}

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 500)));

function mockWebGL(available: boolean) {
  const context = { getExtension: () => null };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation((() =>
    available ? context : null) as never);
}

beforeEach(() => {
  scene.mounted.mockClear();
  vi.stubGlobal("IntersectionObserver", VisibleObserver);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("canUseWebGL", () => {
  it("devolve false quando o navegador nega ou lança erro", () => {
    mockWebGL(false);
    expect(canUseWebGL()).toBe(false);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => {
      throw new Error("bloqueado");
    });
    expect(canUseWebGL()).toBe(false);
  });
});

describe.each([
  { name: "WebGL indisponível", webgl: false },
  { name: "WebGL abre, mas a cena quebra ou não baixa", webgl: true },
])("alternativa ao 3D: $name", ({ webgl }) => {
  beforeEach(() => mockWebGL(webgl));

  it("Hero mantém texto, botão e vídeo", async () => {
    render(<Hero />);
    await settle();

    expect(scene.mounted.mock.calls.length > 0).toBe(webgl);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(HERO.title);
    expect(screen.getByRole("button", { name: HERO.ctaPrimary })).toBeInTheDocument();
    expect(screen.getByTestId("video")).toBeInTheDocument();
  });

  it("Teste da gota mostra a foto, sem dica nem botões de pingar", async () => {
    const { container } = render(<DropLab />);
    await settle();

    expect(scene.mounted.mock.calls.length > 0).toBe(webgl);
    expect(container.querySelector('img[src="/media/tec-gotas.webp"]')).toBeInTheDocument();
    expect(screen.queryByText(METHOD.lab.hint)).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: /^Foto/ })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /Simulação/ })).not.toBeInTheDocument();
  });

  it("Raio-X do sofá mostra os rótulos estáticos", async () => {
    const { container } = render(<SofaXray />);
    await settle();

    const labels = container.querySelector(".xray-static-labels");
    for (const text of PROBLEM.contaminants) expect(labels).toHaveTextContent(text);
  });
});
