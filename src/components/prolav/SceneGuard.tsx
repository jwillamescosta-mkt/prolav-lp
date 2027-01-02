// Proteção única das cenas 3D: se o WebGL não abrir, o arquivo da cena não baixar ou a cena quebrar,
// só o 3D some (a página continua) e quem chamou mostra a alternativa estática.
import { Component, Suspense, type ReactNode } from "react";

/** O three.js atual só funciona com WebGL 2. */
export function canUseWebGL(): boolean {
  try {
    const gl = document
      .createElement("canvas")
      .getContext("webgl2", { powerPreference: "low-power" });
    if (!gl) return false;
    // Libera o contexto de teste: o navegador limita quantos podem ficar abertos
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

type Props = { children: ReactNode; onUnavailable?: () => void };

/** Montar só no navegador e só quando a cena for necessária: a checagem roda antes do download. */
export class SceneGuard extends Component<Props, { failed: boolean }> {
  override state = { failed: !canUseWebGL() };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidMount() {
    if (this.state.failed) this.props.onUnavailable?.();
  }

  override componentDidCatch() {
    this.props.onUnavailable?.();
  }

  override render() {
    return this.state.failed ? null : <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}
